"""本地预览。Windows 上 python -m http.server 常把 .js 标成纯文本。学生示例保存在浏览器中。"""

import json
import math
import os
import uuid
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data", "submissions")
MAX_BODY = 1_500_000
MAX_SCRIPT = 20_000
MAX_SAMPLES = 800
TEACHER_KEY = "pcve-teacher"
KINDS = {
    "single": "单容水槽 PID 控制",
    "series": "串联多容水槽 PID 控制",
    "interacting": "相互作用双容水槽 PID 控制",
}


def finite_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def clean_sample(row):
    if not isinstance(row, dict):
        return None
    levels = row.get("levels")
    if not isinstance(levels, list) or not 1 <= len(levels) <= 10:
        return None
    if not all(finite_number(value) for value in levels):
        return None
    if not finite_number(row.get("t")) or not finite_number(row.get("sp")) or not finite_number(row.get("qi")):
        return None
    if row.get("mode") not in ("manual", "auto"):
        return None
    return {
        "t": row["t"],
        "levels": list(levels),
        "sp": row["sp"],
        "qi": row["qi"],
        "mode": row["mode"],
    }


def downsample(samples):
    if len(samples) <= MAX_SAMPLES:
        return samples
    stride = math.ceil(len(samples) / MAX_SAMPLES)
    picked = samples[::stride]
    if picked[-1]["t"] != samples[-1]["t"]:
        picked.append(samples[-1])
    return picked


def clean_config(config):
    if not isinstance(config, dict) or len(config) > 16:
        return None
    clean = {}
    for key, value in config.items():
        if not isinstance(key, str) or not key or len(key) > 12:
            return None
        if not finite_number(value):
            return None
        clean[key] = value
    return clean


def clean_submission(payload):
    if not isinstance(payload, dict):
        return None, "提交内容无效"
    kind = payload.get("kind")
    if kind not in KINDS:
        return None, "实验项目无效"
    student = payload.get("student")
    if student not in ("student", "teacher"):
        return None, "提交账号无效"
    script = payload.get("script")
    if not isinstance(script, str) or not script.strip():
        return None, "请填写 PID 脚本后再提交"
    if len(script) > MAX_SCRIPT:
        return None, "PID 脚本过长"
    raw_samples = payload.get("samples")
    if not isinstance(raw_samples, list) or not raw_samples or len(raw_samples) > 5000:
        return None, "没有可保存的控制曲线"
    samples = []
    for row in raw_samples:
        sample = clean_sample(row)
        if sample is None:
            return None, "控制曲线数据无效"
        samples.append(sample)
    config = clean_config(payload.get("config"))
    if config is None:
        return None, "实验参数无效"
    speed = payload.get("speed")
    if speed not in (1, 5, 10):
        speed = 1
    samples = downsample(samples)
    last = samples[-1]
    pv = last["levels"][-1]
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    record_id = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S") + "-" + uuid.uuid4().hex[:8]
    return {
        "id": record_id,
        "student": student,
        "experiment": KINDS[kind],
        "kind": kind,
        "submittedAt": now,
        "script": script,
        "config": config,
        "speed": speed,
        "time": last["t"],
        "pv": pv,
        "sp": last["sp"],
        "error": last["sp"] - pv,
        "qi": last["qi"],
        "mode": last["mode"],
        "samples": samples,
    }, ""


def summary_of(record):
    return {
        "id": record["id"],
        "student": record["student"],
        "experiment": record["experiment"],
        "kind": record["kind"],
        "submittedAt": record["submittedAt"],
        "time": record["time"],
        "pv": record["pv"],
        "sp": record["sp"],
        "error": record["error"],
        "qi": record["qi"],
        "mode": record["mode"],
    }


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if not path.startswith("/api/") and (path == "/" or path.endswith((".js", ".css", ".html"))):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def guess_type(self, path):
        if path.endswith(".js"):
            return "text/javascript"
        if path.endswith(".css"):
            return "text/css"
        if path.endswith(".woff2"):
            return "font/woff2"
        return super().guess_type(path)

    def _json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _teacher(self):
        return self.headers.get("X-Teacher-Key") == TEACHER_KEY

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, "无法读取提交内容"
        if length <= 0:
            return None, "提交内容为空"
        if length > MAX_BODY:
            return None, "提交内容过大"
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8")), ""
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, "提交内容不是有效的 JSON"

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/submissions":
            self._list()
            return
        prefix = "/api/submissions/"
        if path.startswith(prefix):
            self._one(path[len(prefix):])
            return
        if path.startswith("/api/"):
            self._json(404, {"ok": False, "error": "没有这个接口"})
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path != "/api/submissions":
            self._json(404, {"ok": False, "error": "没有这个接口"})
            return
        payload, error = self._read_json()
        if error:
            self._json(400, {"ok": False, "error": error})
            return
        record, error = clean_submission(payload)
        if error:
            self._json(400, {"ok": False, "error": error})
            return
        os.makedirs(DATA, exist_ok=True)
        final = os.path.join(DATA, record["id"] + ".json")
        temporary = final + ".tmp"
        with open(temporary, "w", encoding="utf-8") as handle:
            json.dump(record, handle, ensure_ascii=False)
        os.replace(temporary, final)
        self._json(200, {"ok": True, "id": record["id"]})

    def _list(self):
        if not self._teacher():
            self._json(401, {"ok": False, "error": "需要教师登录"})
            return
        items = []
        if os.path.isdir(DATA):
            for name in os.listdir(DATA):
                if not name.endswith(".json"):
                    continue
                try:
                    with open(os.path.join(DATA, name), encoding="utf-8") as handle:
                        record = json.load(handle)
                    items.append(summary_of(record))
                except (OSError, json.JSONDecodeError, KeyError, TypeError):
                    continue
        items.sort(key=lambda item: item["submittedAt"], reverse=True)
        self._json(200, {"ok": True, "items": items})

    def _one(self, record_id):
        if not self._teacher():
            self._json(401, {"ok": False, "error": "需要教师登录"})
            return
        if not record_id or any(char not in "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-" for char in record_id):
            self._json(404, {"ok": False, "error": "没有这条提交"})
            return
        path = os.path.join(DATA, record_id + ".json")
        if not os.path.isfile(path):
            self._json(404, {"ok": False, "error": "没有这条提交"})
            return
        try:
            with open(path, encoding="utf-8") as handle:
                record = json.load(handle)
        except (OSError, json.JSONDecodeError):
            self._json(404, {"ok": False, "error": "没有这条提交"})
            return
        self._json(200, {"ok": True, "item": record})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    print("http://127.0.0.1:8765", flush=True)
    server.serve_forever()
