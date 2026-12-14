import { transferFormula } from "./transfer.js";
import { createChart, LEVEL_COLORS } from "./chart.js";
import { createClock } from "./clock.js";
import { downloadText, toCsv } from "./csv.js";
import { createExperiment } from "./experiment.js";
import { BASIC_EXPERIMENTS, findExperiment } from "./registry.js";
import { DT } from "./models.js";
import { compileDiscretePid } from "./pid.js";
import { defaultPidScript } from "./student-pid.js";
import { createPicture, createScene } from "./scene.js";
import { addSubmission, ensureDemoBaseline, getSubmission, listSubmissions } from "./demo-store.js";
import { buildSubmission } from "./submissions.js";
import {
  clearStudentScript,
  isAuthed,
  loadConfig,
  loginAs,
  logout,
  rememberNext,
  role,
  saveConfig,
  saveStudentScript,
  takeNext,
} from "./storage.js";

ensureDemoBaseline();

const app = document.querySelector("#app");
let cleanup = () => {};

function pathNow() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  return raw.startsWith("/") ? raw : `/${raw}`;
}

function route() {
  cleanup();
  cleanup = () => {};
  const path = pathNow();
  const parts = path.split("/").filter(Boolean);
  if (!isAuthed()) {
    if (path !== "/login") rememberNext(path);
    renderLogin();
    if (location.hash !== "#/login") location.replace("#/login");
    return;
  }
  if (path === "/" || path === "/login") {
    renderHall();
    if (location.hash !== "#/hall") location.replace("#/hall");
    return;
  }
  if (parts[0] === "hall") {
    renderHall();
    return;
  }
  if (parts[0] === "review") {
    if (role() !== "teacher") {
      location.replace("#/hall");
      return;
    }
    if (parts[1]) renderReview(parts[1]);
    else renderReviewList();
    return;
  }
  if (parts[0] === "lab" && parts[1]) {
    const item = findExperiment(parts[1]);
    if (!item) {
      location.replace("#/hall");
      return;
    }
    if (item.id === "bath" || item.id === "bath-conc") renderBath(item);
    else if (!item.available || !item.kind) renderPending(item);
    else renderLab(item);
    return;
  }
  location.replace("#/hall");
}

function shell(main, wide) {
  const who = role();
  const review = who === "teacher" ? `<a class="btn btn-ghost" href="#/review">查看提交</a>` : "";
  const label = who === "teacher" ? "教师" : "学生";
  return `
    <header class="topbar">
      <a class="brand" href="#/hall">
        <img class="school-logo" src="img/dhu-logo.png" alt="东华大学">
        <span class="brand-name"><strong>过程控制虚拟实验平台</strong><small>教学演示</small></span>
      </a>
      <div class="session">
        ${review}
        <span>${label}</span>
        <button id="logout" class="btn btn-ghost" type="button">退出</button>
      </div>
    </header>
    <main class="wrap${wide ? " wrap-wide" : ""}">${main}</main>`;
}

function bindLogout() {
  const button = document.querySelector("#logout");
  if (!button) return;
  button.addEventListener("click", () => {
    logout();
    location.hash = "#/login";
  });
}

function renderLogin() {
  document.title = "登录 · 过程控制系统设计与实践虚拟仿真实践平台";
  app.innerHTML = `
    <main class="login-screen">
      <div class="login-intro">
        <img class="school-logo" src="img/dhu-logo.png" alt="东华大学">
        <h1 class="course-name">过程控制系统设计与实践<br>虚拟仿真实践平台</h1>
      </div>
      <form id="login-form" class="card login-card" autocomplete="off">
        <fieldset class="role-choice">
          <legend>身份</legend>
          <label><input type="radio" name="role" value="student">学生</label>
          <label><input type="radio" name="role" value="teacher">教师</label>
        </fieldset>
        <label class="stack">账号<input id="login-user" name="username" autocomplete="off" value=""></label>
        <label class="stack">密码<input id="login-pass" name="password" type="password" autocomplete="off" value=""></label>
        <p id="login-error" class="form-error" role="alert"></p>
        <button id="login-submit" class="btn btn-primary" type="submit" disabled>游客登录</button>
      </form>
    </main>`;
  const form = document.querySelector("#login-form");
  const submit = document.querySelector("#login-submit");
  const error = document.querySelector("#login-error");
  form.addEventListener("change", () => {
    submit.disabled = !form.querySelector("input[name=role]:checked");
    error.textContent = "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = form.querySelector("input[name=role]:checked");
    if (!selected || !loginAs(selected.value)) {
      error.textContent = "请先选择学生或教师。";
      submit.disabled = true;
      return;
    }
    location.hash = `#${takeNext()}`;
  });
}

