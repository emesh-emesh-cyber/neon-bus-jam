function canStillWinFromCurrentState() {
  if (!S) return true;
  if (S.left >= S.total) return true;
  if (S.slots.some((s, i) => !s && (i < 4 || S.vipUnlocked))) return true;
  if (
    S.walkers.length ||
    S.vs.some(
      (v) => v.st == "moving" || v.bump || v.st == "full" || v.st == "leave" || v.st == "returning",
    )
  )
    return true;
  const front = S.queue.slice(0, 6);
  if (
    S.slots.some(
      (v) => v && v.st == "slot" && v.boarded + v.res < v.cap && front.some((p) => p.c === v.color),
    )
  )
    return true;
  if (S.shuf > 0 && S.shufUsed < S.shufCap) {
    const need = Array(6).fill(0);
    for (const v of S.vs) {
      if (v.st == "leave") continue;
      if (v.st == "slot" || v.st == "full") {
        need[v.color] += Math.max(0, v.cap - v.boarded - v.res);
      } else {
        need[v.color] += v.cap;
      }
    }
    for (const g of S.gs) for (const item of g.q) need[item.color] += CAP[item.len];
    const have = Array(6).fill(0);
    for (const p of S.queue) have[p.c]++;
    for (const p of S.walkers) have[p.c]++;
    for (let c = 0; c < 6; c++) if (have[c] < need[c]) return false;
    return true;
  }
  const st = getLiveSimState();
  const simLeft = simStepFast(S.cols, S.rows, st.gridVs, st.gsSim, st.slotsSim, st.qSim, 0);
  if (simLeft >= st.remainingTotal) return true;
  const seen = new Set(),
    stack = [{ vs: st.gridVs, gs: st.gsSim, slots: st.slotsSim, q: st.qSim, left: simLeft }];
  let steps = 0;
  const MAX_CAN_STEPS = 3500;
  while (stack.length && steps < MAX_CAN_STEPS) {
    const cur = stack.pop();
    if (cur.left >= st.remainingTotal) return true;
    let key = cur.left + "|";
    for (let i = 0; i < cur.slots.length; i++) {
      const s = cur.slots[i];
      key += s ? s.color + ":" + s.boarded + "/" + s.cap + "," : "-,";
    }
    key += "|" + cur.q.length + ":";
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
    steps++;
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
      const nslots = cur.slots.map((s) =>
        s ? { color: s.color, cap: s.cap, boarded: s.boarded, seq: s.seq } : null,
      );
      nslots[freeSlot] = { color: v.color, cap: v.cap, boarded: 0, seq: nextSeq(cur.slots) };
      const nleft = simStepFast(S.cols, S.rows, nvs, ngs, nslots, nq, cur.left);
      if (nleft >= st.remainingTotal) return true;
      stack.push({ vs: nvs, gs: ngs, slots: nslots, q: nq, left: nleft });
    }
  }
  return steps >= MAX_CAN_STEPS;
}
function showStuckOverlay(reason) {
  S.state = "stuck";
  S.lastStuckReason = reason;
  const att = save.attempts[S.l] || 0;
  const guideBtn =
    (att >= 10 ? '<button onclick="showWalkthrough()">💡 Ukázat puntíky</button>' : "") +
    '<button onclick="generateNewLayoutForCurrentLevel()">Nové rozložení</button>' +
    (S.l < MAXL ? '<button onclick="skipStuckLevel()">Přeskočit level ▶</button>' : "");
  const attInfo = `<div style="font-size:14px;color:#9bb0e8">Pokus v tomto rozložení: <b>${att}</b>${att < 10 ? " · návod postupu se odemkne po 10. pokusu" : ""}</div>`;
  ov(
    `<div>${reason}</div>${attInfo}<div>${S.shuf > 0 && S.shufUsed < S.shufCap ? '<button onclick="shuf()">Promíchat frontu (' + S.shuf + ")</button>" : ""}${save.evictTok > 0 ? "<button onclick=\"ov('');toggleEvict()\">Vyklidit stání (" + save.evictTok + ")</button>" : ""}${!S.vipUnlocked && save.vipCard > 0 ? "<button onclick=\"ov('');unlockVip()\">Odemknout VIP (" + save.vipCard + ")</button>" : ""}${guideBtn}<button onclick="openShop()">Obchod</button><button onclick="load(S.l, { daily: S.daily })">Restart</button></div>`,
  );
}
function checkWinPossibleAfterBonus(bonusName) {
  if (!S || S.state == "won") return;
  if (
    S.walkers.length ||
    S.vs.some((v) => v.st == "moving" || v.st == "leave" || v.st == "returning")
  )
    return;
  if (!canStillWinFromCurrentState())
    showStuckOverlay(`Ani po použití bonusu (${bonusName}) už nelze z aktuální pozice vyhrát`);
}
function stuck() {
  if (
    S.evictMode ||
    S.walkers.length ||
    S.vs.some(
      (v) => v.st == "moving" || v.bump || v.st == "full" || v.st == "leave" || v.st == "returning",
    )
  )
    return 0;
  if (S.slots.some((s, i) => !s && (i < 4 || S.vipUnlocked))) return 0;
  const b = S.queue.slice(0, 6);
  return !S.slots.some((v) => v && v.boarded + v.res < v.cap && b.some((p) => p.c == v.color));
}
function assist() {
  return 0;
}
function showWinOverlay() {
  const isBest = !S.hintUsed && save.best[S.l] === S.score;
  ov(
    `<div>✔ Úroveň ${S.l} splněna!</div><div style="font-size:16px">Skóre kola: <b style="color:#3dff8f">${S.score}</b>${S.hintUsed ? " (s nápovědou – body se nezapočítávají)" : isBest ? " (nový rekord!)" : ""} · Celkem na účtu: <b style="color:#ffd23b">${save.pts}</b></div>${resultHtml()}<div>${S.daily ? '<button onclick="load(Math.min(save.max,MAXL),{countAttempt:false})">Zpět do kampaně</button>' : S.l < MAXL ? '<button onclick="nextL()">Další úroveň ▶</button>' : "Dohráli jste všech 50 úrovní!"}<button onclick="openShop()">🛒 Obchod</button><button onclick="load(S.l,{forceNewDesign:true,seed:S.seed,countAttempt:true,daily:S.daily})">Znovu tento seed</button></div>`,
  );
}
function win() {
  if (S.state != "play") return;
  S.state = "won";
  const lvlBonus = (8 * Math.min(S.l, MAXL) + S.shuf * 2) * (S.boss ? 2 : 1);
  addScore(lvlBonus, W / 2, H * 0.35, "#ffd23b", "+" + lvlBonus + " BONUS");
  const isBest = !save.best[S.l] || S.score > save.best[S.l];
  if (isBest && !S.hintUsed) save.best[S.l] = S.score;
  if (S.daily) {
    if (!S.hintUsed && save.dailyDone !== dailyKey()) {
      save.pts += S.score;
      save.dailyDone = dailyKey();
    }
  } else if (!S.hintUsed) save.pts += S.score;
  const stars = starsFor(S.bumps, S.play, S.total, !!S.hintUsed);
  S.result = { stars, time: S.play, bumps: S.bumps, rec: null, newTime: false };
  if (!S.hintUsed) {
    const u = updateRecord(S.l, S.seed, { stars, time: S.play, bumps: S.bumps });
    S.result.rec = u.rec;
    S.result.newTime = u.newTime;
  }
  if (!S.daily) save.max = Math.max(save.max, Math.min(MAXL, S.l + 1));
  delete save.designs[S.l];
  delete save.attempts[S.l];
  S.hintMode = false;
  S.hintMoves = [];
  S.hintStatus = "";
  persist();
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "triangle", 0.5, i * 0.13));
  for (let i = 0; i < 60; i++) spark(Math.random() * W, H * 0.3, COL[i % 6], 1);
  hud();
  if (S.l >= MAXL && !S.daily) startEnding();
  else showWinOverlay();
}
function nextL() {
  load(Math.min(MAXL, S.l + 1));
}
function shuf() {
  if (S.shuf <= 0 || S.shufUsed >= S.shufCap || S.state == "won") return;
  S.shuf--;
  S.shufUsed++;
  const q = S.queue;
  for (let i = q.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [q[i], q[j]] = [q[j], q[i]];
  }
  S.state = "play";
  S.evictMode = false;
  ov("");
  hud();
  tone(400, 0.1, "triangle");
  checkWinPossibleAfterBonus("Promíchání fronty");
}
