// Bus Breakout: stavba arény z map hry a fyzika. Počítačem řízená pálka musí aréna vyčistit.
const path = require("path");
const { loadGame } = require("./harness");
let bad = 0;
const check = (ok, m) => {
  if (!ok) {
    bad++;
    console.log("SELHÁNÍ:", m);
  } else console.log("ok:", m);
};
(async () => {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const create = g.get("createFreshDesign"),
    build = g.get("mgBuild"),
    mk = g.get("mgNew"),
    step = g.get("mgStep"),
    launch = g.get("mgLaunch");
  const levels = (process.argv[2] || "1,5,12,25,40,50").split(",").map(Number);
  for (const l of levels) {
    const snap = await create(l, undefined, 7000 + l);
    const arena = build(snap);
    check(
      arena.bricks.length === snap.vs.length + snap.gs.length,
      `level ${l}: ${arena.bricks.length} cihel odpovídá autům a garážím`,
    );
    const M = mk(arena, l);
    let t = 0,
      frames = 0,
      ok = true;
    while (M.state !== "won" && M.state !== "over" && t < 1500) {
      if (M.state === "ready") launch(M);
      const off = ((((frames / 45) | 0) % 5) - 2) * 0.35;
      M.paddle.target = M.ball.vy > 0 ? M.ball.x + off : M.ww / 2;
      step(M, 1 / 60, null);
      M.ev.length = 0;
      t += 1 / 60;
      frames++;
      const b = M.ball;
      if (![b.x, b.y, b.vx, b.vy].every(Number.isFinite) || b.x < 0 || b.x > M.ww) {
        ok = false;
        break;
      }
    }
    check(ok, `level ${l}: míček zůstává v aréně a má platné souřadnice`);
    check(
      M.state === "won" && M.remaining === 0,
      `level ${l}: aréna vyčištěna za ${Math.round(M.time)} s hry, skóre ${M.score}, životů ${M.lives}`,
    );
  }
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: Bus Breakout funguje");
  process.exit(bad ? 1 : 0);
})();
