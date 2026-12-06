const LEVEL_COLORS = ["#0369a1", "#0f766e", "#c2410c", "#6d28d9", "#be123c", "#a16207", "#0e7490", "#4338ca", "#b45309", "#334155"];

function windowOf(history, spanSeconds) {
  const end = history.length ? history[history.length - 1].t : 0;
  const custom = Number.isFinite(spanSeconds) && spanSeconds > 0;
  const span = custom ? spanSeconds : (end <= 120 ? Math.max(10, end) : 120);
  const start = custom ? Math.max(0, end - spanSeconds) : (end <= 120 ? 0 : end - 120);
  const visible = history.filter((row) => row.t >= start - 1e-9 && row.t <= start + span + 1e-9);
  const maxPoints = 700;
  if (visible.length <= maxPoints) return { rows: visible, start, end: start + span };
  const stride = Math.ceil(visible.length / maxPoints);
  const rows = [];
  for (let index = 0; index < visible.length; index += stride) rows.push(visible[index]);
  const last = visible[visible.length - 1];
  if (rows[rows.length - 1] !== last) rows.push(last);
  return { rows, start, end: start + span };
}

export function createChart(canvas) {
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let last = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const nextWidth = Math.max(1, rect.width);
    const nextHeight = Math.max(1, rect.height);
    const nextCanvasWidth = Math.floor(nextWidth * ratio);
    const nextCanvasHeight = Math.floor(nextHeight * ratio);
    if (nextCanvasWidth === canvas.width && nextCanvasHeight === canvas.height && width === nextWidth && height === nextHeight) {
      return false;
    }
    width = nextWidth;
    height = nextHeight;
    canvas.width = nextCanvasWidth;
    canvas.height = nextCanvasHeight;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return true;
  }

  const observer = new ResizeObserver(() => {
    if (resize() && last) paint();
  });
  observer.observe(canvas);
  resize();

  function draw(snapshot) {
    last = snapshot;
    resize();
    paint();
  }

  function paint() {
    const snapshot = last;
    if (!snapshot || !width || !height) return;
    const pad = { left: 58, right: 62, top: 34, bottom: 36 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);

    const { rows, start, end } = windowOf(snapshot.history, snapshot.span);
    let levelMax = Math.max(0.6, snapshot.sp);
    for (const row of rows) {
      levelMax = Math.max(levelMax, row.sp, ...row.levels);
    }
    levelMax *= 1.12;
    const flowMax = snapshot.kind === "bath-temp" ? 100 : 2;
    const leftLabel = snapshot.kind === "bath-temp" ? "温度 (°C)" : "液位 (m)";
    const rightLabel = snapshot.kind === "bath-temp" ? "加热功率 (%)" : "流量 (m³/s)";
    const xOf = (time) => pad.left + ((time - start) / Math.max(1e-6, end - start)) * plotW;
    const yLevel = (value) => pad.top + (1 - value / levelMax) * plotH;
    const yFlow = (value) => pad.top + (1 - Math.min(flowMax, Math.max(0, value)) / flowMax) * plotH;

    context.strokeStyle = "#e4eef5";
    context.fillStyle = "#4b6278";
    context.font = "14px Segoe UI, Microsoft YaHei, sans-serif";
    context.lineWidth = 1;
    context.textAlign = "right";
    for (let tick = 0; tick <= 4; tick += 1) {
      const ratio = tick / 4;
      const y = pad.top + ratio * plotH;
      context.beginPath();
      context.moveTo(pad.left, y);
      context.lineTo(pad.left + plotW, y);
      context.stroke();
      context.fillText((levelMax * (1 - ratio)).toFixed(2), pad.left - 8, y + 4);
      context.textAlign = "left";
      context.fillText((flowMax * (1 - ratio)).toFixed(1), pad.left + plotW + 8, y + 4);
      context.textAlign = "right";
    }

    context.strokeStyle = "#64788a";
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(pad.left, pad.top);
    context.lineTo(pad.left, pad.top + plotH);
    context.lineTo(pad.left + plotW, pad.top + plotH);
    context.stroke();
    context.beginPath();
    context.moveTo(pad.left + plotW, pad.top);
    context.lineTo(pad.left + plotW, pad.top + plotH);
    context.stroke();

    context.textAlign = "center";
    context.fillStyle = "#16384a";
    const ticks = 4;
    for (let tick = 0; tick <= ticks; tick += 1) {
      const time = start + ((end - start) * tick) / ticks;
      context.fillText(time.toFixed(0), xOf(time), pad.top + plotH + 22);
    }
    context.fillText("时间 (s)", pad.left + plotW / 2, height - 4);
    context.save();
    context.translate(16, pad.top + plotH / 2);
    context.rotate(-Math.PI / 2);
    context.fillStyle = "#0369a1";
    context.fillText(leftLabel, 0, 0);
    context.restore();
    context.save();
    context.translate(width - 16, pad.top + plotH / 2);
    context.rotate(Math.PI / 2);
    context.fillStyle = "#b91c1c";
    context.fillText(rightLabel, 0, 0);
    context.restore();

    function stroke(read, color, dashed, axis) {
      if (rows.length < 1) return;
      context.beginPath();
      rows.forEach((row, index) => {
        const x = xOf(row.t);
        const y = axis === "flow" ? yFlow(read(row)) : yLevel(read(row));
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.strokeStyle = color;
      context.lineWidth = dashed ? 1.6 : 2;
      context.setLineDash(dashed ? [7, 5] : []);
      context.stroke();
      context.setLineDash([]);
    }

    const count = snapshot.levels.length;
    for (let index = 0; index < count; index += 1) {
      stroke((row) => row.levels[index], LEVEL_COLORS[index % LEVEL_COLORS.length], false, "level");
    }
    stroke((row) => row.sp, "#1d4ed8", true, "level");
    stroke((row) => row.qi, "#b91c1c", false, "flow");
  }

  return {
    draw,
    destroy() {
      observer.disconnect();
    },
    colors: LEVEL_COLORS,
  };
}

export { LEVEL_COLORS };
