function fixed(value, digits) {
  return (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits);
}

export function toCsv(history, kind) {
  const count = history[0]?.levels.length || 1;
  const bath = kind === "bath-temp";
  const headers = ["时间(s)"];
  if (bath) {
    headers.push("浴槽温度(°C)", "目标温度(°C)", "加热功率(%)", "控制模式");
  } else {
    for (let index = 1; index <= count; index += 1) headers.push(`液位${index}(m)`);
    headers.push("目标液位(m)", "控制输出(m³/s)", "控制模式");
  }
  const lines = [headers.join(",")];
  for (const row of history) {
    const cells = [fixed(row.t, 2)];
    if (bath) {
      cells.push(fixed(row.levels[0], 4), fixed(row.sp, 4), fixed(row.qi, 4));
    } else {
      for (let index = 0; index < count; index += 1) cells.push(fixed(row.levels[index], 6));
      cells.push(fixed(row.sp, 6), fixed(row.qi, 6));
    }
    cells.push(row.mode === "auto" ? "自动" : "手动");
    lines.push(cells.join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
