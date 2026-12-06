/** 三种水槽的线性水阻模型。A 为截面积，R 为水阻。 */

export const DT = 0.02;
export const QI_MIN = 0;
export const QI_MAX = 2;

export const HEAT_MIN = 0;
export const HEAT_MAX = 100;

export function defaultConfig(kind) {
  if (kind === "bath-temp") {
    return {
      order: 1,
      K: 0.8,
      tau: 40,
      theta: 8,
      y0: 42,
      sp: 55,
      kp: 1.2,
      ki: 0.04,
      kd: 0.2,
      qi: 52.5,
    };
  }
  const N = kind === "series" ? 3 : kind === "interacting" ? 2 : 1;
  return {
    N,
    A: 1,
    R: 2,
    R1: 2,
    R2: 2,
    H0: 0.2,
    sp: 0.5,
    kp: 0.5,
    ki: 0.1 / N,
    kd: 0,
    qi: 0.1,
  };
}

export function bathDelaySamples(theta) {
  const delay = Number.isFinite(theta) ? Math.max(0, theta) : 0;
  return Math.min(20000, Math.round(delay / DT));
}

function bathDerivatives(config, state, uDelayed) {
  const tau = Math.max(1e-3, config.tau);
  let incoming = config.K * uDelayed;
  return state.map((value) => {
    const slope = (incoming - value) / tau;
    incoming = value;
    return slope;
  });
}

