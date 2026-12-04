import { toCsv } from "../js/csv.js";
import { createClock } from "../js/clock.js";
import { createExperiment } from "../js/experiment.js";
import { DT, flows, rk4Step } from "../js/models.js";
import { compileDiscretePid, createPid } from "../js/pid.js";
import { buildSubmission } from "../js/submissions.js";
import { defaultPidScript } from "../js/student-pid.js";

let failed = 0;

function check(name, condition, extra) {
  if (condition) {
    console.log(`  ok  ${name}`);
    return;
  }
  failed += 1;
  console.error(`  FAIL ${name}${extra !== undefined ? ` — ${extra}` : ""}`);
}

function near(actual, expected, tol) {
  return Math.abs(actual - expected) <= tol;
}

function settle(exp, seconds) {
  const count = Math.round(seconds / DT);
  for (let index = 0; index < count; index += 1) exp.step();
}

function autoPlant(kind, config) {
  const exp = createExperiment(kind, config);
  exp.setMode("auto");
  return exp;
}

console.log("开环稳态与解析解");
{
  const exp = createExperiment("single", { qi: 0.5, R: 2, A: 1, H0: 0.2 });
  settle(exp, 30);
  check("单容开环 H = Qi×R", near(exp.levels[0], 1, 1e-3), exp.levels[0]);
  check("单容出流等于进水", near(exp.snapshot().outflows[0], 0.5, 1e-3), exp.snapshot().outflows[0]);
}

{
  const params = { A: 1, R: 2, H0: 0.2 };
  let state = [0.2];
  const qi = 0.5;
  const steps = Math.round(2 / DT);
  for (let index = 0; index < steps; index += 1) state = rk4Step("single", params, state, qi, DT);
  const exact = 1 + (0.2 - 1) * Math.exp(-2 / 2);
  check("单容 RK4 与解析解一致", near(state[0], exact, 1e-4), `${state[0]} vs ${exact}`);
}

{
  const exp = createExperiment("series", { N: 3, qi: 0.4, R: 2, A: 1, H0: 0.2 });
  settle(exp, 50);
  const levels = exp.levels;
  const outs = exp.snapshot().outflows;
  check("串联三容液位趋于 Qi×R", levels.every((level) => near(level, 0.8, 2e-3)), levels.join(","));
  check("串联三容各级流量守恒", outs.every((flow) => near(flow, 0.4, 2e-3)), outs.join(","));
}

{
  const exp = createExperiment("series", { N: 10, qi: 0.25, R: 2, A: 1, H0: 0 });
  settle(exp, 240);
  check("串联十容稳态液位", exp.levels.every((level) => near(level, 0.5, 0.02)), exp.levels[9]);
}

{
  const flow = flows("interacting", { A: 1, R1: 2, R2: 2 }, [0.2, 0.8], 0);
  check("相互作用双容反向流量", near(flow.links[0], -0.3, 1e-12), flow.links[0]);
  const exp = createExperiment("interacting", { qi: 0.3, A: 1, R1: 2, R2: 2, H0: 0.2 });
  settle(exp, 40);
  const [h1, h2] = exp.levels;
  check("相互作用末槽稳态 H2 = Qi×R2", near(h2, 0.6, 1e-3), h2);
  check("相互作用首槽稳态含液位差", near(h1, 1.2, 1e-3), h1);
  const steady = exp.snapshot().flows;
  check("相互作用槽间流量等于进水", near(steady.links[0], 0.3, 1e-3), steady.links[0]);
}

console.log("PID");
{
  const cases = [
    ["单容", "single", {}, 80],
    ["串联 2 容", "series", { N: 2 }, 120],
    ["串联 3 容", "series", { N: 3 }, 160],
    ["串联 10 容", "series", { N: 10 }, 700],
    ["相互作用双容", "interacting", {}, 120],
  ];
  for (const [name, kind, config, seconds] of cases) {
    const exp = autoPlant(kind, config);
    settle(exp, seconds);
    const error = Math.abs(exp.snapshot().error);
    check(`${name} 默认 PI 收敛`, error < 0.03 && exp.levels.every(Number.isFinite), error);
  }
}

