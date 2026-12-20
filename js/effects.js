/* ---- audio ---- */
let AC,
  mg,
  nv = 0,
  mute = false,
  engO,
  engG,
  engF;
function initEng() {
  if (!AC || engO) return;
  try {
    engO = AC.createOscillator();
    engF = AC.createBiquadFilter();
    engG = AC.createGain();
    engO.type = "sawtooth";
    engF.frequency.value = 48;
    engF.type = "lowpass";
    engF.frequency.value = 180;
    engG.gain.value = 0;
    engO.connect(engF);
    engF.connect(engG);
    engG.connect(mg);
    engO.start();
  } catch (e) {}
}
function updEng() {
  if (!AC || !engG) return;
  const now = AC.currentTime;
  if (mute || !S || S.state != "play") {
    engG.gain.setTargetAtTime(0, now, 0.08);
    return;
  }
  let ms = 0,
    n = 0;
  for (const v of S.vs)
    if (v.st == "moving" || v.st == "leave" || v.st == "returning") {
      ms = Math.max(ms, (v.spd || 0) / (cs * 12));
      n++;
    }
  const g = n ? Math.min(0.22, 0.07 + ms * 0.12) : 0,
    f = 48 + ms * 70;
  engO.frequency.setTargetAtTime(f, now, 0.08);
  engG.gain.setTargetAtTime(g, now, 0.08);
}
function au() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const p = AC.createDynamicsCompressor();
      mg = AC.createGain();
      mg.gain.value = 0.18;
      mg.connect(p);
      p.connect(AC.destination);
    } catch (e) {}
  }
  if (AC && AC.state == "suspended") AC.resume();
  initEng();
}
function tone(f, d = 0.12, ty = "square", v = 0.5, at = 0) {
  if (mute || !AC || nv >= 10) return;
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = ty;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(mg);
  o.start(t);
  o.stop(t + d + 0.02);
  nv++;
  o.onended = () => {
    nv--;
    g.disconnect();
  };
}
/* ---- skóre a plovoucí texty ---- */
function addScore(pts, x, y, col = "#3dff8f", txt) {
  if (!S) return;
  S.score = Math.max(0, S.score + pts);
  if (pts !== 0) {
    const label = txt || (pts > 0 ? "+" + pts : "" + pts);
    S.floats.push({
      x: x != null ? x : W / 2,
      y: y != null ? y : bufH + slotH,
      vy: -42,
      l: 1.1,
      max: 1.1,
      c: col,
      t: label,
    });
  }
  hud();
}