/** 温度对象：G(s) = K / (Ts+1)^n · e^{-θs}。滞后由调用方按采样保持。 */
export function stepBathTemperature(config, state, uDelayed, dt) {
  const tau = Math.max(1e-3, config.tau);
  const maxH = Math.max(1e-4, tau * 0.5);
  const substeps = Math.min(80, Math.max(1, Math.ceil(dt / maxH)));
  const h = dt / substeps;
  let next = state;
  for (let index = 0; index < substeps; index += 1) {
    const k1 = bathDerivatives(config, next, uDelayed);
    const k2 = bathDerivatives(config, combine(next, k1, h / 2), uDelayed);
    const k3 = bathDerivatives(config, combine(next, k2, h / 2), uDelayed);
    const k4 = bathDerivatives(config, combine(next, k3, h), uDelayed);
    next = next.map((value, i) => value + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return next.map((value) => (Number.isFinite(value) ? value : config.y0));
}

function trimNumber(value) {
  return String(Math.round(Number(value) * 1000) / 1000);
}

export function formatTransferFunction(config) {
  const pole = config.order === 1
    ? `(${trimNumber(config.tau)}s+1)`
    : `(${trimNumber(config.tau)}s+1)^${config.order}`;
  const delay = config.theta > 1e-6 ? `e^(-${trimNumber(config.theta)}s)` : "";
  const body = `${trimNumber(config.K)} / ${pole}`;
  return delay ? `G(s) = ${body} · ${delay}` : `G(s) = ${body}`;
}

export function tankCount(kind, config) {
  if (kind === "series") return config.N;
  if (kind === "interacting") return 2;
  return 1;
}

function finiteNumber(value) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function repair(value, fallback, ok, label, errors) {
  const number = finiteNumber(value);
  if (number === null || !ok(number)) {
    if (value !== undefined && value !== null && value !== "") {
      errors.push(`${label}无效，已保留可用数值`);
    }
    return fallback;
  }
  return number;
}

/** 逐项修复配置。坏字段回退到默认值，不把非有限值送进模型。 */
export function normalizeConfig(kind, raw) {
  const defaults = defaultConfig(kind);
  const source = raw && typeof raw === "object" ? raw : {};
  const errors = [];
  if (kind === "bath-temp") {
    const order = repair(source.order, defaults.order, (n) => Number.isInteger(n) && n >= 1 && n <= 3, "阶数", errors);
    const K = repair(source.K, defaults.K, (n) => n > 0, "增益", errors);
    const tau = repair(source.tau, defaults.tau, (n) => n > 0, "时间常数", errors);
    const theta = repair(source.theta, defaults.theta, (n) => n >= 0 && n <= 180, "纯滞后", errors);
    const y0 = repair(source.y0, defaults.y0, (n) => n >= 0 && n <= 200, "初始温度", errors);
    const sp = repair(source.sp, defaults.sp, (n) => n >= 0 && n <= 200, "目标温度", errors);
    const kp = repair(source.kp, defaults.kp, () => true, "Kp", errors);
    const ki = repair(source.ki, defaults.ki, () => true, "Ki", errors);
    const kd = repair(source.kd, defaults.kd, () => true, "Kd", errors);
    const qi = repair(source.qi, defaults.qi, (n) => n >= HEAT_MIN && n <= HEAT_MAX, "加热功率", errors);
    return { errors, config: { order, K, tau, theta, y0, sp, kp, ki, kd, qi } };
  }
  const N = kind === "series"
    ? repair(source.N, defaults.N, (n) => Number.isInteger(n) && n >= 2 && n <= 10, "水槽数量", errors)
    : defaults.N;
  const A = repair(source.A, defaults.A, (n) => n > 0, "截面积", errors);
  const R = repair(source.R, defaults.R, (n) => n > 0, "水阻", errors);
  const R1 = repair(source.R1, defaults.R1, (n) => n > 0, "连通水阻", errors);
  const R2 = repair(source.R2, defaults.R2, (n) => n > 0, "出水水阻", errors);
  const H0 = repair(source.H0, defaults.H0, (n) => n >= 0, "初始液位", errors);
  const sp = repair(source.sp, defaults.sp, (n) => n >= 0, "目标液位", errors);
  const kp = repair(source.kp, defaults.kp, () => true, "Kp", errors);
  const kd = repair(source.kd, defaults.kd, () => true, "Kd", errors);
  const kiFallback = 0.1 / N;
  const ki = repair(source.ki, kiFallback, () => true, "Ki", errors);
  const qi = repair(source.qi, defaults.qi, () => true, "进水流量", errors);
  return {
    errors,
    config: {
      N,
      A,
      R,
      R1,
      R2,
      H0,
      sp,
      kp,
      ki,
      kd,
      qi: Math.min(QI_MAX, Math.max(QI_MIN, qi)),
    },
  };
}

export function flows(kind, params, state, qi) {
  if (kind === "single") {
    return { inlet: qi, links: [], outlets: [state[0] / params.R] };
  }
  if (kind === "series") {
    const q = state.map((level) => level / params.R);
    return { inlet: qi, links: q.slice(0, -1), outlets: [q[q.length - 1]] };
  }
  const between = (state[0] - state[1]) / params.R1;
  const outlet = state[1] / params.R2;
  return { inlet: qi, links: [between], outlets: [outlet] };
}

export function tankOutflows(kind, params, state) {
  if (kind === "interacting") {
    return [(state[0] - state[1]) / params.R1, state[1] / params.R2];
  }
  return state.map((level) => level / params.R);
}

export function derivatives(kind, params, state, qi) {
  const flow = flows(kind, params, state, qi);
  const area = params.A;
  if (kind === "single") {
    return [(flow.inlet - flow.outlets[0]) / area];
  }
  if (kind === "series") {
    return state.map((_, index) => {
      const inlet = index === 0 ? flow.inlet : flow.links[index - 1];
      const outlet = index === state.length - 1 ? flow.outlets[0] : flow.links[index];
      return (inlet - outlet) / area;
    });
  }
  return [
    (flow.inlet - flow.links[0]) / area,
    (flow.links[0] - flow.outlets[0]) / area,
  ];
}

function timeConstant(kind, params) {
  if (kind === "interacting") return Math.min(params.A * params.R1, params.A * params.R2);
  return params.A * params.R;
}

function combine(state, slope, scale) {
  return state.map((value, index) => value + slope[index] * scale);
}

/** RK4。时间常数过短时细分步长，避免一个控制周期跨过过程动态。 */
export function rk4Step(kind, params, state, qi, dt) {
  const tau = timeConstant(kind, params);
  const maxH = Math.max(1e-4, tau * 0.5);
  const substeps = Math.min(80, Math.max(1, Math.ceil(dt / maxH)));
  const h = dt / substeps;
  let next = state;
  for (let index = 0; index < substeps; index += 1) {
    const k1 = derivatives(kind, params, next, qi);
    const k2 = derivatives(kind, params, combine(next, k1, h / 2), qi);
    const k3 = derivatives(kind, params, combine(next, k2, h / 2), qi);
    const k4 = derivatives(kind, params, combine(next, k3, h), qi);
    next = next.map((value, i) => value + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return next.map((value) => {
    if (!Number.isFinite(value)) return 0;
    return value < 0 ? 0 : value;
  });
}