{
  const exp = autoPlant("single", { ki: 0, kp: 0.5, kd: 0, sp: 0.5, R: 2, A: 1, H0: 0.2 });
  settle(exp, 40);
  check("纯比例有稳态偏差", near(exp.levels[0], 0.25, 0.01), exp.levels[0]);
  check("纯比例没有积分动作", Math.abs(exp.controller().integral) < 1e-6, exp.controller().integral);
}

{
  const exp = autoPlant("single", { kp: 4, ki: 2, kd: 0, sp: 8, H0: 0.2, R: 2, A: 1 });
  settle(exp, 3);
  check("执行器进入饱和", exp.snapshot().qi > 1.99, exp.snapshot().qi);
  exp.setSetpoint(0.4);
  settle(exp, 45);
  check("饱和后可以回到新目标", near(exp.levels[0], 0.4, 0.05), exp.levels[0]);
  check("恢复后输出离开上限", exp.snapshot().qi < 1.5, exp.snapshot().qi);
}

console.log("参数、复位与倍率");
{
  const exp = createExperiment("single");
  exp.step();
  const time = exp.time;
  const level = exp.levels[0];
  const bad = [exp.setArea(0), exp.setArea(-1), exp.setArea(Number.NaN), exp.setResistance(0), exp.setInitialLevel(-1)];
  check("无效对象参数被拒绝", bad.every((result) => !result.ok));
  check("拒绝后状态不变", exp.time === time && exp.levels[0] === level);
  exp.step();
  check("拒绝后继续计算仍有限", Number.isFinite(exp.levels[0]));
  const gain = exp.setGain("kp", Number.POSITIVE_INFINITY);
  check("非有限 PID 参数被拒绝", !gain.ok && exp.config.kp === 0.5);
}

{
  const exp = autoPlant("single");
  const before = exp.history.length;
  settle(exp, 1);
  exp.setSetpoint(0.8);
  check("修改目标不清空记录", exp.history.length === before + Math.round(1 / DT));
  const kept = exp.history[exp.history.length - 1];
  check("旧采样保留原目标", exp.history[0].sp === 0.5 && kept.sp === 0.5);
  exp.step();
  check("新采样使用新目标", exp.history[exp.history.length - 1].sp === 0.8);
}

{
  const exp = autoPlant("series", { N: 4 });
  settle(exp, 2);
  exp.pause();
  const paused = exp.time;
  check("暂停后不再处于运行", !exp.running && paused > 0);
  exp.step();
  check("单步只前进一个控制周期", near(exp.time, paused + DT, 1e-9) && !exp.running);
  exp.reset();
  check("重置清空时间、积分和曲线", exp.time === 0 && exp.history.length === 1 && exp.controller().integral === 0);
  check("重置回到初始液位", exp.levels.every((level) => near(level, 0.2, 1e-12)));
  check("重置后仍保持自动模式", exp.mode === "auto");
}

{
  const exp = createExperiment("single", { qi: 0.3, kp: 0.5, ki: 0.1, kd: 0 });
  settle(exp, 8);
  const before = exp.snapshot().qi;
  exp.setMode("auto");
  exp.step();
  check("手自动切换后输出连续", near(exp.snapshot().qi, before, 1e-3), `${before} -> ${exp.snapshot().qi}`);
  const pid = createPid(DT);
  const manual = pid.update({
    mode: "manual", setpoint: 0.5, measured: 0.42, kp: 0.8, ki: 0.2, kd: 0.3, uManual: 0.35, uMin: 0, uMax: 2,
  });
  const auto = pid.update({
    mode: "auto", setpoint: 0.5, measured: 0.42, kp: 0.8, ki: 0.2, kd: 0.3, uManual: 0, uMin: 0, uMax: 2,
  });
  check("测量不变时手自动切换无扰动", manual === 0.35 && auto === 0.35, `${manual} -> ${auto}`);
}

