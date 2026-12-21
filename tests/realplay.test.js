// Zahraje řešení nalezené solverem tak, jak by ho hrál člověk: auta dojíždějí do stání s nahodilým
// zpožděním, cestující nastupují v nahodilém pořadí podle pravidel hry (okno 6, FIFO podle pořadí vyjetí),
// garáže vypouštějí auta, kdy se jim zachce. Když solver a hra souhlasí, projde každé časování.
const path = require("path");
const { loadGame } = require("./harness");
const rng = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
async function main() {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const create = g.get("createFreshDesign"),
    inst = g.get("instantiateDesign"),
    solvable = g.get("solvable");
  const occBuf = g.get("buildOccBuf"),
    free = g.get("isPathFreeFast"),
    CAP = g.get("CAP"),
    DV = g.get("DV");
  function play(d, moves, R) {
    const vs = d.vs.map((v) => ({
      hx: v.hx,
      hy: v.hy,
      dir: v.dir,
      len: v.len,
      cap: v.cap,
      color: v.color,
      active: true,
    }));
    const gs = d.gs.map((x) => ({
      x: x.x,
      y: x.y,
      dir: x.dir,
      q: x.q.map((i) => ({ len: i.len, color: i.color })),
    }));
    const q = d.queue.map((p) => p.c),
      slots = [null, null, null, null];
    let left = 0,
      seq = 0,
      mi = 0;
    for (let it = 0; it < 200000 && left < d.total; it++) {
      const occ = occBuf(d.cols, d.rows, vs, gs),
        acts = [];
      slots.forEach((s, i) => {
        if (!s) return;
        if (s.boarded >= s.cap) return acts.push(["leave", i]);
        if (!s.arrived) return acts.push(["arrive", i]);
        const blocked = slots.some(
          (o) => o && o !== s && o.color === s.color && o.boarded < o.cap && o.seq < s.seq,
        );
        if (!blocked && q.slice(0, 6).includes(s.color)) acts.push(["board", i]);
      });
      gs.forEach((x, i) => {
        if (x.q.length && free(d.cols, d.rows, occ, x.x, x.y, x.dir)) acts.push(["spawn", i]);
      });
      const fs = slots.indexOf(null);
      if (mi < moves.length && fs >= 0) {
        const m = moves[mi],
          vi = vs.findIndex((v) => v.active && v.hx === m.hx && v.hy === m.hy && v.dir === m.dir);
        if (vi >= 0 && free(d.cols, d.rows, occ, vs[vi].hx, vs[vi].hy, vs[vi].dir))
          acts.push(["launch", vi]);
      }
      if (!acts.length) return false;
      const [k, i] = acts[Math.floor(R() * acts.length)];
      if (k === "leave") {
        slots[i] = null;
        left++;
      } else if (k === "arrive") slots[i].arrived = true;
      else if (k === "board") {
        q.splice(q.slice(0, 6).indexOf(slots[i].color), 1);
        slots[i].boarded++;
      } else if (k === "spawn") {
        const x = gs[i],
          n = x.q.shift(),
          [dx, dy] = DV[x.dir];
        vs.push({
          hx: x.x + dx * n.len,
          hy: x.y + dy * n.len,
          dir: x.dir,
          len: n.len,
          cap: CAP[n.len],
          color: n.color,
          active: true,
        });
      } else {
        vs[i].active = false;
        mi++;
        slots[fs] = { color: vs[i].color, cap: vs[i].cap, boarded: 0, seq: ++seq, arrived: false };
      }
    }
    return left >= d.total;
  }
  let bad = 0,
    n = 0,
    noMoves = 0;
  const step = +process.argv[2] || 1;
  for (let l = 1; l <= 50; l += step) {
    const d = inst(await create(l, undefined, 300 + l));
    const res = solvable(d.cols, d.rows, d.vs, d.gs, d.queue, d.total, true);
    if (!res) {
      noMoves++;
      console.log("solver nenašel řešení, level", l);
      continue;
    }
    for (let r = 0; r < 4; r++) {
      n++;
      if (!play(d, res.moves, rng(l * 1000 + r))) {
        bad++;
        console.log("NEDOHRATELNÉ při náhodném časování: level", l, "pokus", r);
      }
    }
  }
  console.log(
    bad || noMoves
      ? `SELHÁNÍ: ${bad} z ${n} her, bez řešení ${noMoves}`
      : `OK: ${n} her s náhodným časováním dohráno`,
  );
  process.exit(bad || noMoves ? 1 : 0);
}
main();
