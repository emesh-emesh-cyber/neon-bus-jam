// Obtížnost rozložení: počet vozidel, garáže, tajná a největší auta, počet barev.
function difficulty(c) {
  const sec = c.vs.filter((v) => v.secret).length,
    big = c.vs.filter((v) => v.len === 4).length,
    nc = new Set(c.queue.map((q) => q.c)).size;
  return c.total + 3 * c.gs.length + 2 * sec + 3 * big + 2 * nc;
}
// Cílová obtížnost roste s číslem levelu; boss má navíc.
const targetD = (l) => 13 + 2.6 * (l - 1) + (isBossLevel(l) ? 15 : 0);
// Vytvoří kandidáty a seřadí je podle blízkosti k cílové obtížnosti levelu.
function candidatePool(l, seed, n = 120) {
  const t = targetD(l),
    pool = [];
  for (let k = 0; k < n; k++) {
    const c = buildCandidate(l, seed + k * 104729);
    pool.push({ c, k, d: Math.abs(difficulty(c) - t) });
  }
  pool.sort((a, b) => a.d - b.d || a.k - b.k);
  return pool.map((p) => p.c);
}
function buildCandidate(l, seed) {
  const R = rng(seed),
    rn = (n) => Math.floor(R() * n),
    D = "UDLR";
  const boss = isBossLevel(l),
    bb = boss ? 2 : 0;
  const cols = Math.min(14 + bb, 6 + (((l - 1) / 4) | 0)),
    rows = Math.min(12 + bb, 6 + (((l - 1) / 5) | 0)),
    nc = l < 2 ? 3 : l < 4 ? 4 : l < 8 ? 5 : 6;
  const T = Math.floor(Math.min(100, 6 + Math.floor(l * 1.9)) * (boss ? 1.25 : 1)),
    G = l < 7 ? 0 : Math.min(6 + bb, 1 + (((l - 7) / 8) | 0) + bb);
  const hard = new Set(),
    zone = new Set(),
    pth = new Set();
  let vs = [];
  const gs = [];
  const K = (x, y) => x + "," + y,
    In = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const pa = (x, y, d) => {
    const a = [];
    let [dx, dy] = DV[d];
    x += dx;
    y += dy;
    while (In(x, y)) {
      a.push([x, y]);
      x += dx;
      y += dy;
    }
    return a;
  };
  function put(hx, hy, d, len) {
    if (!In(hx, hy)) return 0;
    const [dx, dy] = DV[d],
      c = [];
    for (let k = 0; k < len; k++) {
      const x = hx - dx * k,
        y = hy - dy * k;
      if (!In(x, y) || hard.has(K(x, y))) return 0;
      c.push([x, y]);
    }
    const p = pa(hx, hy, d);
    if (p.some(([x, y]) => hard.has(K(x, y)) || zone.has(K(x, y)))) return 0;
    c.forEach(([x, y]) => hard.add(K(x, y)));
    p.forEach(([x, y]) => pth.add(K(x, y)));
    vs.push({ hx, hy, dir: d, len });
    return 1;
  }
  let gv = 0;
  for (let i = 0, t = 0; i < G && t < 300; t++) {
    const d = D[rn(4)],
      [dx, dy] = DV[d],
      x = rn(cols),
      y = rn(rows),
      k = K(x, y);
    if (!In(x + dx * 3, y + dy * 3) || hard.has(k) || pth.has(k) || zone.has(k)) continue;
    const ln = pa(x, y, d);
    if (ln.some(([a, b]) => hard.has(K(a, b)) || pth.has(K(a, b)) || zone.has(K(a, b)))) continue;
    hard.add(k);
    ln.forEach(([a, b]) => zone.add(K(a, b)));
    const n = 2 + rn(4),
      q = [];
    for (let j = 0; j < n; j++) q.push({ len: R() < 0.7 ? 2 : 3, color: rn(nc) });
    gv += n;
    gs.push({ id: gs.length, x, y, dir: d, q, cleared: false });
    i++;
  }
  for (const g of gs) {
    const [dx, dy] = DV[g.dir],
      bx = g.x + dx,
      by = g.y + dy;
    let ok = 0;
    for (const d of (dx ? "UD" : "LR").split("").sort(() => R() - 0.5))
      for (let j = 0; j < 2 && !ok; j++)
        ok = put(bx + DV[d][0] * j, by + DV[d][1] * j, d, 2 + rn(2));
  }
  const tg = Math.max(4, T - gv);
  for (let t = 0; t < 900 && vs.length < tg; t++) {
    const r = R(),
      len = l >= 4 && r < Math.min(0.12, 0.03 + l * 0.003) ? 4 : r < 0.25 ? 3 : 2;
    put(rn(cols), rn(rows), D[rn(4)], len);
  }
  function balancedColors(count, kColors) {
    const pool = [];
    for (let i = 0; i < count; i++) pool.push(i % kColors);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = rn(i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }
  const gItems = [];
  gs.forEach((g) => g.q.forEach((item) => gItems.push(item)));
  const gPool = balancedColors(gItems.length, nc);
  gItems.forEach((item, idx) => {
    item.color = gPool[idx];
  });
  const vPool = balancedColors(vs.length, nc);
  const sp = l >= 5 ? Math.min(0.4, 0.1 + l * 0.01) : 0;
  vs = vs.map((v, i) => mk(v.hx, v.hy, v.dir, v.len, vPool[i], R() < sp));
  const cnt = Array(nc).fill(0);
  vs.forEach((v) => (cnt[v.color] += v.cap));
  gs.forEach((g) => g.q.forEach((q) => (cnt[q.color] += CAP[q.len])));
  const queue = [];
  cnt.forEach((n, c) => {
    for (let i = 0; i < n; i++) queue.push({ c });
  });
  for (let i = queue.length - 1; i > 0; i--) {
    const j = rn(i + 1);
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return { cols, rows, vs, gs, queue, total: vs.length + gv };
}
// Fronta se skládá po blocích stejné barvy: běžně 3 až 4 za sebou, vzácně 2, 5 nebo 6.
function blockLen(R, nc) {
  const r = R();
  // Méně barev: o něco delší bloky, ať to nevypadá jako ping-pong. Víc barev: kratší, častější změna.
  if (nc <= 4) return r < 0.04 ? 1 : r < 0.3 ? 2 : r < 0.72 ? 3 : r < 0.95 ? 4 : 5;
  return r < 0.06 ? 1 : r < 0.42 ? 2 : r < 0.85 ? 3 : 4;
}
// Barva dalšího bloku: nikdy stejná jako předchozí blok a většinou ani jedna z posledních dvou,
// aby se dvě barvy nestřídaly donekonečna. Váha barvy odpovídá tomu, kolik cestujících zbývá.
function pickBlockColor(cols, weightOf, hist, R) {
  let cand = cols.filter((c) => c !== hist[0]);
  if (!cand.length) cand = cols;
  const w = (c) => weightOf(c) * (c === hist[1] ? 0.15 : 1);
  let tot = 0;
  for (const c of cand) tot += w(c);
  let r = R() * tot;
  for (const c of cand) {
    r -= w(c);
    if (r < 0) return c;
  }
  return cand[cand.length - 1];
}
function limitRuns(q, R) {
  const rem = {};
  for (const it of q) rem[it.c] = (rem[it.c] || 0) + 1;
  const nc = Object.keys(rem).length,
    out = [],
    hist = [];
  while (out.length < q.length) {
    const cols = Object.keys(rem)
      .map(Number)
      .filter((c) => rem[c] > 0);
    let all = 0;
    for (const c of cols) all += rem[c];
    // Barva, které zbývá víc než zbytku fronty dohromady, se zařadí hned (jinak by zůstala na konci).
    const urgent = cols.find((c) => rem[c] > (all - rem[c]) * 1.2 + 1 && c !== hist[0]);
    const color = urgent !== undefined ? urgent : pickBlockColor(cols, (c) => rem[c], hist, R);
    let len = Math.min(blockLen(R, nc), rem[color]);
    if (rem[color] - len === 1) len++; // osamělý zbytek patří do bloku, ne na vlastní místo
    for (let k = 0; k < len; k++) out.push({ c: color });
    rem[color] -= len;
    hist.unshift(color);
    if (hist.length > 2) hist.pop();
  }
  q.length = 0;
  for (const it of out) q.push(it);
  return q;
}
function snapshotDesign(d) {
  return {
    v: 2,
    cols: d.cols,
    rows: d.rows,
    total: d.total,
    vs: d.vs.map((v) => ({
      hx: v.hx,
      hy: v.hy,
      dir: v.dir,
      len: v.len,
      cap: v.cap,
      color: v.color,
      secret: !!v.secret,
      gid: v.gid != null ? v.gid : null,
    })),
    gs: d.gs.map((g) => ({
      id: g.id,
      x: g.x,
      y: g.y,
      dir: g.dir,
      q: g.q.map((item) => ({ len: item.len, color: item.color })),
      cleared: false,
    })),
    queue: d.queue.map((p) => ({ c: p.c })),
  };
}
function instantiateDesign(snap) {
  const vs = snap.vs.map((v) =>
    mk(v.hx, v.hy, v.dir, v.len, v.color, !!v.secret, v.gid != null ? v.gid : null),
  );
  const gs = snap.gs.map((g, idx) => ({
    id: g.id != null ? g.id : idx,
    x: g.x,
    y: g.y,
    dir: g.dir,
    q: g.q.map((item) => ({ len: item.len, color: item.color })),
    cleared: false,
  }));
  const queue = snap.queue.map((p) => ({ c: p.c }));
  return { cols: snap.cols, rows: snap.rows, vs, gs, queue, total: snap.total, seed: snap.seed };
}
const nextTick = () => new Promise((r) => setTimeout(r, 0));
let loadGenToken = 0;
function showLoader(msg) {
  const el = $("loader");
  if (!el) return;
  const sub = $("loader-sub");
  if (sub && msg) sub.textContent = msg;
  el.classList.add("show");
}
function hideLoader() {
  const el = $("loader");
  if (el) el.classList.remove("show");
}
function buildQueueFromOrder(cand, order, seed, noise) {
  const R = rng(seed),
    rem = order.map((v) => v.cap),
    act = [],
    queue = [],
    hist = [];
  let next = 0;
  // Aktivní jsou nejvýš 4 auta (tolik je stání), takže pořadí odjezdů vždy vede k řešení.
  const nc = new Set(order.map((v) => v.color)).size,
    ACT = Math.min(4, nc);
  const fill = () => {
    while (act.length < ACT && next < order.length) act.push(next++);
  };
  fill();
  while (act.length) {
    const pool = act.filter((i) => rem[i] > 0);
    const cols = [...new Set(pool.map((i) => order[i].color))];
    // Zbývá jediná barva a ta právě skončila blokem: přidáme další auto, ať se může střídat.
    if (cols.length === 1 && cols[0] === hist[0] && next < order.length && act.length < 4) {
      act.push(next++);
      continue;
    }
    const weightOf = (c) => pool.reduce((t, i) => t + (order[i].color === c ? rem[i] : 0), 0);
    const color = pickBlockColor(cols, weightOf, hist, R);
    let len = blockLen(R, nc);
    while (len > 0) {
      const i = act.find((j) => rem[j] > 0 && order[j].color === color);
      if (i === undefined) break;
      queue.push({ c: color });
      rem[i]--;
      len--;
      if (rem[i] <= 0) {
        act.splice(act.indexOf(i), 1);
        fill();
      }
    }
    hist.unshift(color);
    if (hist.length > 2) hist.pop();
  }
  return queue;
}
function findExitOrder(cand) {
  const vs = cand.vs.map((v, i) => ({
    idx: i,
    hx: v.hx,
    hy: v.hy,
    dir: v.dir,
    len: v.len,
    cap: v.cap,
    color: v.color,
    active: true,
  }));
  const gs = cand.gs.map((g) => ({
    x: g.x,
    y: g.y,
    dir: g.dir,
    q: g.q.map((it) => ({ len: it.len, color: it.color })),
  }));
  const order = [];
  const total = vs.length + gs.reduce((a, g) => a + g.q.length, 0);
  let guard = 0,
    recent = [];
  while (order.length < total && guard++ < total * 4 + 20) {
    const occ = buildOccBuf(cand.cols, cand.rows, vs, gs);
    for (const g of gs) {
      if (!g.q.length) continue;
      if (isPathFreeFast(cand.cols, cand.rows, occ, g.x, g.y, g.dir)) {
        const nxt = g.q[0];
        const dx = DV[g.dir][0],
          dy = DV[g.dir][1];
        const hx = g.x + dx * nxt.len,
          hy = g.y + dy * nxt.len;
        let fits = hx >= 0 && hy >= 0 && hx < cand.cols && hy < cand.rows;
        if (fits) {
          for (let k = 0; k < nxt.len; k++) {
            const tx = hx - dx * k,
              ty = hy - dy * k;
            if (tx < 0 || ty < 0 || tx >= cand.cols || ty >= cand.rows) {
              fits = false;
              break;
            }
            if (tx === g.x && ty === g.y) continue;
            if (occ[ty * cand.cols + tx]) {
              fits = false;
              break;
            }
          }
        }
        if (fits) {
          g.q.shift();
          vs.push({
            idx: -1,
            hx,
            hy,
            dir: g.dir,
            len: nxt.len,
            cap: CAP[nxt.len],
            color: nxt.color,
            active: true,
          });
          let x = hx,
            y = hy;
          for (let k = 0; k < nxt.len; k++) {
            occ[y * cand.cols + x] = 1;
            x -= dx;
            y -= dy;
          }
        }
      }
    }
    const free = [];
    for (let i = 0; i < vs.length; i++) {
      const v = vs[i];
      if (v.active && isPathFreeFast(cand.cols, cand.rows, occ, v.hx, v.hy, v.dir)) free.push(v);
    }
    if (!free.length) return null;
    // Největší auta jedou první, barvy se střídají. Na konci fronty tak zůstávají malá auta.
    // Přednost má barva, která nebyla mezi posledními třemi odjezdy (pestrost fronty), potom větší auto.
    const score = (f) => (recent.includes(f.color) ? 0 : 1000) + f.cap;
    let pick = free[0];
    for (const f of free) if (score(f) > score(pick)) pick = f;
    recent.push(pick.color);
    if (recent.length > 3) recent.shift();
    pick.active = false;
    order.push(pick);
  }
  return order.length === total ? order : null;
}
function buildReverseSolvedLevel(l, seed) {
  const check = (snap) => {
    const d = instantiateDesign(snap);
    return solvable(d.cols, d.rows, d.vs, d.gs, d.queue, d.total);
  };
  const pool = candidatePool(l, seed);
  for (const noise of [0.35, 0.15]) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const cand = pool[attempt];
      const order = findExitOrder(cand);
      if (!order) continue;
      cand.queue = buildQueueFromOrder(cand, order, seed + attempt * 104729, noise);
      const snap = snapshotDesign(cand);
      if (check(snap)) return snap;
    }
  }
  for (let attempt = 0; attempt < 200; attempt++) {
    const cand = pool[attempt % pool.length];
    const order = findExitOrder(cand);
    if (!order) continue;
    cand.queue = buildQueueFromOrder(cand, order, seed, 0);
    return snapshotDesign(cand);
  }
  const cand = buildCandidate(1, seed);
  cand.queue = buildQueueFromOrder(cand, findExitOrder(cand) || cand.vs, seed, 0);
  return snapshotDesign(cand);
}
async function buildGuaranteedLevel(l, seed, onProgress) {
  if (onProgress) onProgress("Skládám level od konce (100% řešitelný)…");
  await nextTick();
  return buildReverseSolvedLevel(l, seed);
}
function withSeed(snap, seed) {
  snap.seed = seed;
  return snap;
}
async function createFreshDesign(l, onProgress, seed) {
  if (seed == null) seed = Math.floor(Math.random() * 1e6);
  const baseSeed = l * 7919 + 13 + seed;
  const pool = candidatePool(l, baseSeed);
  for (let attempt = 0; attempt < (l < 15 ? 12 : 3); attempt++) {
    if (attempt % 3 === 0) {
      if (onProgress) onProgress(`Ověřuji řešitelnost (${attempt + 1}/12)…`);
      await nextTick();
    }
    const cand = pool[attempt];
    limitRuns(cand.queue, rng(baseSeed + attempt * 31 + 7));
    if (solvable(cand.cols, cand.rows, cand.vs, cand.gs, cand.queue, cand.total))
      return withSeed(snapshotDesign(cand), seed);
  }
  return withSeed(await buildGuaranteedLevel(l, baseSeed + 424243, onProgress), seed);
}
async function getLevelDesign(l, forceNew = false, onProgress, seed) {
  const now = Date.now();
  const expired = !save.lastSessionAt || now - save.lastSessionAt >= DAY_MS;
  const existing = save.designs[l];
  if (!forceNew && existing && existing.v === 2 && !expired) {
    return instantiateDesign(existing);
  }
  const fresh = await generateDesign(l, onProgress, seed);
  save.designs[l] = fresh;
  if (forceNew || expired) save.attempts[l] = 0;
  persist();
  return instantiateDesign(fresh);
}

