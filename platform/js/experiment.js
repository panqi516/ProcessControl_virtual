import { initialTransferState, validateTransfer, dcGain } from "./transfer.js";
import { createPid } from "./pid.js";
import {
  DT,
  HEAT_MAX,
  HEAT_MIN,
  QI_MAX,
  QI_MIN,
  bathDelaySamples,
  defaultConfig,
  flows,
  normalizeConfig,
  rk4Step,
  stepBathTemperature,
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
  let delayLine = [];
  const pid = createPid(DT);
  const heat = kind === "bath-temp";

  function outputLevels() {
    if (heat) return [state[state.length - 1]];
    return state.slice();
  }

  function sample(qi) {
    return {
      t: simTime(steps),
      levels: outputLevels(),
      sp: config.sp,
      qi,
      mode,
    };
  }

  function fillDelay(power) {
    delayLine = Array.from({ length: bathDelaySamples(config.theta) }, () => power);
  }

  function reinit() {
    running = false;
    steps = 0;
    pid.reset();
    if (heat) {
      state = initialTransferState(config);
      fillDelay(config.qi);
    } else {
      state = Array.from({ length: tankCount(kind, config) }, () => config.H0);
    }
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
        uMin: heat ? HEAT_MIN : QI_MIN,
        uMax: heat ? HEAT_MAX : QI_MAX,
      });
      scriptError = "";
    } catch (error) {
      running = false;
      pid.reset();
      scriptError = error instanceof Error ? error.message : "离散 PID 运行出错";
      return history.length ? history[history.length - 1].qi : config.qi;
    }
    if (heat) {
      const uDelayed = delayLine.length ? delayLine[0] : qi;
      if (delayLine.length) {
        delayLine.push(qi);
        delayLine.shift();
      }
      try {
        state = stepBathTemperature(config, state, uDelayed, DT);
      } catch(error) {
        running=false; scriptError=error.message;
        return history.at(-1).qi;
      }
    } else {
      state = rk4Step(kind, config, state, qi, DT);
    }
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

  function commitBath(next) {
    const merged = { ...config, ...next };
    merged.qi = Math.min(HEAT_MAX, Math.max(HEAT_MIN, merged.y0 / dcGain(merged) || 0));
    return commitPlant(merged);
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
      if (!Number.isFinite(value) || value < 0) {
        return reject(heat ? "目标温度须为不小于 0 的数值" : "目标液位须为不小于 0 的数值");
      }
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
      if (heat) {
        if (!Number.isFinite(value) || value < HEAT_MIN || value > HEAT_MAX) {
          return reject("加热功率须在 0 到 100% 之间");
        }
      } else if (!Number.isFinite(value) || value < QI_MIN || value > QI_MAX) {
        return reject("进水流量须在 0 到 2 m³/s 之间");
      }
      config.qi = value;
      if (steps === 0) {
        history[0].qi = value;
        if (heat) fillDelay(value);
      }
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
    setBathTransfer(num, den) {
      if (!heat) return reject("仅温度对象支持传递函数");
      if (running) return reject("请先暂停再修改被控对象模型");
      try {
        const coefficients=validateTransfer(num,den);
        return commitBath({...coefficients,order:coefficients.den.length-1});
      } catch(error) { return reject(error.message); }
    },
    setBathOrder(value) {
      if (!heat) return reject("只有凝固浴温度对象可以修改阶数");
      if (running) return reject("运行中不能修改对象参数");
      if (!Number.isInteger(value) || value < 1 || value > 3) return reject("阶数须为 1 到 3 的整数");
      if (value === config.order) return { ok: true, errors: [] };
      return commitBath({ order: value });
    },
    setBathGain(value) {
      if (!heat) return reject("只有凝固浴温度对象可以修改增益");
      if (running) return reject("运行中不能修改对象参数");
      if (!Number.isFinite(value) || !(value > 0)) return reject("增益须为大于 0 的数值");
      if (same(value, config.K)) return { ok: true, errors: [] };
      return commitBath({ K: value });
    },
    setBathTau(value) {
      if (!heat) return reject("只有凝固浴温度对象可以修改时间常数");
      if (running) return reject("运行中不能修改对象参数");
      if (!Number.isFinite(value) || !(value > 0)) return reject("时间常数须为大于 0 的数值");
      if (same(value, config.tau)) return { ok: true, errors: [] };
      return commitBath({ tau: value });
    },
    setBathDelay(value) {
      if (!heat) return reject("只有凝固浴温度对象可以修改纯滞后");
      if (running) return reject("运行中不能修改对象参数");
      if (!Number.isFinite(value) || value < 0 || value > 180) return reject("纯滞后须在 0 到 180 s 之间");
      if (same(value, config.theta)) return { ok: true, errors: [] };
      return commitBath({ theta: value });
    },
    setBathInitial(value) {
      if (!heat) return reject("只有凝固浴温度对象可以修改初始温度");
      if (running) return reject("运行中不能修改对象参数");
      if (!Number.isFinite(value) || value < 0 || value > 200) return reject("初始温度须在 0 到 200 °C 之间");
      if (same(value, config.y0)) return { ok: true, errors: [] };
      return commitBath({ y0: value });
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
      const levels = outputLevels();
      const pv = levels[levels.length - 1];
      return {
        kind,
        levels,
        outflows: heat ? [] : tankOutflows(kind, config, state),
        flows: heat ? { inlet: qi, links: [], outlets: [] } : flows(kind, config, state, qi),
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
        controlledIndex: heat ? 0 : state.length - 1,
        capped: history.length >= HISTORY_LIMIT,
        scriptError,
      };
    },
  };
}
