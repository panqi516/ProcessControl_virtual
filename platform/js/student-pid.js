export const defaultPidScript = `/**
 * error  偏差，目标液位 − 测量液位，单位 m
 * dt     控制周期，单位 s
 * kp     比例系数
 * ki     积分系数
 * kd     微分系数
 * uMin   进水流量下限，单位 m³/s
 * uMax   进水流量上限，单位 m³/s
 * state  上一拍的 state.integral、state.prevError
 */
function discretePid({ error, dt, kp, ki, kd, uMin, uMax, state }) {
  const e = error;
  const integral = state.integral || 0;
  let derivative = 0;
  if (state.prevError !== undefined && dt > 0) {
    derivative = kd * (e - state.prevError) / dt;
  }

  let u = kp * e + integral + derivative;
  if (u > uMax) u = uMax;
  if (u < uMin) u = uMin;

  const hold = (u === uMax && e > 0) || (u === uMin && e < 0);
  if (!hold) state.integral = integral + ki * e * dt;
  state.prevError = e;
  return u;
}
`;
