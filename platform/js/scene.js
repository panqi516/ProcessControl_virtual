const NS = "http://www.w3.org/2000/svg";

function el(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function pipe(parent, d) {
  parent.appendChild(el("path", {
    d,
    fill: "none",
    stroke: "#8aa3b3",
    "stroke-width": 14,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  }));
  const flow = el("path", {
    d,
    fill: "none",
    stroke: "#e7f8ff",
    "stroke-width": 4,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "stroke-dasharray": "10 12",
  });
  parent.appendChild(flow);
  return flow;
}

function stackedTanks(count, label, names) {
  const tankW = 168;
  const tankH = 156;
  const gapY = 44;
  const x = 210;
  const top = 28;
  const width = 760;
  const height = top + count * tankH + Math.max(0, count - 1) * gapY + 36;
  const tanks = Array.from({ length: count }, (_, index) => ({
    x,
    y: top + index * (tankH + gapY),
    w: tankW,
    h: tankH,
    name: names[index] || `水槽${index + 1}`,
    controlled: index === count - 1,
  }));
  const pipes = [];
  const first = tanks[0];
  pipes.push({ d: `M 36 ${first.y + 16} H ${first.x}` });
  for (let index = 0; index < count - 1; index += 1) {
    const from = tanks[index];
    const to = tanks[index + 1];
    const yOut = from.y + from.h - 16;
    const yIn = to.y + 16;
    const right = from.x + from.w;
    pipes.push({ d: `M ${right} ${yOut} H ${right + 78} V ${yIn} H ${right}` });
  }
  const last = tanks[count - 1];
  const outletY = last.y + last.h - 16;
  pipes.push({ d: `M ${last.x + last.w} ${outletY} H ${width - 36}` });
  return {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    label,
    tanks,
    pipes,
    marks: [{ x: 118, y: first.y + 2 }, { x: width - 120, y: outletY - 16 }],
  };
}

function interactingTanks() {
  const tankW = 156;
  const tankH = 210;
  const y = 36;
  const width = 760;
  const left = { x: 128, y, w: tankW, h: tankH, name: "水槽1", controlled: false };
  const right = { x: 476, y, w: tankW, h: tankH, name: "水槽2", controlled: true };
  const inletY = y + 16;
  const bottomY = y + tankH - 16;
  const height = bottomY + 48;
  return {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    label: "相互作用双容水槽",
    tanks: [left, right],
    pipes: [
      { d: `M 36 ${inletY} H ${left.x}` },
      { d: `M ${left.x + left.w} ${bottomY} H ${right.x}` },
      { d: `M ${right.x + right.w} ${bottomY} H ${width - 36}` },
    ],
    marks: [
      { x: (36 + left.x) / 2, y: inletY - 14 },
      { x: (left.x + left.w + right.x) / 2, y: bottomY - 18 },
      { x: (right.x + right.w + width - 36) / 2, y: bottomY - 18 },
    ],
  };
}

export function createPicture(container, src, label) {
  container.replaceChildren();
  const img = document.createElement("img");
  img.className = "process-photo";
  img.src = src;
  img.alt = label;
  container.appendChild(img);
  return {
    update() {},
    tick() {},
    destroy() {
      container.replaceChildren();
    },
  };
}

export function createScene(container) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let svg = null;
  let built = "";
  let range = 1;
  let waters = [];
  let surfaces = [];
  let levelTexts = [];
  let flowPaths = [];
  let flowMarks = [];
  let scaleText = null;
  let phases = [];

  function mount(markup) {
    container.replaceChildren();
    svg = el("svg", { viewBox: markup.viewBox, role: "img", "aria-label": markup.label });
    if (markup.pixelWidth) {
      svg.setAttribute("width", markup.pixelWidth);
      svg.setAttribute("height", markup.pixelHeight);
    } else {
      svg.style.width = "100%";
      svg.style.height = "auto";
    }
    const defs = el("defs", {});
    const gradient = el("linearGradient", { id: "waterGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
    gradient.appendChild(el("stop", { offset: "0", "stop-color": "#8fe4f8" }));
    gradient.appendChild(el("stop", { offset: "1", "stop-color": "#0b7ea4" }));
    defs.appendChild(gradient);
    markup.tanks.forEach((_, index) => {
      const clip = el("clipPath", { id: `clip-${index}` });
      const rect = markup.tanks[index];
      clip.appendChild(el("rect", {
        x: rect.x + 6,
        y: rect.y + 8,
        width: rect.w - 12,
        height: rect.h - 16,
        rx: 8,
      }));
      defs.appendChild(clip);
    });
    svg.appendChild(defs);
    svg.appendChild(el("rect", {
      x: 0,
      y: 0,
      width: markup.width,
      height: markup.height,
      fill: "#f3fbfe",
    }));
    const pipes = el("g", {});
    flowPaths = markup.pipes.map((item) => pipe(pipes, item.d));
    svg.appendChild(pipes);
    waters = [];
    surfaces = [];
    levelTexts = [];
    markup.tanks.forEach((tank, index) => {
      const group = el("g", {});
      group.appendChild(el("rect", {
        x: tank.x,
        y: tank.y,
        width: tank.w,
        height: tank.h,
        rx: 14,
        fill: "rgba(255,255,255,0.55)",
        stroke: tank.controlled ? "#0b6bcb" : "#6d93a6",
        "stroke-width": tank.controlled ? 3.5 : 2.5,
      }));
      group.appendChild(el("ellipse", {
        cx: tank.x + tank.w / 2,
        cy: tank.y + 8,
        rx: tank.w / 2 - 2,
        ry: 8,
        fill: "#d7ebf5",
        stroke: "#6d93a6",
      }));
      const water = el("rect", {
        x: tank.x + 6,
        y: tank.y + tank.h - 20,
        width: tank.w - 12,
        height: 12,
        fill: "url(#waterGrad)",
        "clip-path": `url(#clip-${index})`,
      });
      const surface = el("ellipse", {
        cx: tank.x + tank.w / 2,
        cy: tank.y + tank.h - 20,
        rx: tank.w / 2 - 14,
        ry: 6,
        fill: "#d8f6ff",
        "clip-path": `url(#clip-${index})`,
      });
      group.appendChild(water);
      group.appendChild(surface);
      const name = el("text", {
        x: tank.x + tank.w / 2,
        y: tank.y + 36,
        "text-anchor": "middle",
        fill: "#16384a",
        "font-size": 15,
        "font-weight": 700,
      });
      name.textContent = tank.name;
      group.appendChild(name);
      if (tank.controlled) {
        const tag = el("text", {
          x: tank.x + tank.w / 2,
          y: tank.y - 10,
          "text-anchor": "middle",
          fill: "#0b6bcb",
          "font-size": 14,
          "font-weight": 700,
        });
        tag.textContent = "被控";
        group.appendChild(tag);
      }
      const level = el("text", {
        x: tank.x + tank.w / 2,
        y: tank.y + 62,
        "text-anchor": "middle",
        fill: "#16384a",
        "font-size": 14,
        stroke: "rgba(243,251,254,0.92)",
        "stroke-width": 4,
        "paint-order": "stroke",
      });
      group.appendChild(level);
      svg.appendChild(group);
      waters.push({ node: water, tank });
      surfaces.push({ node: surface, tank });
      levelTexts.push(level);
    });
    flowMarks = markup.marks.map((mark) => {
      const text = el("text", {
        x: mark.x,
        y: mark.y,
        "text-anchor": "middle",
        fill: "#16384a",
        "font-size": 14,
      });
      svg.appendChild(text);
      return text;
    });
    scaleText = el("text", {
      x: 18,
      y: markup.height - 16,
      fill: "#4b6278",
      "font-size": 14,
    });
    svg.appendChild(scaleText);
    container.appendChild(svg);
    phases = flowPaths.map(() => 0);
  }

  function layout(snapshot) {
    const count = snapshot.levels.length;
    if (snapshot.kind === "single" || snapshot.kind === "bath-temp") {
      const bath = snapshot.kind === "bath-temp";
      const tank = { x: 250, y: 36, w: 180, h: 210, name: bath ? "凝固浴" : "水槽", controlled: true };
      const inletY = tank.y + 16;
      const outletY = tank.y + tank.h - 16;
      return {
        width: 760,
        height: outletY + 48,
        viewBox: `0 0 760 ${outletY + 48}`,
        label: bath ? "凝固浴水槽" : "单容水槽",
        tanks: [tank],
        pipes: [
          { d: `M 36 ${inletY} H ${tank.x}` },
          { d: `M ${tank.x + tank.w} ${outletY} H 700` },
        ],
        marks: [{ x: 140, y: inletY - 14 }, { x: 600, y: outletY - 14 }],
      };
    }
    if (snapshot.kind === "interacting") return interactingTanks();
    const names = Array.from({ length: count }, (_, index) => `水槽${index + 1}`);
    return stackedTanks(count, "串联多容水槽", names);
  }

  function update(snapshot) {
    const key = `${snapshot.kind}:${snapshot.levels.length}`;
    if (key !== built) {
      built = key;
      range = 1;
      mount(layout(snapshot));
    }
    const needed = Math.max(0.8, snapshot.sp, ...snapshot.levels) * 1.18;
    range = needed > range ? needed : Math.max(needed, range * 0.992);
    const inner = (tank, level) => {
      const top = tank.y + 8;
      const height = tank.h - 16;
      const ratio = Math.max(0, Math.min(1, level / range));
      const waterH = Math.max(2, ratio * height);
      return { y: top + height - waterH, h: waterH };
    };
    snapshot.levels.forEach((level, index) => {
      const box = inner(waters[index].tank, level);
      waters[index].node.setAttribute("y", box.y);
      waters[index].node.setAttribute("height", box.h);
      surfaces[index].node.setAttribute("cy", box.y);
      levelTexts[index].textContent = snapshot.kind === "bath-temp"
        ? `${level.toFixed(2)} °C`
        : `${level.toFixed(3)} m`;
    });
    if (scaleText) {
      scaleText.textContent = snapshot.kind === "bath-temp"
        ? `显示 0–${range.toFixed(1)} °C`
        : `显示 0–${range.toFixed(2)} m`;
    }
    const values = pipeFlows(snapshot);
    const marks = markFlows(snapshot);
    flowMarks.forEach((mark, index) => {
      const value = marks[index];
      if (value === undefined) {
        mark.textContent = "";
        return;
      }
      const reverse = value < -0.0005;
      const label = flowLabel(snapshot.kind, index, reverse);
      mark.textContent = snapshot.kind === "bath-temp"
        ? `${label} ${value.toFixed(1)}%`
        : `${label} ${value.toFixed(3)}`;
    });
    flowPaths.forEach((path, index) => {
      const value = values[index] || 0;
      path.dataset.flow = String(value);
      path.setAttribute("stroke", value < -0.0005 ? "#ffd0a8" : "#e7f8ff");
    });
  }

  function tick(realDt) {
    if (reduceMotion) return;
    flowPaths.forEach((path, index) => {
      const value = Number(path.dataset.flow) || 0;
      if (Math.abs(value) < 0.008) return;
      const direction = value < 0 ? -1 : 1;
      phases[index] += realDt * (18 + Math.min(90, Math.abs(value) * 70)) * direction;
      path.setAttribute("stroke-dashoffset", String(-phases[index]));
    });
  }

  function destroy() {
    container.replaceChildren();
    svg = null;
    built = "";
  }

  return { update, tick, destroy };
}

function pipeFlows(snapshot) {
  const { flows } = snapshot;
  if (snapshot.kind === "bath-temp") return [flows.inlet / 100, 0];
  if (snapshot.kind === "series") return [flows.inlet, ...flows.links, flows.outlets[0]];
  if (snapshot.kind === "interacting") return [flows.inlet, flows.links[0], flows.outlets[0]];
  return [flows.inlet, flows.outlets[0]];
}

function markFlows(snapshot) {
  const { flows } = snapshot;
  if (snapshot.kind === "bath-temp") return [flows.inlet];
  if (snapshot.kind === "interacting") return [flows.inlet, flows.links[0], flows.outlets[0]];
  return [flows.inlet, flows.outlets[0]];
}

function flowLabel(kind, index, reverse) {
  if (kind === "bath-temp" && index === 0) return "加热";
  if (kind === "interacting" && index === 1) return reverse ? "槽间反向" : "槽间";
  if (index === 0) return "进水";
  return "出流";
}
