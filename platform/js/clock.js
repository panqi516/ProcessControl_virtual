/**
 * 把真实时间换成固定步数。倍率只改变累计速度，每一步仍是同一个控制周期。
 */
export function createClock({ dt = 0.02, maxSteps = 800 } = {}) {
  const stepMs = Math.round(dt * 1000);
  let accMs = 0;
  let speed = 1;
  let hidden = false;

  return {
    setSpeed(value) {
      if (value > 0) speed = value;
    },
    setHidden(value) {
      hidden = Boolean(value);
      accMs = 0;
    },
    consume(realSeconds) {
      if (hidden || !(realSeconds > 0) || !(speed > 0)) return 0;
      accMs += realSeconds * 1000 * speed;
      let count = 0;
      while (accMs >= stepMs - 1e-6 && count < maxSteps) {
        accMs -= stepMs;
        count += 1;
      }
      if (count >= maxSteps) accMs = 0;
      return count;
    },
  };
}