function renderHall() {
  document.title = "实验大厅 · 过程控制虚拟实验平台";
  const cards = BASIC_EXPERIMENTS.map((item) => `<article class="card ready">
      <h2>${item.name}</h2>
      <a class="btn btn-primary" href="#/lab/${item.id}">进入实验</a>
    </article>`).join("");
  app.innerHTML = shell(`
    <section class="page-intro">
      <h1>实验大厅</h1>
      <p>上方是基础水槽实验，下方是组合实验项目。</p>
    </section>
    <section class="hall-block">
      <h2>基础实验</h2>
      <div class="cards">${cards}</div>
    </section>
    <section class="hall-block">
      <h2>组合实验</h2>
      <article class="card ready hall-project">
        <h2>碳纤维凝固浴过程控制项目</h2>
        <a class="btn btn-primary" href="#/lab/bath">进入实验</a>
      </article>
    </section>`);
  bindLogout();
}

function renderBath(item) {
  const nested = item.id !== "bath";
  const title = item.name;
  document.title = `${title} · 过程控制虚拟实验平台`;
  const crumb = nested
    ? `<a href="#/hall">实验大厅</a> / <a href="#/lab/bath">碳纤维凝固浴过程控制项目</a> / ${title}`
    : `<a href="#/hall">实验大厅</a> / ${title}`;
  const lead = nested ? "凝固浴进水浓度控制回路。" : "在工艺图上选择一条控制回路。";
  app.innerHTML = shell(`
    <p class="crumb">${crumb}</p>
    <h1>${title}</h1>
    <p class="lead">${lead}</p>
    <section class="card bath-panel">
      <img class="bath-figure" src="img/bath-process.png" alt="凝固浴工艺控制图">
      <div class="bath-actions">
        <a class="btn btn-primary" href="#/lab/bath-temp">凝固浴水槽温度控制</a>
        <a class="btn btn-primary" href="#/lab/bath-conc">凝固浴进水浓度控制</a>
      </div>
    </section>`);
  bindLogout();
}

function renderPending(item) {
  document.title = `${item.name} · 过程控制虚拟实验平台`;
  app.innerHTML = shell(`
    <p class="crumb"><a href="#/hall">实验大厅</a> / ${item.name}</p>
    <section class="card pending-panel">
      <span class="badge">待建设</span>
      <h1>${item.name}</h1>
      <p>该实验尚未纳入首版，目前没有可操作的仿真、参数或曲线。</p>
      <a class="btn btn-primary" href="#/hall">返回实验大厅</a>
    </section>`);
  bindLogout();
}

function objectFields(kind) {
  const count = kind === "series"
    ? `<label>水槽数量 N<select id="param-n">${[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label>`
    : "";
  const resistance = kind === "interacting"
    ? `<label>连通水阻 R₁ (s/m²)<input id="param-r1" type="number" min="0.01" step="0.01"></label>
       <label>出水水阻 R₂ (s/m²)<input id="param-r2" type="number" min="0.01" step="0.01"></label>`
    : `<label>水阻 R (s/m²)<input id="param-r" type="number" min="0.01" step="0.01"></label>`;
  return `${count}
    <label>截面积 A (m²)<input id="param-a" type="number" min="0.01" step="0.01"></label>
    ${resistance}
    <label>初始液位 H₀ (m)<input id="param-h0" type="number" min="0" step="0.01"></label>`;
}

function bathPlantFields() {
  return `
    <p id="plant-tf" class="plant-tf"></p>
    <div class="fields">
      <label class="wide">分子系数 num<input id="param-num" type="text" spellcheck="false" placeholder="[2 3]"></label>
      <label class="wide">分母系数 den<input id="param-den" type="text" spellcheck="false" placeholder="[1 4 5]"></label>
      <label>纯滞后 θ (s)<input id="param-theta" type="number" min="0" max="180" step="0.1"></label>
      <label>初始温度 (°C)<input id="param-y0" type="number" min="0" max="200" step="0.1"></label>
    </div>`;
}

