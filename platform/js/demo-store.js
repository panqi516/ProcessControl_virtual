import { PRESET_SUBMISSIONS } from "./demo-data.js";

const DEMO_KEY = "pcve-demo-submissions";
const VERSION_KEY = "pcve-demo-version";
const VERSION = "1";

function copyRecord(item) {
  return {
    ...item,
    config: { ...item.config },
    samples: item.samples.map((row) => ({ ...row, levels: row.levels.slice() })),
  };
}

function presets() {
  return PRESET_SUBMISSIONS.map(copyRecord);
}

function readWorking() {
  try {
    const text = localStorage.getItem(DEMO_KEY);
    if (!text) return null;
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function current() {
  return readWorking() || presets();
}

export function listSubmissions() {
  return current()
    .map((item) => ({
      id: item.id,
      name: item.name || "",
      student: item.student,
      experiment: item.experiment,
      submittedAt: item.submittedAt,
      time: item.time,
      error: item.error,
    }))
    .sort((left, right) => String(right.submittedAt).localeCompare(String(left.submittedAt)));
}

export function getSubmission(id) {
  return current().find((item) => item.id === id) || null;
}

export function addSubmission(record) {
  const rows = current();
  const stamp = new Date();
  const full = {
    ...record,
    id: `live-${stamp.getTime().toString(36)}`,
    name: record.student === "teacher" ? "演示教师" : "本次演示",
    submittedAt: stamp.toISOString(),
  };
  rows.unshift(full);
  localStorage.setItem(DEMO_KEY, JSON.stringify(rows));
  return full;
}

export function ensureDemoBaseline() {
  try {
    if (localStorage.getItem(VERSION_KEY) === VERSION) return;
    localStorage.removeItem(DEMO_KEY);
    localStorage.removeItem("pcve-config-v1");
    localStorage.removeItem("pcve-student-pid");
    localStorage.setItem(VERSION_KEY, VERSION);
  } catch {
    /* 隐私模式无法写入时，仍使用内存中的预设示例。 */
  }
}
