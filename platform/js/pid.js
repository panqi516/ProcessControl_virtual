/**
 * 调用学生编写的离散 PID。
 * 手动时不进入学生函数，只按位置式把 state.integral、state.prevError
 * 调到与当前进水一致，便于切回自动时输出连续。
 */

import { defaultPidScript } from "./student-pid.js";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function toEditorSource(moduleSource) {
  return String(moduleSource)
    .replace(/^\s*export\s*\{[^}]*\}\s*;?\s*$/gm, "")
    .replace(/^\s*export\s+default\s+/gm, "")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .trim()
    .concat("\n");
}

export function compileDiscretePid(source) {
  let discretePid;
  try {
    discretePid = new Function(`${source}\n; return discretePid;`)();
  } catch (error) {
    const message = error instanceof Error ? error.message : "无法解析";
    throw new Error(`脚本无法解析：${message}`);
  }
  if (typeof discretePid !== "function") {
    throw new Error("脚本必须定义函数 discretePid");
  }
  const trial = {};
  const output = discretePid({
    error: 0.1,
    measured: 0.4,
    setpoint: 0.5,
    dt: 0.02,
    kp: 0.5,
    ki: 0.1,
    kd: 0,
    uMin: 0,
    uMax: 2,
    state: trial,
  });
  if (!Number.isFinite(output)) throw new Error("discretePid 必须返回有限数值");
  return discretePid;
}

const sampleDiscretePid = compileDiscretePid(defaultPidScript);

export function createPid(dt, law = sampleDiscretePid) {
  let state = {};
  let discretePid = law;

  function reset() {
    state = {};
  }

  function track(error, kp, kd, output) {
    const derivative = Object.prototype.hasOwnProperty.call(state, "prevError") && dt > 0
      ? kd * (error - state.prevError) / dt
      : 0;
    state.integral = output - kp * error - derivative;
    state.prevError = error;
    state.output = output;
    if (!Number.isFinite(state.integral)) state.integral = 0;
  }

  function update({ mode, setpoint, measured, kp, ki, kd, uManual, uMin, uMax }) {
    const error = setpoint - measured;
    if (mode === "manual") {
      const output = clamp(uManual, uMin, uMax);
      track(error, kp, kd, output);
      return output;
    }
    const output = discretePid({
      error,
      measured,
      setpoint,
      dt,
      kp,
      ki,
      kd,
      uMin,
      uMax,
      state,
    });
    if (!Number.isFinite(output)) throw new Error("discretePid 必须返回有限数值");
    return clamp(output, uMin, uMax);
  }

  return {
    reset,
    update,
    setLaw(next) {
      if (typeof next !== "function") throw new Error("离散 PID 必须是函数");
      discretePid = next;
      reset();
    },
    get integral() {
      return Number.isFinite(state.integral) ? state.integral : 0;
    },
  };
}
