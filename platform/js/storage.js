const CONFIG_KEY = "pcve-config-v1";
const SESSION_KEY = "pcve-session";
const NEXT_KEY = "pcve-next";
const SCRIPT_KEY = "pcve-student-pid";

export function role() {
  const value = sessionStorage.getItem(SESSION_KEY);
  return value === "student" || value === "teacher" ? value : "";
}

export function isAuthed() {
  return role() !== "";
}

export function loginAs(nextRole) {
  if (nextRole !== "student" && nextRole !== "teacher") return false;
  sessionStorage.setItem(SESSION_KEY, nextRole);
  return true;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  try {
    localStorage.removeItem("pcve-demo-submissions");
    localStorage.removeItem(CONFIG_KEY);
    localStorage.removeItem(SCRIPT_KEY);
  } catch {
    /* 无法访问本地存储时，下次打开仍会读到预设示例。 */
  }
}

function canReturn(path) {
  return path === "/hall"
    || path === "/review"
    || /^\/lab\/[a-z0-9-]+$/.test(path)
    || /^\/review\/[A-Za-z0-9-]+$/.test(path);
}

export function rememberNext(path) {
  if (canReturn(path)) sessionStorage.setItem(NEXT_KEY, path);
}

export function takeNext() {
  const next = sessionStorage.getItem(NEXT_KEY);
  sessionStorage.removeItem(NEXT_KEY);
  return canReturn(next || "") ? next : "/hall";
}

export function loadConfig(kind) {
  try {
    const all = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
    return all[kind] && typeof all[kind] === "object" ? all[kind] : null;
  } catch {
    return null;
  }
}

export function loadStudentScript() {
  try {
    const text = localStorage.getItem(SCRIPT_KEY);
    return text && text.trim() ? text : "";
  } catch {
    return "";
  }
}

export function saveStudentScript(source) {
  try {
    localStorage.setItem(SCRIPT_KEY, source);
  } catch {
    /* 隐私模式或配额不足时，本次仍可使用已编译的函数。 */
  }
}

export function clearStudentScript() {
  try {
    localStorage.removeItem(SCRIPT_KEY);
  } catch {
    /* 忽略无法访问本地存储的情况。 */
  }
}

export function saveConfig(kind, config) {
  try {
    const all = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
    all[kind] = config;
    localStorage.setItem(CONFIG_KEY, JSON.stringify(all));
  } catch {
    /* 隐私模式或配额不足时仍可完成本次实验。 */
  }
}
