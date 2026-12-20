// Čas, hvězdy, rekordy pro jednotlivé seedy a symboly pro barvoslepé.
const SYM = ["●", "▲", "■", "◆", "★", "✚"];
const parTime = (total) => 25 + total * 4; // limit pro 3 hvězdy, v sekundách
function starsFor(bumps, time, total, hinted) {
  if (hinted) return 1;
  if (bumps === 0 && time <= parTime(total)) return 3;
  if (bumps <= 2) return 2;
  return 1;
}
const recKey = (l, seed) => l + ":" + (seed == null ? "x" : seed);
function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);
function updateRecord(l, seed, res) {
  const k = recKey(l, seed),
    old = save.records[k] || null;
  const rec = {
    stars: Math.max(old ? old.stars : 0, res.stars),
    time: old ? Math.min(old.time, res.time) : res.time,
    bumps: old ? Math.min(old.bumps, res.bumps) : res.bumps,
    plays: (old ? old.plays : 0) + 1,
  };
  delete save.records[k];
  save.records[k] = rec; // nejnovější na konec
  const keys = Object.keys(save.records);
  if (keys.length > 500) for (const x of keys.slice(0, keys.length - 500)) delete save.records[x];
  save.stars[l] = Math.max(save.stars[l] || 0, res.stars);
  return { rec, newTime: !old || res.time < old.time, newStars: !old || res.stars > old.stars };
}
function resultHtml() {
  const r = S.result;
  if (!r) return "";
  let h = `<div style="font-size:16px">⏱ <b>${fmtTime(r.time)}</b> · nárazy: <b>${r.bumps}</b> · <b style="color:#ffd23b;font-size:22px">${starStr(r.stars)}</b></div>`;
  if (S.hintUsed)
    h += `<div style="font-size:13px;color:#9bb0e8">S nápovědou jsou nejvýš 1 hvězda a rekordy se neukládají.</div>`;
  else if (r.rec)
    h += `<div style="font-size:13px;color:#9bb0e8">Rekord seedu ${S.seed != null ? S.seed : "–"}: ${fmtTime(r.rec.time)} · ${starStr(r.rec.stars)}${r.newTime ? ' <b style="color:#3dff8f">(nový nejlepší čas!)</b>' : ""}</div>`;
  else
    h += `<div style="font-size:13px;color:#9bb0e8">Limit pro 3 hvězdy: bez nárazů do ${fmtTime(parTime(S.total))}.</div>`;
  return h;
}
function seedRecordHtml() {
  const r = S.seed != null ? save.records[recKey(S.l, S.seed)] : null;
  return r
    ? `<div style="font-size:13px">Rekord tohoto seedu: <b>${fmtTime(r.time)}</b> · ${starStr(r.stars)} · hráno ${r.plays}×</div>`
    : `<div style="font-size:13px;color:#9bb0e8">Tento seed jsi ještě nedohrál.</div>`;
}