function renderLab(item) {
  document.title = `${item.name} · 过程控制虚拟实验平台`;
  const exp = createExperiment(item.kind, loadConfig(item.kind) || undefined);
  const clock = createClock({ dt: DT });
  const bath = item.kind === "bath-temp";
  const teacher = bath && role() === "teacher";
  clock.setSpeed(exp.speed);
  const crumb = bath
    ? `<a href="#/hall">实验大厅</a> / <a href="#/lab/bath">碳纤维凝固浴过程控制项目</a> / ${item.name}`
    : `<a href="#/hall">实验大厅</a> / ${item.name}`;
  const plantSection = bath
    ? (teacher
      ? `<section class="section"><h2>对象参数</h2>${bathPlantFields()}<p id="form-error" class="form-error" role="alert"></p><p id="cap-note" class="hint" hidden>记录已达上限，较早的数据已从曲线和导出中滚动删除。</p></section>`
      : `<p id="form-error" class="form-error" role="alert"></p><p id="cap-note" class="hint" hidden>记录已达上限，较早的数据已从曲线和导出中滚动删除。</p>`)
    : `<section class="section"><h2>对象参数</h2><div class="fields">${objectFields(item.kind)}</div><p id="form-error" class="form-error" role="alert"></p><p id="cap-note" class="hint" hidden>记录已达上限，较早的数据已从曲线和导出中滚动删除。</p></section>`;
  const tableHead = bath
    ? "<tr><th>对象</th><th>温度 (°C)</th><th>加热功率 (%)</th></tr>"
    : "<tr><th>水槽</th><th>液位 (m)</th><th>流出 (m³/s)</th></tr>";
  app.innerHTML = shell(`
    <p class="crumb">${crumb}</p>
    <h1>${item.name}</h1>
    <p class="lead">${item.detail}</p>
    <div class="lab-grid${teacher ? " has-model" : ""}">
      <aside class="card run-col">
        <section class="section">
          <h2>运行</h2>
          <div class="transport">
            <button id="lab-start" class="btn btn-primary" type="button">开始</button>
            <button id="lab-pause" class="btn btn-primary" type="button">暂停</button>
            <button id="lab-step" class="btn btn-primary" type="button">单步</button>
            <button id="lab-reset" class="btn btn-primary" type="button">重置</button>
            <button id="lab-export" class="btn btn-primary" type="button">导出 CSV</button>
          </div>
          <div class="segment" role="radiogroup" aria-label="仿真速度" style="margin-top:10px">
            <button type="button" data-speed="1" aria-checked="true">1 倍</button>
            <button type="button" data-speed="5" aria-checked="false">5 倍</button>
            <button type="button" data-speed="10" aria-checked="false">10 倍</button>
          </div>
        </section>
        <section class="section">
          <h2>控制</h2>
          <div class="segment" role="radiogroup" aria-label="控制模式">
            <button id="mode-manual" type="button" aria-checked="true">${bath ? "手动加热" : "手动进水"}</button>
            <button id="mode-auto" type="button" aria-checked="false">自动 PID</button>
          </div>
          <div class="fields" style="margin-top:10px">
            <label class="wide">${bath ? "目标温度 (°C)" : "目标液位 (m)"}<input id="param-sp" type="number" min="0" step="0.01"></label>
            <label>${bath ? "Kp (%/°C)" : "Kp (m²/s)"}<input id="param-kp" type="number" step="0.01"></label>
            <label>${bath ? "Ki (%/(°C·s))" : "Ki (m²/s²)"}<input id="param-ki" type="number" step="0.001"></label>
            <label>${bath ? "Kd (%·s/°C)" : "Kd (m²)"}<input id="param-kd" type="number" step="0.01"></label>
            <label class="wide">${bath ? "加热功率 (%)" : "手动进水 Qi (m³/s)"}
              <input id="param-qi" type="range" min="0" max="${bath ? 100 : 2}" step="${bath ? 0.1 : 0.01}">
              <b id="qi-readout">0.100</b>
            </label>
          </div>
        </section>
        ${teacher ? "" : plantSection}
        <section class="section">
          <button id="lab-submit" class="btn btn-primary btn-block" type="button">提交</button>
          <p id="submit-status" class="status-line" role="status"></p>
        </section>
      </aside>
      <div class="lab-center">
      <section class="card stage">
        <h2>过程画面</h2>
        <div id="scene" class="process-frame"></div>
        <div class="metrics">
          <div class="metric"><span>仿真时间</span><b id="metric-time">0.00 s</b></div>
          <div class="metric"><span>运行状态</span><b id="metric-state">未开始</b></div>
          <div class="metric"><span>控制模式</span><b id="metric-mode">手动</b></div>
          <div class="metric"><span>${bath ? "加热功率" : "进水流量"}</span><b id="metric-qi">0.000</b></div>
          <div class="metric"><span>${bath ? "目标温度" : "目标液位"}</span><b id="metric-sp">0.000</b></div>
          <div class="metric"><span>${bath ? "浴槽温度" : "被控液位"}</span><b id="metric-pv">0.000</b></div>
          <div class="metric"><span>偏差</span><b id="metric-error">0.000</b></div>
        </div>
        <table class="tank-table">
          <thead>${tableHead}</thead>
          <tbody id="tank-body"></tbody>
        </table>
      </section>
      <section class="card chart-card">
        <h2>实时趋势</h2>
        <div id="legend" class="legend"></div>
        <canvas id="chart" aria-label="${bath ? "温度与加热功率趋势" : "液位与流量趋势，液位用左侧坐标，流量用右侧坐标"}"></canvas>
      </section>
      ${teacher ? `<section class="card plant-card"><h2>被控对象模型</h2>${bathPlantFields()}<p class="hint">系数按 s 的降幂排列，支持空格或逗号分隔；暂停后可修改，点击应用将重置实验。分母支持 1–8 阶。</p><button id="plant-apply" class="btn btn-primary" type="button">应用模型并重置</button><p id="form-error" class="form-error" role="alert"></p><p id="cap-note" class="hint" hidden>记录已达上限，较早的数据已滚动删除。</p></section>` : ""}
      </div>
      <section class="card script-card">
        <h2>离散 PID 脚本</h2>
        <textarea id="pid-script" class="code-box" spellcheck="false" aria-label="离散 PID 脚本"></textarea>
        <div class="transport" style="margin-top:10px">
          <button id="pid-apply" class="btn btn-primary" type="button">应用脚本</button>
          <button id="pid-sample" class="btn btn-primary" type="button">恢复示例</button>
        </div>
        <p id="pid-script-error" class="form-error" role="alert"></p>
        <p id="pid-runtime" class="form-error" role="alert"></p>
      </section>
    </div>`, true);
  bindLogout();

  const scene = bath
    ? createPicture(document.querySelector("#scene"), "img/bath-tank.gif", "凝固浴水槽")
    : createScene(document.querySelector("#scene"));
  const chart = createChart(document.querySelector("#chart"));
  let last = performance.now();
  let raf = 0;

  function showError(message) {
    document.querySelector("#form-error").textContent = message || "";
  }

  function formatNum(value) {
    return String(Math.round(value * 1e6) / 1e6);
  }

  function fillForm() {
    const config = exp.config;
    const write = (id, value) => {
      const node = document.querySelector(id);
      if (node) node.value = formatNum(value);
    };
    write("#param-sp", config.sp);
    write("#param-kp", config.kp);
    write("#param-ki", config.ki);
    write("#param-kd", config.kd);
    write("#param-a", config.A);
    write("#param-r", config.R);
    write("#param-r1", config.R1);
    write("#param-r2", config.R2);
    write("#param-h0", config.H0);
    write("#param-k", config.K);
    write("#param-tau", config.tau);
    write("#param-theta", config.theta);
    write("#param-y0", config.y0);
    const count = document.querySelector("#param-n");
    if (count) count.value = String(config.N);
    const order = document.querySelector("#param-order");
    if (order) order.value = String(config.order);
    const formula = document.querySelector("#plant-tf");
    if (formula) formula.innerHTML = transferFormula(config);
    for (const [id,key] of [["#param-num","num"],["#param-den","den"]]) {
      const node=document.querySelector(id);
      if(node) node.value=`[${config[key].join(" ")}]`;
    }
    const slider = document.querySelector("#param-qi");
    if (exp.mode === "manual") slider.value = String(config.qi);
    document.querySelector("#qi-readout").textContent = Number(slider.value).toFixed(bath ? 2 : 3);
  }

  function persist() {
    saveConfig(item.kind, exp.config);
  }

  function legend() {
    document.querySelector("#legend").innerHTML = legendMarkup(exp.levels.length, item.kind);
  }

  function paint(snap) {
    document.querySelector("#metric-time").textContent = `${snap.time.toFixed(2)} s`;
    document.querySelector("#metric-state").textContent = snap.running ? "运行" : snap.time > 0 ? "已暂停" : "未开始";
    document.querySelector("#metric-mode").textContent = snap.mode === "auto" ? "自动" : "手动";
    const digits = bath ? 2 : 3;
    const pvUnit = bath ? "°C" : "m";
    const mvUnit = bath ? "%" : "m³/s";
    document.querySelector("#metric-qi").textContent = `${snap.qi.toFixed(digits)} ${mvUnit}`;
    document.querySelector("#metric-sp").textContent = `${snap.sp.toFixed(digits)} ${pvUnit}`;
    document.querySelector("#metric-pv").textContent = `${snap.pv.toFixed(digits)} ${pvUnit}`;
    document.querySelector("#metric-error").textContent = `${snap.error.toFixed(digits)} ${pvUnit}`;
    document.querySelector("#cap-note").hidden = !snap.capped;
    const runtime = document.querySelector("#pid-runtime");
    if (runtime) runtime.textContent = snap.scriptError || "";
    const rows = bath
      ? `<tr><td>凝固浴（被控）</td><td>${snap.pv.toFixed(2)}</td><td>${snap.qi.toFixed(2)}</td></tr>`
      : snap.levels.map((level, index) => {
        const name = snap.kind === "single" ? "水槽" : `水槽${index + 1}`;
        const tag = index === snap.controlledIndex ? "（被控）" : "";
        return `<tr><td>${name}${tag}</td><td>${level.toFixed(3)}</td><td>${snap.outflows[index].toFixed(3)}</td></tr>`;
      }).join("");
    document.querySelector("#tank-body").innerHTML = rows;
    document.querySelector("#lab-start").disabled = snap.running;
    document.querySelector("#lab-start").textContent = snap.running ? "运行中" : snap.time > 0 ? "继续" : "开始";
    document.querySelector("#lab-pause").disabled = !snap.running;
    document.querySelector("#mode-manual").setAttribute("aria-checked", String(snap.mode === "manual"));
    document.querySelector("#mode-auto").setAttribute("aria-checked", String(snap.mode === "auto"));
    document.querySelectorAll("[data-speed]").forEach((button) => {
      button.setAttribute("aria-checked", String(Number(button.dataset.speed) === snap.speed));
    });
    for (const id of ["#param-n", "#param-a", "#param-r", "#param-r1", "#param-r2", "#param-h0", "#param-order", "#param-k", "#param-tau", "#param-theta", "#param-y0", "#param-num", "#param-den", "#plant-apply"]) {
      const node = document.querySelector(id);
      if (node) node.disabled = snap.running;
    }
    const slider = document.querySelector("#param-qi");
    slider.disabled = snap.mode !== "manual";
    if (snap.mode === "auto") {
      slider.value = String(snap.qi);
      document.querySelector("#qi-readout").textContent = snap.qi.toFixed(bath ? 2 : 3);
    }
  }

  function parseComplete(raw) {
    const text = String(raw).trim();
    if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
  }

  function bindLive(id, apply) {
    const input = document.querySelector(id);
    input.addEventListener("input", () => {
      const value = parseComplete(input.value);
      if (value === null) return;
      const result = apply(value);
      showError(result.ok ? "" : result.errors[0]);
      if (result.ok) persist();
    });
    input.addEventListener("change", () => {
      const value = parseComplete(input.value);
      const result = value === null ? { ok: false, errors: ["请输入有效数值"] } : apply(value);
      if (!result.ok) {
        showError(result.errors[0]);
        fillForm();
      }
    });
  }

  function bindPlant(id, apply) {
    const input = document.querySelector(id);
    if (!input) return;
    input.addEventListener("change", () => {
      const value = parseComplete(input.value);
      const result = value === null ? { ok: false, errors: ["请输入有效数值"] } : apply(value);
      showError(result.ok ? "" : result.errors[0]);
      fillForm();
      legend();
      if (result.ok) persist();
    });
  }

  document.querySelector("#lab-start").addEventListener("click", () => {
    exp.start();
    last = performance.now();
  });
  document.querySelector("#lab-pause").addEventListener("click", () => exp.pause());
  document.querySelector("#lab-step").addEventListener("click", () => {
    exp.pause();
    exp.step();
    last = performance.now();
  });
  document.querySelector("#lab-reset").addEventListener("click", () => {
    exp.reset();
    showError("");
    last = performance.now();
  });
  document.querySelector("#lab-export").addEventListener("click", () => {
    const stamp = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    const name = `${item.name.replace(/\s+/g, "")}-${stamp.getFullYear()}${pad(stamp.getMonth() + 1)}${pad(stamp.getDate())}-${pad(stamp.getHours())}${pad(stamp.getMinutes())}${pad(stamp.getSeconds())}.csv`;
    downloadText(name, toCsv(exp.history, item.kind));
  });
  document.querySelectorAll("[data-speed]").forEach((button) => {
    button.addEventListener("click", () => exp.setSpeed(Number(button.dataset.speed)));
  });
  document.querySelector("#mode-manual").addEventListener("click", () => {
    exp.setMode("manual");
    fillForm();
    persist();
  });
  document.querySelector("#mode-auto").addEventListener("click", () => {
    exp.setMode("auto");
    persist();
  });
  document.querySelector("#param-qi").addEventListener("input", (event) => {
    if (exp.mode !== "manual") return;
    const result = exp.setManualQi(Number(event.target.value));
    if (!result.ok) {
      showError(result.errors[0]);
      return;
    }
    showError("");
    document.querySelector("#qi-readout").textContent = Number(event.target.value).toFixed(bath ? 2 : 3);
    persist();
  });
  bindLive("#param-sp", (value) => exp.setSetpoint(value));
  bindLive("#param-kp", (value) => exp.setGain("kp", value));
  bindLive("#param-ki", (value) => exp.setGain("ki", value));
  bindLive("#param-kd", (value) => exp.setGain("kd", value));
  bindPlant("#param-a", (value) => exp.setArea(value));
  bindPlant("#param-r", (value) => exp.setResistance(value));
  bindPlant("#param-r1", (value) => exp.setResistancePair("R1", value));
  bindPlant("#param-r2", (value) => exp.setResistancePair("R2", value));
  bindPlant("#param-h0", (value) => exp.setInitialLevel(value));
  bindPlant("#param-k", (value) => exp.setBathGain(value));
  bindPlant("#param-tau", (value) => exp.setBathTau(value));
  bindPlant("#param-theta", (value) => exp.setBathDelay(value));
  bindPlant("#param-y0", (value) => exp.setBathInitial(value));
  const applyModel=document.querySelector("#plant-apply");
  if(applyModel) applyModel.addEventListener("click",()=>{
    const result=exp.setBathTransfer(document.querySelector("#param-num").value,document.querySelector("#param-den").value);
    showError(result.ok ? "" : result.errors[0]);
    if(result.ok) { fillForm(); persist(); }
  });
  const count = document.querySelector("#param-n");
  if (count) {
    count.addEventListener("change", () => {
      const result = exp.setTankCount(Number(count.value));
      showError(result.ok ? "" : result.errors[0]);
      fillForm();
      legend();
      if (result.ok) persist();
    });
  }
  const order = document.querySelector("#param-order");
  if (order) {
    order.addEventListener("change", () => {
      const result = exp.setBathOrder(Number(order.value));
      showError(result.ok ? "" : result.errors[0]);
      fillForm();
      legend();
      if (result.ok) persist();
    });
  }
  document.querySelectorAll("input[type=number]").forEach((input) => {
    input.addEventListener("wheel", () => input.blur(), { passive: true });
  });

  const scriptBox = document.querySelector("#pid-script");
  const scriptError = document.querySelector("#pid-script-error");
  const sampleSource = bath
    ? defaultPidScript
      .replace("目标液位 − 测量液位，单位 m", "目标温度 − 浴槽温度，单位 °C")
      .replace("进水流量下限，单位 m³/s", "加热功率下限，单位 %")
      .replace("进水流量上限，单位 m³/s", "加热功率上限，单位 %")
    : defaultPidScript;
  scriptBox.value = sampleSource;
  scriptBox.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const start = scriptBox.selectionStart;
    const end = scriptBox.selectionEnd;
    scriptBox.value = `${scriptBox.value.slice(0, start)}  ${scriptBox.value.slice(end)}`;
    scriptBox.selectionStart = start + 2;
    scriptBox.selectionEnd = start + 2;
  });
  document.querySelector("#pid-apply").addEventListener("click", () => {
    try {
      const result = exp.setStudentPid(compileDiscretePid(scriptBox.value));
      if (!result.ok) {
        scriptError.textContent = result.errors[0];
        return;
      }
      saveStudentScript(scriptBox.value);
      scriptError.textContent = "脚本已应用。";
    } catch (error) {
      scriptError.textContent = error instanceof Error ? error.message : "脚本无法应用";
    }
  });
  document.querySelector("#pid-sample").addEventListener("click", () => {
    try {
      const result = exp.setStudentPid(compileDiscretePid(sampleSource));
      if (!result.ok) {
        scriptError.textContent = result.errors[0];
        return;
      }
      scriptBox.value = sampleSource;
      clearStudentScript();
      scriptError.textContent = "已恢复示例。";
    } catch (error) {
      scriptError.textContent = error instanceof Error ? error.message : "示例无法恢复";
    }
  });
  document.querySelector("#lab-submit").addEventListener("click", () => {
    const button = document.querySelector("#lab-submit");
    const status = document.querySelector("#submit-status");
    button.disabled = true;
    status.classList.remove("is-error");
    try {
      addSubmission(buildSubmission({
        student: role(),
        experiment: item.name,
        kind: item.kind,
        script: scriptBox.value,
        snapshot: exp.snapshot(),
      }));
      status.textContent = "已提交。退出登录后恢复为预设示例。";
    } catch (error) {
      status.classList.add("is-error");
      status.textContent = error instanceof Error ? error.message : "提交失败";
    } finally {
      button.disabled = false;
    }
  });

  function onVisible() {
    clock.setHidden(document.hidden);
    last = performance.now();
  }
  document.addEventListener("visibilitychange", onVisible);

  function loop(now) {
    const elapsed = Math.min(0.25, Math.max(0, (now - last) / 1000));
    last = now;
    clock.setSpeed(exp.speed);
    if (!document.hidden && exp.running) {
      const steps = clock.consume(elapsed);
      for (let index = 0; index < steps; index += 1) exp.step();
    }
    const snap = exp.snapshot();
    scene.update(snap);
    scene.tick(document.hidden ? 0 : elapsed);
    chart.draw(snap);
    paint(snap);
    raf = requestAnimationFrame(loop);
  }

  fillForm();
  legend();
  const first = exp.snapshot();
  scene.update(first);
  chart.draw(first);
  paint(first);
  last = performance.now();
  raf = requestAnimationFrame(loop);
  cleanup = () => {
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", onVisible);
    scene.destroy();
    chart.destroy();
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso || "";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function roleLabel(value) {
  if (value === "teacher") return "教师";
  if (value === "student") return "学生";
  return value || "";
}

function studentLabel(item) {
  if (item && item.name) return item.name;
  return roleLabel(item && item.student);
}

function legendMarkup(count, kind) {
  if (kind === "bath-temp") {
    return `<span><i style="background:${LEVEL_COLORS[0]}"></i>浴槽温度 (°C)</span><span><i class="dashed"></i>目标温度 (°C)</span><span><i style="background:#b91c1c"></i>加热功率 (%)</span>`;
  }
  const bits = [];
  for (let index = 0; index < count; index += 1) {
    const name = count === 1 ? "液位 (m)" : `液位${index + 1} (m)`;
    bits.push(`<span><i style="background:${LEVEL_COLORS[index % LEVEL_COLORS.length]}"></i>${name}</span>`);
  }
  bits.push(`<span><i class="dashed"></i>目标液位 (m)</span>`);
  bits.push(`<span><i style="background:#b91c1c"></i>进水流量 (m³/s)</span>`);
  return bits.join("");
}

function renderReviewList() {
  document.title = "提交记录 · 过程控制虚拟实验平台";
  app.innerHTML = shell(`
    <p class="crumb"><a href="#/hall">实验大厅</a> / 提交记录</p>
    <h1>提交记录</h1>
    <div id="review-list"></div>`);
  bindLogout();
  const list = document.querySelector("#review-list");
  const items = listSubmissions();
  if (!items.length) {
    list.textContent = "还没有提交。";
    return;
  }
  const rows = items.map((item) => `<tr>
    <td>${escapeHtml(formatWhen(item.submittedAt))}</td>
    <td>${escapeHtml(studentLabel(item))}</td>
    <td>${escapeHtml(item.experiment)}</td>
    <td>${Number(item.time).toFixed(2)} s</td>
    <td>${Number(item.error).toFixed(3)} ${item.kind === "bath-temp" ? "°C" : "m"}</td>
    <td><a href="#/review/${encodeURIComponent(item.id)}">查看</a></td>
  </tr>`).join("");
  list.innerHTML = `<table class="tank-table review-table">
    <thead><tr><th>提交时间</th><th>学生</th><th>实验</th><th>仿真时间</th><th>偏差</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderReview(id) {
  document.title = "提交详情 · 过程控制虚拟实验平台";
  app.innerHTML = shell(`
    <p class="crumb"><a href="#/hall">实验大厅</a> / <a href="#/review">提交记录</a></p>
    <h1 id="review-title">提交详情</h1>
    <div id="review-body"></div>`, true);
  bindLogout();
  const body = document.querySelector("#review-body");
  const item = getSubmission(id);
  let chart = null;
  let alive = true;
  cleanup = () => {
    alive = false;
    if (chart) chart.destroy();
  };
  if (!item) {
    body.textContent = "没有这条提交。";
    return;
  }
  document.title = `${item.experiment} · 提交详情`;
  document.querySelector("#review-title").textContent = item.experiment;
  const count = item.samples && item.samples.length ? item.samples[0].levels.length : 0;
  const bath = item.kind === "bath-temp";
  const pvName = bath ? "目标温度" : "目标液位";
  const yName = bath ? "浴槽温度" : "被控液位";
  const mvName = bath ? "加热功率" : "进水流量";
  const pvUnit = bath ? "°C" : "m";
  const mvUnit = bath ? "%" : "m³/s";
  body.innerHTML = `
    <section class="card chart-card">
      <h2>控制效果</h2>
      <div class="metrics">
        <div class="metric"><span>学生</span><b>${escapeHtml(studentLabel(item))}</b></div>
        <div class="metric"><span>提交时间</span><b>${escapeHtml(formatWhen(item.submittedAt))}</b></div>
        <div class="metric"><span>仿真时间</span><b>${Number(item.time).toFixed(2)} s</b></div>
        <div class="metric"><span>控制模式</span><b>${item.mode === "auto" ? "自动" : "手动"}</b></div>
        <div class="metric"><span>${pvName}</span><b>${Number(item.sp).toFixed(3)} ${pvUnit}</b></div>
        <div class="metric"><span>${yName}</span><b>${Number(item.pv).toFixed(3)} ${pvUnit}</b></div>
        <div class="metric"><span>偏差</span><b>${Number(item.error).toFixed(3)} ${pvUnit}</b></div>
        <div class="metric"><span>${mvName}</span><b>${Number(item.qi).toFixed(3)} ${mvUnit}</b></div>
      </div>
      <div id="legend" class="legend" style="margin-top:12px">${legendMarkup(count, item.kind)}</div>
      <canvas id="chart" aria-label="${bath ? "提交的温度与加热功率曲线" : "提交的液位与流量曲线"}"></canvas>
    </section>
    <section class="card script-card" style="margin-top:16px">
      <h2>离散 PID 脚本</h2>
      <textarea id="review-script" class="code-box" readonly aria-label="提交的离散 PID 脚本"></textarea>
    </section>`;
  document.querySelector("#review-script").value = item.script || "";
  const levels = count ? item.samples[item.samples.length - 1].levels : [];
  const canvas = document.querySelector("#chart");
  chart = createChart(canvas);
  const snap = {
    kind: item.kind,
    history: item.samples,
    levels,
    sp: item.sp,
    span: Math.max(10, Number(item.time) || 0),
  };
  requestAnimationFrame(() => {
    if (alive) chart.draw(snap);
  });
}

window.addEventListener("hashchange", route);
route();
