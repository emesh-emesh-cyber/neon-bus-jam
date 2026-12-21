function findGridSpot(v) {
  const m = occ();
  const free = (x, y) => x >= 0 && y >= 0 && x < S.cols && y < S.rows && !m.has(x + "," + y);
  const clearPath = (hx, hy, d) => {
    const [ddx, ddy] = DV[d];
    let x = hx + ddx,
      y = hy + ddy;
    while (x >= 0 && y >= 0 && x < S.cols && y < S.rows) {
      if (!free(x, y)) return false;
      x += ddx;
      y += ddy;
    }
    return true;
  };
  const dirs = [v.dir, ..."UDLR".split("").filter((d) => d !== v.dir)];
  for (const pass of [true, false]) {
    for (const d of dirs) {
      const [ddx, ddy] = DV[d];
      for (let hy = 0; hy < S.rows; hy++) {
        for (let hx = 0; hx < S.cols; hx++) {
          let ok = true;
          for (let k = 0; k < v.len; k++) {
            if (!free(hx - ddx * k, hy - ddy * k)) {
              ok = false;
              break;
            }
          }
          if (!ok) continue;
          if (!pass || clearPath(hx, hy, d)) return { hx, hy, dir: d };
        }
      }
    }
  }
  return null;
}
function evictBus(v) {
  if (!v || v.st != "slot" || save.evictTok <= 0) return;
  const spot = findGridSpot(v);
  if (!spot) {
    S.evictMode = false;
    tone(150, 0.14, "sawtooth", 0.4);
    spark(v.x, v.y, "#ff3b5c", 10);
    S.floats.push({
      x: v.x,
      y: v.y - su * 0.5,
      vy: -36,
      l: 1.0,
      max: 1.0,
      c: "#ff3b5c",
      t: "Není místo na mřížce",
    });
    hud();
    return;
  }
  save.evictTok--;
  S.evictMode = false;
  S.state = "play";
  persist();
  const exitCount = v.boarded;
  for (let i = 0; i < exitCount; i++) {
    const idxInQ = S.queue.length;
    S.walkers.push({
      c: v.color,
      x: v.x + (Math.random() - 0.5) * cs * 0.6,
      y: v.y - su * 0.35,
      tx: bx(Math.min(15, idxInQ + i)),
      ty: by(),
      wp: [
        [v.x, bufH + 8],
        [bx(Math.min(15, idxInQ + i)), bufH + 8],
      ],
      returningToQueue: true,
      delay: i * 0.12,
    });
  }
  for (const p of S.walkers) {
    if (p.v === v && !p.returningToQueue) {
      p.v = null;
      p.returningToQueue = true;
      p.wp = [[v.x, bufH + 8]];
      p.tx = bx(Math.min(15, S.queue.length));
      p.ty = by();
    }
  }
  v.boarded = 0;
  v.res = 0;
  v.door = 0;
  v.hx = spot.hx;
  v.hy = spot.hy;
  v.dir = spot.dir;
  const [tx, ty] = vctr(v);
  const [dx, dy] = DV[spot.dir];
  const approachX = tx - dx * cs * 1.2,
    approachY = ty - dy * cs * 1.2;
  const bX = slotX(v.si),
    lR = W - rl,
    bY = gy + S.rows * cs + cs * 0.9;
  const path = [
    [bX, yB],
    [bX - cs, yB],
    [rl, roadY],
  ];
  if (spot.dir == "L") path.push([rl, approachY], [approachX, approachY], [tx, ty]);
  else if (spot.dir == "R")
    path.push([rl, bY], [lR, bY], [lR, approachY], [approachX, approachY], [tx, ty]);
  else if (spot.dir == "U") path.push([approachX, roadY], [approachX, approachY], [tx, ty]);
  else path.push([rl, bY], [approachX, bY], [approachX, approachY], [tx, ty]);
  v.pts = fin(path, cs * 0.75);
  v.tot = Math.max(1, plen(v.pts));
  v.pd = 0;
  v.spd = 0;
  v.mg = false;
  v.J = [bX - cs, yB];
  v.jd = cs;
  v.th = 0;
  v.st = "returning";
  v.u = cs;
  v.backing = true;
  spark(v.x, v.y, "#3ff", 14);
  tone(660, 0.12, "triangle", 0.4);
  tone(480, 0.14, "triangle", 0.4, 0.08);
  reveal();
  hud();
}
function reveal() {
  const m = occ();
  for (const v of S.vs)
    if (v.st == "grid" && v.secret && !scan(v, m).blk) {
      v.secret = false;
      const c = vctr(v);
      spark(c[0], c[1], COL[v.color] || "#fff", 10);
      addScore(4, c[0], c[1] - cs * 0.5, "#c35bff", "+4 ?");
    }
}
function spawnG() {
  const m = occ();
  for (const g of S.gs) {
    if (!g.q.length) continue;
    const [dx, dy] = DV[g.dir];
    const nxt = g.q[0];
    const len = nxt.len;
    let x = g.x + dx,
      y = g.y + dy,
      ok = 1;
    while (x >= 0 && y >= 0 && x < S.cols && y < S.rows) {
      if (m.has(x + "," + y)) {
        ok = 0;
        break;
      }
      x += dx;
      y += dy;
    }
    if (!ok) continue;
    const hx = g.x + dx * len,
      hy = g.y + dy * len;
    if (hx < 0 || hy < 0 || hx >= S.cols || hy >= S.rows) continue;
    let fits = true;
    for (let k = 0; k < len; k++) {
      const tx = hx - dx * k,
        ty = hy - dy * k;
      if (tx < 0 || ty < 0 || tx >= S.cols || ty >= S.rows) {
        fits = false;
        break;
      }
      if (tx === g.x && ty === g.y) continue;
      if (m.has(tx + "," + ty)) {
        fits = false;
        break;
      }
    }
    if (!fits) continue;
    const q = g.q.shift();
    const nw = mk(hx, hy, g.dir, q.len, q.color, false, g.id);
    nw.em = 0;
    nw.gx = g.x;
    nw.gy = g.y;
    S.vs.push(nw);
    tone(180, 0.15, "sawtooth", 0.3);
    if (!g.q.length && !g.cleared) {
      g.cleared = true;
      addScore(6, gx + (g.x + 0.5) * cs, gy + (g.y + 0.5) * cs, "#ff9f3b", "+6 GARÁŽ");
    }
    hud();
    return;
  }
}
function smooth(P, r) {
  const o = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1],
      b = P[i],
      c = P[i + 1],
      la = Math.hypot(b[0] - a[0], b[1] - a[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      k = Math.min(r, la / 2, lc / 2),
      p1 = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k],
      p2 = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k];
    for (let t = 0; t <= 8; t++) {
      const s = t / 8,
        m = 1 - s;
      o.push([
        m * m * p1[0] + 2 * m * s * b[0] + s * s * p2[0],
        m * m * p1[1] + 2 * m * s * b[1] + s * s * p2[1],
      ]);
    }
  }
  o.push(P[P.length - 1]);
  return o;
}
function fin(P, r) {
  const Q = [P[0]];
  for (const p of P.slice(1)) {
    const q = Q[Q.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1) Q.push(p);
  }
  const T = smooth(Q, r),
    O = [T[0]];
  for (const p of T.slice(1)) {
    const q = O[O.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05) O.push(p);
  }
  return O;
}
function route2(v, x, y, si) {
  const d = v.dir,
    lR = W - rl,
    bY = gy + S.rows * cs + cs * 0.9,
    bX = slotX(si),
    A = bX - cs * 2.3,
    P = [[x, y]];
  let c0;
  if (d == "U") {
    P.push([x, roadY]);
    c0 = x;
  } else if (d == "L") {
    P.push([rl, y], [rl, roadY]);
    c0 = rl;
  } else if (d == "R") {
    P.push([lR, y], [lR, bY], [rl, bY], [rl, roadY]);
    c0 = rl;
  } else {
    P.push([x, bY], [rl, bY], [rl, roadY]);
    c0 = rl;
  }
  const jd = Math.hypot(P[1][0] - x, P[1][1] - y);
  if (d == "U" && c0 > A - cs * 0.6) P.push([lR, roadY], [lR, bY], [rl, bY], [rl, roadY]);
  P.push([A, roadY], [bX - cs * 1.1, yB], [bX, yB]);
  return { pts: fin(P, cs * 0.8), jd, J: P[1] };
}
function startLeave(v) {
  v.door = 0;
  const bX = slotX(v.si);
  v.pts = fin(
    [
      [bX, yB],
      [bX + cs, yB],
      [bX + cs * 2.4, roadY],
      [W + (v.len + 1) * cs, roadY],
    ],
    cs,
  );
  v.tot = plen(v.pts);
  v.pd = 0;
  v.spd = 0;
  v.mg = false;
  v.J = [bX + cs * 2.4, roadY];
  v.jd = cs + Math.hypot(cs * 1.4, roadY - yB);
  v.th = v.jd - cs * 1.7;
  v.st = "leave";
}
function body(b) {
  const s = Math.sin(b.ang),
    c = -Math.cos(b.ang),
    o = b.len * cs * 0.28;
  return [
    [b.x, b.y],
    [b.x + s * o, b.y + c * o],
    [b.x - s * o, b.y - c * o],
  ];
}
function blocked(v) {
  const half = (v.len * cs) / 2;
  for (const o of S.vs) {
    if (o === v || (o.st != "moving" && o.st != "leave" && o.st != "returning")) continue;
    if (v.mg && !o.mg) continue;
    const bs = body(o);
    let hit = 0;
    for (let k = 1; k <= 3 && !hit; k++) {
      const p = along(v.pts, Math.min(v.tot, v.pd + half + k * cs * 0.45));
      for (const q of bs)
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) < cs * 0.8) {
          hit = 1;
          break;
        }
    }
    if (!hit) continue;
    if (v.mg) {
      if (Math.cos(v.ang - o.ang) > 0 || v.id > o.id) return 1;
    } else if (o.mg || o.id < v.id) return 1;
  }
  return 0;
}
function busy(v) {
  for (const o of S.vs) {
    if (o === v || !o.mg || (o.st != "moving" && o.st != "leave" && o.st != "returning")) continue;
    if (Math.hypot(o.x - v.J[0], o.y - v.J[1]) < cs * 2.4 + (o.len * cs) / 2) return 1;
  }
  return 0;
}
function drive(v, dt) {
  let stop = 0;
  if (!v.mg && v.pd >= v.th) {
    if (busy(v)) stop = 1;
    else v.mg = true;
  }
  if (!stop && blocked(v)) stop = 1;
  v.spd += ((stop ? 0 : cs * 12) - v.spd) * Math.min(1, dt * (stop ? 14 : 6));
  v.pd = Math.min(v.tot, v.pd + v.spd * dt);
  const p = along(v.pts, v.pd);
  v.x = p[0];
  v.y = p[1];
  const isBack = v.st == "returning" && v.backing && v.pd > v.tot - cs * 2.2;
  const targetAng = isBack ? ANG[v.dir] : p[2];
  const da = norm(targetAng - v.ang);
  v.ang += da * Math.min(1, dt * 14);
  v.turn = Math.abs(da) > 0.04 ? (da > 0 ? 1 : -1) : 0;
  v.u = cs;
}
function along(pts, d) {
  let a = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i],
      [x2, y2] = pts[i + 1],
      l = Math.hypot(x2 - x1, y2 - y1);
    if (d <= a + l || i == pts.length - 2) {
      const t = Math.max(0, Math.min(1, (d - a) / l));
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, Math.atan2(x2 - x1, -(y2 - y1))];
    }
    a += l;
  }
  return [pts[0][0], pts[0][1], 0];
}
function plen(p) {
  let t = 0;
  for (let i = 1; i < p.length; i++) t += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return t;
}
function launch(v, _) {
  const [x, y] = vctr(v);
  v.x = x;
  v.y = y;
  let best = null;
  S.slots.forEach((s, i) => {
    if (s || (i === 4 && !S.vipUnlocked)) return;
    const r = route2(v, x, y, i),
      l = plen(r.pts);
    if (!best || l < best.l) best = { i, l, r };
  });
  if (!best) return;
  const si = best.i;
  v.st = "moving";
  v.si = si;
  S.slots[si] = v;
  v.seq = ++S.seqCounter;
  v.pts = best.r.pts;
  v.J = best.r.J;
  v.jd = best.r.jd;
  v.tot = Math.max(1, best.l);
  v.pd = 0;
  v.spd = 0;
  v.mg = false;
  v.th = v.jd - (v.len * cs) / 2 - cs * 0.45;
  v.u = cs;
  v.turn = 0;
  tone(220, 0.12, "triangle");
  reveal();
  if (S.hintMode) {
    refreshHints(false);
  }
}
function spark(x, y, c, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      s = 40 + Math.random() * 140;
    S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0.6, c });
  }
}