{
  function run(speed, simSeconds) {
    const exp = autoPlant("single");
    const clock = createClock({ dt: DT });
    clock.setSpeed(speed);
    const steps = clock.consume(simSeconds / speed);
    for (let index = 0; index < steps; index += 1) exp.step();
    return { steps, level: exp.levels[0], time: exp.time };
  }
  const base = run(1, 4);
  const fast = run(10, 4);
  const mid = run(5, 4);
  check("1 倍与 10 倍步数一致", base.steps === 200 && fast.steps === base.steps, `${base.steps}/${fast.steps}`);
  check("不同倍率液位一致", base.level === fast.level && base.level === mid.level, `${base.level} ${mid.level} ${fast.level}`);
  const hidden = createClock({ dt: DT });
  hidden.setHidden(true);
  check("后台暂停不推进", hidden.consume(5) === 0);
  hidden.setHidden(false);
  check("回到前台后按倍率推进", hidden.consume(1) === 50);
}

{
  const exp = createExperiment("series", { N: 2 });
  exp.setMode("auto");
  exp.step();
  const text = toCsv(exp.history);
  check("CSV 含 BOM 与列名", text.charCodeAt(0) === 0xfeff && text.includes("时间(s),液位1(m),液位2(m),目标液位(m),控制输出(m³/s),控制模式"));
  check("CSV 不含不存在的液位列", !text.includes("液位3"));
  check("CSV 写入自动模式与时间", text.includes("自动") && text.includes("0.00") && text.includes("0.02"));
}

{
  const stiff = createExperiment("single", { A: 1, R: 0.01, qi: 0.5, H0: 0.2 });
  settle(stiff, 5);
  check("小时间常数仍保持有限并趋于稳态", Number.isFinite(stiff.levels[0]) && near(stiff.levels[0], 0.005, 1e-3), stiff.levels[0]);
}

console.log("学生脚本");
{
  const compiled = compileDiscretePid(defaultPidScript);
  const builtin = createPid(DT);
  const edited = createPid(DT, compiled);
  const args = {
    mode: "auto", setpoint: 0.5, measured: 0.2, kp: 0.5, ki: 0.1, kd: 0.2, uManual: 0, uMin: 0, uMax: 2,
  };
  check("编辑器中的示例与文件一致", builtin.update(args) === edited.update({ ...args }));
  check("示例脚本说明输入并去掉防御性判断", defaultPidScript.includes("偏差") && !defaultPidScript.includes("hasOwnProperty") && !defaultPidScript.includes("Number.isFinite"));
  const history = Array.from({ length: 2000 }, (_, index) => ({
    t: Math.round(index * DT * 1000) / 1000,
    levels: [0.2],
    sp: 0.5,
    qi: 0.1,
    mode: "auto",
  }));
  const record = buildSubmission({
    student: "student",
    experiment: "单容水槽 PID 控制",
    kind: "single",
    script: defaultPidScript,
    snapshot: {
      config: { sp: 0.5, kp: 0.5, ki: 0.1, kd: 0 },
      mode: "auto",
      speed: 1,
      time: history[history.length - 1].t,
      pv: 0.2,
      sp: 0.5,
      error: 0.3,
      qi: 0.1,
      history,
    },
  });
  check(
    "提交记录保留脚本和曲线首尾",
    record.script === defaultPidScript
      && record.samples.length <= 800
      && record.samples[0].t === 0
      && record.samples[record.samples.length - 1].t === history[history.length - 1].t,
    record.samples.length,
  );
  let rejected = false;
  try {
    compileDiscretePid("function other(){ return 1 }");
  } catch (error) {
    rejected = /discretePid/.test(error.message);
  }
  check("没有 discretePid 的脚本被拒绝", rejected);
  const proportional = compileDiscretePid("function discretePid({ error, kp }) { return kp * error; }");
  const exp = autoPlant("single", { kp: 0.5, ki: 0, kd: 0, sp: 0.5, R: 2, A: 1, H0: 0.2 });
  exp.setStudentPid(proportional);
  settle(exp, 40);
  check("学生编写的比例算法产生余差", near(exp.levels[0], 0.25, 0.01), exp.levels[0]);
  const broken = compileDiscretePid("function discretePid({ error }) { if (error > 0.2) throw new Error('学生脚本出错'); return 0.1; }");
  const failing = autoPlant("single");
  failing.setStudentPid(broken);
  const before = failing.time;
  failing.step();
  check("脚本运行出错时停止且不推进时间", !failing.running && failing.time === before && /学生脚本出错/.test(failing.snapshot().scriptError));
}

console.log(failed ? `\n${failed} 项未通过` : "\n全部通过");
process.exit(failed ? 1 : 0);
