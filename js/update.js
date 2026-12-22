/* ---- update ---- */
function upd(dt) {
  S.t += dt;
  if (S.fireworks > 0) {
    S.fireworks -= dt;
    if (Math.random() < dt * 5)
      spark(
        W * (0.1 + Math.random() * 0.8),
        H * (0.1 + Math.random() * 0.4),
        COL[Math.floor(Math.random() * 6)],
        34,
      );
  }
  if (S.state == "play" && $("ov").style.display !== "flex") {
    S.play += dt;
    const sec = Math.floor(S.play);
    if (sec !== S.lastSec) {
      S.lastSec = sec;
      hud();
    }
  }
  if (S.comboT > 0) {
    S.comboT -= dt;
    if (S.comboT <= 0) {
      S.combo = 0;
      hud();
    }
  }
  if (S.sshake > 0) S.sshake = Math.max(0, S.sshake - dt * 2.4);
  for (const v of S.vs) {
    if (v.st == "moving") {
      drive(v, dt);
      if (v.pd >= v.tot) {
        v.st = "slot";
        v.x = slotX(v.si);
        v.y = yB;
        v.ang = Math.PI / 2;
        v.turn = 0;
        v.u = su;
        tone(300, 0.1, "triangle");
      }
    }
    if (v.bump) {
      const b = v.bump;
      b.t += dt / 0.8;
      if (b.t >= 0.5 && !b.hit) {
        b.hit = 1;
        if (b.blk && b.blk.cap) b.blk.shake = 0.35;
        const c = vctr(v),
          [dx, dy] = DV[v.dir];
        spark(
          c[0] + dx * (b.dist + (v.len * cs) / 2),
          c[1] + dy * (b.dist + (v.len * cs) / 2),
          "#ffd23b",
          10,
        );
        tone(110, 0.18, "sawtooth", 0.6);
        S.sshake = 0.35;
        addScore(-3, c[0], c[1] - cs * 0.4, "#ff3b5c", "-3");
        S.bumps++;
      }
      if (b.t >= 1) v.bump = null;
    }
    if (v.shake > 0) v.shake -= dt;
    if (v.em < 1) v.em = Math.min(1, v.em + dt * 0.8);
    if (v.st == "slot" || v.st == "full") {
      const w = S.walkers.some((p) => p.v === v) ? 1 : 0;
      v.door += (w - v.door) * Math.min(1, dt * 8);
      if (v.st == "full" && v.door < 0.05 && !w) {
        startLeave(v);
        S.left++;
        const dp = v.len === 2 ? 3 : v.len === 3 ? 7 : 20;
        addScore(dp, v.x, v.y - su * 0.6, "#3dff8f", "+" + dp);
        tone(500, 0.12, "triangle");
        tone(700, 0.12, "triangle", 0.4, 0.09);
        hud();
      }
    }
    if (v.st == "leave") {
      drive(v, dt);
      if (v.pd > 2.6 * cs && S.slots[v.si] === v) S.slots[v.si] = null;
    }
    if (v.st == "returning") {
      drive(v, dt);
      if (v.pd >= v.tot) {
        const [tx, ty] = vctr(v);
        v.st = "grid";
        v.backing = false;
        v.x = tx;
        v.y = ty;
        v.ang = ANG[v.dir];
        v.turn = 0;
        v.u = cs;
        if (S.slots[v.si] === v) S.slots[v.si] = null;
        v.si = null;
        reveal();
        hud();
        checkWinPossibleAfterBonus("Vyklidit stání");
      }
    }
  }
  S.vs = S.vs.filter((v) => !(v.st == "leave" && v.pd >= v.tot));
  updEng();
  S.dt += dt;
  if (S.dt > 0.12) {
    S.dt = 0;
    // Pravidlo shodné se solverem: cestující nastupují do auta, které vyjelo dřív (i když ještě jede).
    const waitsFor = (o, v) =>
      o &&
      o !== v &&
      (o.st == "slot" || o.st == "moving") &&
      o.color === v.color &&
      o.boarded + (o.res || 0) < o.cap &&
      (o.seq || 0) < (v.seq || 0);
    for (const v of S.slots) {
      if (!v || v.st != "slot" || v.boarded + v.res >= v.cap) continue;
      if (S.slots.some((o) => waitsFor(o, v))) continue;
      const i = S.queue
        .slice(0, 6)
        .findIndex(
          (p, idx) => p.c == v.color && p.x != null && Math.abs(p.x - bx(idx)) < bw() * 0.25,
        );
      if (i < 0) continue;
      const p = S.queue.splice(i, 1)[0];
      p.v = v;
      p.tx = slotX(v.si);
      p.ty = yB - su * 0.39 - su * 0.28;
      p.wp = [[p.tx, bufH + 6]];
      v.res++;
      S.walkers.push(p);
    }
  }
  const sp = Math.max(260, cs * 5) * dt;
  for (const p of S.walkers) {
    if (p.delay > 0) {
      p.delay -= dt;
      continue;
    }
    const w = p.wp.length ? p.wp[0] : [p.tx, p.ty],
      dx = w[0] - p.x,
      dy = w[1] - p.y,
      d = Math.hypot(dx, dy);
    if (d <= sp) {
      if (p.wp.length) {
        p.wp.shift();
        continue;
      }
      p.done = 1;
      if (p.returningToQueue) {
        S.queue.push({ c: p.c, x: p.x, y: p.y });
        spark(p.x, p.y, COL[p.c], 4);
      } else if (p.v) {
        p.v.boarded++;
        p.v.res--;
        S.combo = S.comboT > 0 ? Math.min(5, S.combo + 1) : 1;
        S.comboT = 1.5;
        addScore(
          S.combo,
          p.tx,
          p.ty - 10,
          S.combo > 1 ? "#ffd23b" : "#3dff8f",
          S.combo > 1 ? `+${S.combo} ×${S.combo}` : "+1",
        );
        spark(p.tx, p.ty, COL[p.c], 5);
        tone(600 + p.v.boarded * 20, 0.06, "square", 0.3);
        if (p.v.boarded >= p.v.cap) p.v.st = "full";
      }
    } else {
      p.x += (dx / d) * sp;
      p.y += (dy / d) * sp;
    }
  }
  S.walkers = S.walkers.filter((p) => !p.done);
  S.queue.forEach((p, i) => {
    const tx = bx(i),
      ty = by();
    if (p.x == null) {
      p.x = bx(16) + qw();
      p.y = ty;
    }
    p.x += (tx - p.x) * Math.min(1, dt * 10);
    p.y += (ty - p.y) * Math.min(1, dt * 10);
  });
  for (const p of S.parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.l -= dt;
  }
  S.parts = S.parts.filter((p) => p.l > 0);
  for (const f of S.floats) {
    f.y += f.vy * dt;
    f.l -= dt;
  }
  S.floats = S.floats.filter((f) => f.l > 0);
  S.ck += dt;
  if (S.ck > 0.25 && S.state == "play") {
    S.ck = 0;
    spawnG();
    reveal();
    if (S.hintMode && (!S.hintMoves || !S.hintMoves.length)) refreshHints(false);
    if (S.left >= S.total) win();
    else if (stuck() && !assist()) {
      showStuckOverlay("Zablokováno – žádné stání nemůže nikoho nabrat");
    }
  }
}
