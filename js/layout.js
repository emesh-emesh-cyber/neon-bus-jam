/* ---- rozložení ---- */
const nSlots = () => 5;
const slotGap = () => cs * 3.75;
const slotW = () => cs * 3.55;
const slotX = (i) => W / 2 + (i - (nSlots() - 1) / 2) * slotGap();
function lay() {
  const r = cv.parentNode.getBoundingClientRect(),
    d = devicePixelRatio || 1;
  W = r.width;
  H = r.height;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  bufH = Math.max(46, Math.min(70, H * 0.1));
  const minW = 22;
  cs = Math.max(8, Math.min(64, W / (S.cols + 2), W / minW, (H - bufH - 8) / (S.rows + 4.7)));
  su = cs;
  roadH = cs * 1.3;
  yBay = bufH + cs * 0.4;
  yB = yBay + cs * 0.6;
  slotH = cs * 1.6;
  gx = (W - S.cols * cs) / 2;
  gy = bufH + slotH + roadH + cs * 0.4;
  roadY = bufH + slotH + roadH / 2;
  rl = Math.max(cs * 0.5, Math.min(gx - cs * 0.9, slotX(0) - cs * 2.4));
}
const bw = () => Math.min(60, W / 13, bufH * 0.7),
  qw = () => bw() * 0.5,
  by = () => bufH * 0.55;
const qx0 = () => (W - (6 * bw() + bw() * 0.4 + 10 * qw())) / 2;
const bx = (i) =>
  i < 6
    ? qx0() + (i + 0.5) * bw()
    : qx0() + 6 * bw() + bw() * 0.4 + (Math.min(i, 16) - 6 + 0.5) * qw();
function vctr(v) {
  const [dx, dy] = DV[v.dir],
    m = (v.len - 1) / 2;
  return [gx + (v.hx - dx * m + 0.5) * cs, gy + (v.hy - dy * m + 0.5) * cs];
}
function occ() {
  const m = new Map();
  for (const v of S.vs)
    if (v.st == "grid")
      for (let k = 0; k < v.len; k++)
        m.set(v.hx - DV[v.dir][0] * k + "," + (v.hy - DV[v.dir][1] * k), v);
  for (const g of S.gs) m.set(g.x + "," + g.y, g);
  return m;
}
function scan(v, m) {
  let x = v.hx,
    y = v.hy,
    k = 0;
  const [dx, dy] = DV[v.dir];
  for (;;) {
    x += dx;
    y += dy;
    k++;
    if (x < 0 || y < 0 || x >= S.cols || y >= S.rows) return { free: k - 1, blk: null };
    const b = m.get(x + "," + y);
    if (b) return { free: k - 1, blk: b };
  }
}