// Generování ve Web Workeru; když Worker nejde spustit (např. při otevření ze souboru), běží v hlavním vlákně.
let designWorker = null,
  workerBroken = false,
  workerReq = 0;
const pendingGen = new Map();
function getDesignWorker() {
  if (designWorker) return designWorker;
  const w = new Worker("js/worker.js");
  w.onmessage = (ev) => {
    const m = ev.data,
      p = pendingGen.get(m.id);
    if (!p) return;
    if (m.progress) {
      if (p.onProgress) p.onProgress(m.progress);
      return;
    }
    pendingGen.delete(m.id);
    if (m.error) p.fail();
    else p.ok(m.snap);
  };
  w.onerror = () => {
    workerBroken = true;
    designWorker = null;
    const all = [...pendingGen.values()];
    pendingGen.clear();
    all.forEach((p) => p.fail());
  };
  return (designWorker = w);
}
function generateDesign(l, onProgress, seed) {
  if (seed == null) seed = Math.floor(Math.random() * 1e6);
  if (workerBroken || typeof Worker === "undefined") return createFreshDesign(l, onProgress, seed);
  return new Promise((resolve) => {
    const id = ++workerReq;
    const fail = () => resolve(createFreshDesign(l, onProgress, seed));
    try {
      const w = getDesignWorker();
      pendingGen.set(id, { ok: resolve, fail, onProgress });
      w.postMessage({ id, l, seed });
    } catch (e) {
      workerBroken = true;
      pendingGen.delete(id);
      fail();
    }
  });
}
