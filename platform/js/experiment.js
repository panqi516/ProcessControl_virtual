import { createPid } from "./pid.js";
import {
  DT,
  QI_MAX,
  QI_MIN,
  defaultConfig,
  flows,
  normalizeConfig,
  rk4Step,
  tankCount,
  tankOutflows,
} from "./models.js";

const HISTORY_LIMIT = 180000;

function simTime(steps) {
  return Math.round(steps * DT * 1000) / 1000;
}

function same(a, b) {
  return Math.abs(a - b) < 1e-12;
}

export function createExperiment(kind, rawConfig) {
  const normalized = normalizeConfig(kind, rawConfig || defaultConfig(kind));
  let config = normalized.config;
  let running = false;
  let mode = "manual";
  let speed = 1;
  let steps = 0;
  let state = [];
  let history = [];
  let scriptError = "";
  const pid = createPid(DT);

  function sample(qi) {
    return {
      t: simTime(steps),
      levels: state.slice(),
      sp: config.sp,
      qi,
      mode,
    };
  }

  function reinit() {
    running = false;
    steps = 0;
    pid.reset();
    state = Array.from({ length: tankCount(kind, config) }, () => config.H0);
    history = [sample(config.qi)];
  }

  reinit();

  function plantStep() {
    const measured = state[state.length - 1];
    let qi;
    try {
      qi = pid.update({
        mode,
        setpoint: config.sp,
        measured,
        kp: config.kp,
        ki: config.ki,
        kd: config.kd,
        uManual: config.qi,
        uMin: QI_MIN,
        uMax: QI_MAX,
      });
      scriptError = "";
    } catch (error) {
      running = false;
      pid.reset();
      scriptError = error instanceof Error ? error.message : "离散 PID 运行出错";
      return history.length ? history[history.length - 1].qi : config.qi;
    }
    state = rk4Step(kind, config, state, qi, DT);
    steps += 1;
    history.push(sample(qi));
    if (history.length > HISTORY_LIMIT) {
      history.splice(0, history.length - HISTORY_LIMIT);
    }
    return qi;
  }

  function reject(message) {
    return { ok: false, errors: [message] };
  }

  function commitPlant(next, ki) {
    config = { ...config, ...next };
    if (ki !== undefined) config.ki = ki;
    reinit();
    return { ok: true, errors: [] };
  }

  return {
    kind,
    get running() {
      return running;
    },
    get mode() {
      return mode;
    },
    get speed() {
      return speed;
    },
    get time() {
      return simTime(steps);
    },
    get steps() {
      return steps;
    },
    get levels() {
      return state.slice();
    },
    get history() {
      return history;
    },
    get config() {
      return { ...config };
    },
    controller() {
      return { integral: pid.integral };
    },
    start() {
      running = true;
    },
    pause() {
      running = false;
    },
    step() {
      return plantStep();
    },
    reset() {
      const keepMode = mode;
      const keepSpeed = speed;
      reinit();
      mode = keepMode;
      speed = keepSpeed;
      history[0].mode = mode;
    },
    setMode(next) {
      if (next !== "manual" && next !== "auto") return reject("控制模式无效");
      if (next === "manual" && history.length) {
        config.qi = history[history.length - 1].qi;
      }
      mode = next;
      if (steps === 0) history[0].mode = mode;
      return { ok: true, errors: [] };
    },
    setSpeed(value) {
      if (value !== 1 && value !== 5 && value !== 10) return reject("仿真速度只能是 1、5 或 10 倍");
      speed = value;
      return { ok: true, errors: [] };
    },
    setSetpoint(value) {
      if (!Number.isFinite(value) || value < 0) return reject("目标液位须为不小于 0 的数值");
      config.sp = value;
      if (steps === 0) history[0].sp = value;
      return { ok: true, errors: [] };
    },
    setGain(name, value) {
      if (!Number.isFinite(value)) return reject("PID 参数须为有限数值");
      if (name !== "kp" && name !== "ki" && name !== "kd") return reject("未知的 PID 参数");
      config[name] = value;
      return { ok: true, errors: [] };
    },
    setStudentPid(fn) {
      try {
        pid.setLaw(fn);
        scriptError = "";
        return { ok: true, errors: [] };
      } catch (error) {
        const message = error instanceof Error ? error.message : "离散 PID 无法使用";
        return reject(message);
      }
    },
    setManualQi(value) {
      if (!Number.isFinite(value) || value < QI_MIN || value > QI_MAX) {
        return reject("进水流量须在 0 到 2 m³/s 之间");
      }
      config.qi = value;
      if (steps === 0) history[0].qi = value;
      return { ok: true, errors: [] };
    },
    setArea(value) {
      if (running) return reject("运行中不能修改截面积");
      if (!Number.isFinite(value) || !(value > 0)) return reject("截面积须为大于 0 的数值");
      if (same(value, config.A)) return { ok: true, errors: [] };
      return commitPlant({ A: value });
    },
    setResistance(value) {
      if (running) return reject("运行中不能修改水阻");
      if (!Number.isFinite(value) || !(value > 0)) return reject("水阻须为大于 0 的数值");
      if (same(value, config.R)) return { ok: true, errors: [] };
      return commitPlant({ R: value });
    },
    setResistancePair(which, value) {
      if (running) return reject("运行中不能修改水阻");
      if (which !== "R1" && which !== "R2") return reject("未知的水阻参数");
      if (!Number.isFinite(value) || !(value > 0)) return reject("水阻须为大于 0 的数值");
      if (same(value, config[which])) return { ok: true, errors: [] };
      return commitPlant({ [which]: value });
    },
    setInitialLevel(value) {
      if (running) return reject("运行中不能修改初始液位");
      if (!Number.isFinite(value) || value < 0) return reject("初始液位须为不小于 0 的数值");
      if (same(value, config.H0)) return { ok: true, errors: [] };
      return commitPlant({ H0: value });
    },
    setTankCount(value) {
      if (kind !== "series") return reject("只有串联多容可以修改水槽数量");
      if (running) return reject("运行中不能修改水槽数量");
      if (!Number.isInteger(value) || value < 2 || value > 10) return reject("水槽数量须为 2 到 10 的整数");
      if (value === config.N) return { ok: true, errors: [] };
      const oldDefault = 0.1 / config.N;
      const ki = Math.abs(config.ki - oldDefault) < 1e-9 ? 0.1 / value : config.ki;
      return commitPlant({ N: value }, ki);
    },
    snapshot() {
      const qi = history.length ? history[history.length - 1].qi : config.qi;
      const pv = state[state.length - 1];
      return {
        kind,
        levels: state.slice(),
        outflows: tankOutflows(kind, config, state),
        flows: flows(kind, config, state, qi),
        sp: config.sp,
        pv,
        error: config.sp - pv,
        qi,
        manualQi: config.qi,
        mode,
        running,
        speed,
        time: simTime(steps),
        steps,
        history,
        config: { ...config },
        controlledIndex: state.length - 1,
        capped: history.length >= HISTORY_LIMIT,
        scriptError,
      };
    },
  };
}
