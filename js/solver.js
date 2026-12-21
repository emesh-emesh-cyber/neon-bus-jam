/* ---- rychlé datové struktury pro solver ---- */
class MaxHeap {
  constructor() {
    this.a = [];
  }
  get length() {
    return this.a.length;
  }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].score >= a[i].score) break;
      const t = a[p];
      a[p] = a[i];
      a[i] = t;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (!a.length) return null;
    const top = a[0],
      last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0,
        n = a.length;
      while (true) {
        let l = (i << 1) + 1,
          r = l + 1,
          m = i;
        if (l < n && a[l].score > a[m].score) m = l;
        if (r < n && a[r].score > a[m].score) m = r;
        if (m === i) break;
        const t = a[i];
        a[i] = a[m];
        a[m] = t;
        i = m;
      }
    }
    return top;
  }
}
function buildOccBuf(cols, rows, gridVs, gs) {
  const occ = new Uint8Array(cols * rows);
  for (let i = 0; i < gridVs.length; i++) {
    const v = gridVs[i];
    if (!v.active) continue;
    const dx = DV[v.dir][0],
      dy = DV[v.dir][1];
    let x = v.hx,
      y = v.hy;
    for (let k = 0; k < v.len; k++) {
      occ[y * cols + x] = 1;
      x -= dx;
      y -= dy;
    }
  }
  for (let i = 0; i < gs.length; i++) occ[gs[i].y * cols + gs[i].x] = 1;
  return occ;
}
function isPathFreeFast(cols, rows, occ, sx, sy, dir) {
  const dx = DV[dir][0],
    dy = DV[dir][1];
  let x = sx + dx,
    y = sy + dy;
  while (x >= 0 && y >= 0 && x < cols && y < rows) {
    if (occ[y * cols + x]) return false;
    x += dx;
    y += dy;
  }
  return true;
}
/* ---- kontrola řešitelnosti a generátor úrovní ---- */
function mk(hx, hy, dir, len, color, secret, gid = null) {
  return {
    id: idc++,
    hx,
    hy,
    dir,
    len,
    cap: CAP[len],
    color,
    secret,
    gid,
    boarded: 0,
    res: 0,
    door: 0,
    st: "grid",
    ang: ANG[dir],
    bump: null,
    shake: 0,
    em: 1,
    turn: 0,
  };
}
function nextSeq(slots) {
  let m = 0;
  for (const s of slots) if (s && (s.seq || 0) > m) m = s.seq;
  return m + 1;
}
// Pořadí aut stejné barvy ve stáních ovlivňuje, kdo nastupuje první, proto patří do klíče stavu.
function slotOrderKey(slots) {
  let k = "";
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (!s) continue;
    let r = 0;
    for (let j = 0; j < slots.length; j++) {
      const o = slots[j];
      if (o && j !== i && o.color === s.color && (o.seq || 0) < (s.seq || 0)) r++;
    }
    k += r;
  }
  return k;
}
function simStepFast(cols, rows, gridVs, gs, slots, q, left) {
  let changed = true,
    occ = null;
  const ord = [];
  for (let i = 0; i < slots.length; i++) {
    const s0 = slots[i];
    if (s0 && s0.color >= 0) ord.push(i);
  }
  // Cestující nastupují nejdřív do auta, které vyjelo dřív (FIFO): výsledek nezávisí na časování.
  ord.sort((a, b) => (slots[a].seq || 0) - (slots[b].seq || 0) || a - b);
  while (changed) {
    changed = false;
    // Strictně podle priority: po každém nastoupení se začíná znovu od nejstaršího auta, protože
    // nastoupení odkryje dalšího cestujícího ve frontě a ten patří nejstaršímu vhodnému autu (jako ve hře).
    for (let k = 0; k < ord.length; k++) {
      const i = ord[k],
        s = slots[i];
      if (!s) continue;
      if (s.boarded >= s.cap) {
        slots[i] = null;
        left++;
        changed = true;
        continue;
      }
      const lim = q.length < 6 ? q.length : 6;
      let found = -1;
      for (let j = 0; j < lim; j++) {
        if (q[j] === s.color) {
          found = j;
          break;
        }
      }
      if (found >= 0) {
        q.splice(found, 1);
        s.boarded++;
        changed = true;
        k = -1;
      }
    }
    if (gs.length) {
      if (!occ) occ = buildOccBuf(cols, rows, gridVs, gs);
      for (let i = 0; i < gs.length; i++) {
        const g = gs[i];
        if (!g.q.length) continue;
        if (isPathFreeFast(cols, rows, occ, g.x, g.y, g.dir)) {
          const nxt = g.q.shift();
          const dx = DV[g.dir][0],
            dy = DV[g.dir][1];
          const hx = g.x + dx * nxt.len,
            hy = g.y + dy * nxt.len;
          gridVs.push({
            id: -1,
            hx,
            hy,
            dir: g.dir,
            len: nxt.len,
            cap: CAP[nxt.len],
            color: nxt.color,
            boarded: 0,
            active: true,
          });
          let x = hx,
            y = hy;
          for (let k = 0; k < nxt.len; k++) {
            occ[y * cols + x] = 1;
            x -= dx;
            y -= dy;
          }
          changed = true;
          break;
        }
      }
    }
  }
  return left;
}
function solvable(cols, rows, vsInit, gsInit, queueInit, total, withMoves) {
  const startVs = vsInit.map((v) => ({
    hx: v.hx,
    hy: v.hy,
    dir: v.dir,
    len: v.len,
    cap: v.cap,
    color: v.color,
    active: true,
  }));
  const startGs = gsInit.map((g) => ({
    x: g.x,
    y: g.y,
    dir: g.dir,
    q: g.q.map((it) => ({ len: it.len, color: it.color })),
  }));
  const startQ = queueInit.map((p) => p.c);
  const startSlots = [null, null, null, null];
  const startLeft = simStepFast(cols, rows, startVs, startGs, startSlots, startQ, 0);
  if (startLeft >= total) return withMoves ? { moves: [] } : true;
  const seen = new Set();
  const open = new MaxHeap();
  open.push({
    vs: startVs,
    gs: startGs,
    slots: startSlots,
    q: startQ,
    left: startLeft,
    depth: 0,
    moves: withMoves ? [] : null,
    score: startLeft * 80,
  });
  let steps = 0;
  const MAX_STEPS = 6000;
  while (open.length && steps < MAX_STEPS) {
    const cur = open.pop();
    if (cur.left >= total) return withMoves ? { moves: cur.moves } : true;
    let key = cur.left + "|";
    for (let i = 0; i < 4; i++) {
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
    const occ = buildOccBuf(cols, rows, cur.vs, cur.gs);
    for (let idx = 0; idx < cur.vs.length; idx++) {
      const v = cur.vs[idx];
      if (!v.active) continue;
      if (!isPathFreeFast(cols, rows, occ, v.hx, v.hy, v.dir)) continue;
      const nvs = cur.vs.map((it, j) => (j === idx ? { ...it, active: false } : it));
      const ngs = cur.gs.length
        ? cur.gs.map((g) => ({ x: g.x, y: g.y, dir: g.dir, q: g.q.slice() }))
        : [];
      const nq = cur.q.slice();
      const qBefore = nq.length;
      const nslots = cur.slots.map((s) =>
        s ? { color: s.color, cap: s.cap, boarded: s.boarded, seq: s.seq } : null,
      );
      nslots[freeSlot] = { color: v.color, cap: v.cap, boarded: 0, seq: nextSeq(cur.slots) };
      const nleft = simStepFast(cols, rows, nvs, ngs, nslots, nq, cur.left);
      if (nleft >= total)
        return withMoves ? { moves: cur.moves.concat({ hx: v.hx, hy: v.hy, dir: v.dir }) } : true;
      const boardedNow = qBefore - nq.length;
      let freeCount = 0;
      for (let i = 0; i < 4; i++) if (!nslots[i]) freeCount++;
      if (cur.depth < total + 2) {
        open.push({
          vs: nvs,
          gs: ngs,
          slots: nslots,
          q: nq,
          left: nleft,
          depth: cur.depth + 1,
          moves: withMoves ? cur.moves.concat({ hx: v.hx, hy: v.hy, dir: v.dir }) : null,
          score: nleft * 90 + boardedNow * 14 + freeCount * 16 - (cur.depth + 1) * 2,
        });
      }
    }
  }
  return false;
}
