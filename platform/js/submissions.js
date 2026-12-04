const MAX_SAMPLES = 800;

function copySample(row) {
  return {
    t: row.t,
    levels: row.levels.slice(),
    sp: row.sp,
    qi: row.qi,
    mode: row.mode,
  };
}

export function downsampleHistory(history, maxPoints = MAX_SAMPLES) {
  const rows = Array.isArray(history) ? history : [];
  if (rows.length <= maxPoints) return rows.map(copySample);
  const stride = Math.ceil(rows.length / maxPoints);
  const picked = [];
  for (let index = 0; index < rows.length; index += stride) picked.push(copySample(rows[index]));
  const last = copySample(rows[rows.length - 1]);
  const prev = picked[picked.length - 1];
  if (!prev || prev.t !== last.t) picked.push(last);
  return picked;
}

export function buildSubmission({ student, experiment, kind, script, snapshot }) {
  return {
    student,
    experiment,
    kind,
    script,
    config: snapshot.config,
    mode: snapshot.mode,
    speed: snapshot.speed,
    time: snapshot.time,
    pv: snapshot.pv,
    sp: snapshot.sp,
    error: snapshot.error,
    qi: snapshot.qi,
    samples: downsampleHistory(snapshot.history),
  };
}
