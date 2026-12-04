function fixed(value, digits) {
  return (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits);
}

export function toCsv(history) {
  const count = history[0]?.levels.length || 1;
  const headers = ["时间(s)"];
  for (let index = 1; index <= count; index += 1) headers.push(`液位${index}(m)`);
  headers.push("目标液位(m)", "控制输出(m³/s)", "控制模式");
  const lines = [headers.join(",")];
  for (const row of history) {
    const cells = [fixed(row.t, 2)];
    for (let index = 0; index < count; index += 1) cells.push(fixed(row.levels[index], 6));
    cells.push(fixed(row.sp, 6), fixed(row.qi, 6), row.mode === "auto" ? "自动" : "手动");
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
