function getLiveSimState() {
  const gridVs = [];
  for (const v of S.vs) {
    if (v.st == "grid") {
      gridVs.push({
        id: v.id,
        hx: v.hx,
        hy: v.hy,
        dir: v.dir,
        len: v.len,
        cap: v.cap,
        color: v.color,
        secret: !!v.secret,
        gid: v.gid != null ? v.gid : null,
        boarded: 0,
        active: true,
      });
    }
  }
  const gsSim = S.gs.map((g) => ({
    id: g.id,
    x: g.x,
    y: g.y,
    dir: g.dir,
    q: g.q.map((item) => ({ ...item })),
  }));
  const slotsSim = [];
  for (let i = 0; i < 5; i++) {
    if (i === 4 && !S.vipUnlocked) {
      slotsSim.push({ color: -1, cap: 1, boarded: 0 });
      continue;
    }
    const s = S.slots[i];
    if (!s || s.st == "leave") slotsSim.push(null);
    else
      slotsSim.push({
        color: s.color,
        cap: Math.max(1, s.cap - s.boarded),
        boarded: 0,
        seq: s.seq || 0,
      });
  }
  const qSim = S.queue.map((p) => p.c);
  for (const p of S.walkers) qSim.unshift(p.c);
  return { gridVs, gsSim, slotsSim, qSim, remainingTotal: Math.max(0, S.total - S.left) };
}
function solveLiveMoves() {
  if (!S || S.state == "won") return { status: "won", moves: [] };
  const st = getLiveSimState();
  const startLeft = simStepFast(S.cols, S.rows, st.gridVs, st.gsSim, st.slotsSim, st.qSim, 0);
  if (startLeft >= st.remainingTotal) return { status: "auto", moves: [] };
  const seen = new Set();
  const open = new MaxHeap();
  open.push({
    vs: st.gridVs,
    gs: st.gsSim,
    slots: st.slotsSim,
    q: st.qSim,
    left: startLeft,
    moves: [],
    score: startLeft * 100,
  });
  let explored = 0;
  const MAX_EXPLORE = 7500;
  while (open.length && explored < MAX_EXPLORE) {
    const cur = open.pop();
    if (cur.left >= st.remainingTotal) return { status: "solved", moves: cur.moves };
    let key = cur.left + "|" + cur.q.length + "|";
    for (let i = 0; i < cur.slots.length; i++) {
      const s = cur.slots[i];
      key += s ? s.color + ":" + s.boarded + "/" + s.cap + "," : "-,";
    }
    key += "|";
    const ql = cur.q.length < 16 ? cur.q.length : 16;
    for (let i = 0; i < ql; i++) key += cur.q[i];
    key += "|";
    for (let i = 0; i < cur.vs.length; i++) if (cur.vs[i].active) key += i + ",";
    if (cur.gs.length) {
      key += "|G";
      for (let i = 0; i < cur.gs.length; i++) key += cur.gs[i].q.length + ",";
    }
    key += "|P" + slotOrderKey(cur.slots);
    if (seen.has(key)) continue;
    seen.add(key);
    explored++;
    const freeSlot = cur.slots.indexOf(null);
    if (freeSlot < 0) continue;
    const occ = buildOccBuf(S.cols, S.rows, cur.vs, cur.gs);
    for (let idx = 0; idx < cur.vs.length; idx++) {
      const v = cur.vs[idx];
      if (!v.active) continue;
      if (!isPathFreeFast(S.cols, S.rows, occ, v.hx, v.hy, v.dir)) continue;
      const nvs = cur.vs.map((it, j) => (j === idx ? { ...it, active: false } : it));
      const ngs = cur.gs.length
        ? cur.gs.map((g) => ({ id: g.id, x: g.x, y: g.y, dir: g.dir, q: g.q.slice() }))
        : [];
      const nq = cur.q.slice();
      const qBefore = nq.length;
      const nslots = cur.slots.map((s) =>
        s ? { color: s.color, cap: s.cap, boarded: s.boarded, seq: s.seq } : null,
      );
      nslots[freeSlot] = { color: v.color, cap: v.cap, boarded: 0, seq: nextSeq(cur.slots) };
      const nleft = simStepFast(S.cols, S.rows, nvs, ngs, nslots, nq, cur.left);
      const boardedNow = qBefore - nq.length;
      const move = {
        id: v.id,
        hx: v.hx,
        hy: v.hy,
        dir: v.dir,
        color: v.color,
        cap: v.cap,
        boardedNow,
      };
      const nextMoves = cur.moves.concat(move);
      if (nleft >= st.remainingTotal) return { status: "solved", moves: nextMoves };
      let freeCount = 0;
      for (let i = 0; i < nslots.length; i++) if (!nslots[i]) freeCount++;
      if (nextMoves.length < S.total + 5) {
        open.push({
          vs: nvs,
          gs: ngs,
          slots: nslots,
          q: nq,
          left: nleft,
          moves: nextMoves,
          score: nleft * 100 + boardedNow * 12 + freeCount * 18 - nextMoves.length * 3,
        });
      }
    }
  }
  return { status: "none", moves: [] };
}
function markHinted() {
  if (!S || S.hintUsed) return;
  S.hintUsed = true;
  const d = save.designs[S.l];
  if (d) {
    d.hinted = true;
    persist();
  }
}
function refreshHints(showToast = false) {
  if (!S || !S.hintMode || S.state == "won") {
    return;
  }
  markHinted();
  const res = solveLiveMoves();
  S.hintStatus = res.status;
  if (res.status === "solved") {
    S.hintMoves = res.moves;
    if (showToast)
      S.floats.push({
        x: W / 2,
        y: gy - cs * 0.3,
        vy: -22,
        l: 2.2,
        max: 2.2,
        c: "#3dff8f",
        t: `Ověřené řešení (${res.moves.length} tahů)`,
      });
  } else if (res.status === "auto") {
    S.hintMoves = [];
    if (showToast)
      S.floats.push({
        x: W / 2,
        y: gy - cs * 0.3,
        vy: -22,
        l: 2.0,
        max: 2.0,
        c: "#3dff8f",
        t: "Hotovo! Vyčkej na nástup cestujících",
      });
  } else {
    S.hintMoves = [];
    if (showToast)
      S.floats.push({
        x: W / 2,
        y: gy - cs * 0.3,
        vy: -22,
        l: 2.8,
        max: 2.8,
        c: "#ff6b6b",
        t: "Z tohoto stavu nevede cesta k výhře – zkus Restart nebo Nové rozložení",
      });
  }
}
function isHintUnlocked() {
  if (!S) return false;
  return (save.attempts[S.l] || 0) >= 10;
}
function startVisualHint(fromStuck = false) {
  if (!S || S.state == "won") return;
  if (!isHintUnlocked()) {
    const att = save.attempts[S.l] || 0;
    const rem = Math.max(1, 10 - att);
    S.floats.push({
      x: W / 2,
      y: gy - cs * 0.3,
      vy: -22,
      l: 2.4,
      max: 2.4,
      c: "#ffd23b",
      t: `Nápověda se odemkne po 10. pokusu (zbývá ${rem})`,
    });
    hud();
    return;
  }
  if (fromStuck) {
    S.hintMode = true;
    load(S.l, { countAttempt: false });
    refreshHints(true);
    hud();
    return;
  }
  S.hintMode = !S.hintMode;
  if (S.hintMode) {
    refreshHints(true);
  } else {
    S.hintMoves = [];
    S.hintStatus = "";
  }
  hud();
}
function skipStuckLevel() {
  if (!S || S.l >= MAXL) return;
  save.max = Math.max(save.max, Math.min(MAXL, S.l + 1));
  delete save.designs[S.l];
  delete save.attempts[S.l];
  S.hintMode = false;
  S.hintMoves = [];
  S.hintStatus = "";
  persist();
  load(S.l + 1, { countAttempt: false });
}
function generateNewLayoutForCurrentLevel() {
  if (S && S.daily) return;
  if (
    S &&
    S.state == "play" &&
    S.left > 0 &&
    !confirm("Nové rozložení? Rozehraný postup v tomto levelu se ztratí.")
  )
    return;
  if (!S) return;
  load(S.l, { forceNewDesign: true, countAttempt: true });
}
function showWalkthrough() {
  if (!S) return;
  ov("");
  startVisualHint(true);
}
function openLevelSelect() {
  if (!S) return;
  S.evictMode = false;
  hud();
  let items = "";
  for (let l = 1; l <= MAXL; l++) {
    const unlocked = l <= save.max;
    const best = save.best[l];
    const att = save.attempts[l] || 0;
    const hasSaved = !!save.designs[l];
    const meta = best
      ? `${save.stars[l] ? "★".repeat(save.stars[l]) : "✔"} ${best} b.`
      : hasSaved
        ? `rozehráno (${att}×)`
        : "nové";
    items += `<button ${unlocked ? 'onclick="selectLevelFromList(' + l + ')"' : "disabled"} style="padding:7px 6px;font-size:13px;line-height:1.25;${l === S.l ? "background:#1c3190;border-color:#ffd23b" : ""}"><b>${l}</b><br><small style="opacity:.8">${unlocked ? meta : "🔒"}</small></button>`;
  }
  ov(
    `<div class="shop" style="max-width:540px"><h3>Seznam úrovní (výběr sestaví nové rozložení)</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px;max-height:58vh;overflow:auto;padding-right:2px">${items}</div><button class="shop-close" onclick="ov('')">Zavřít</button></div>`,
  );
}
function selectLevelFromList(l) {
  if (l < 1 || l > save.max) return;
  load(l, { forceNewDesign: true, countAttempt: true });
}
