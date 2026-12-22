// Napojení minihry do hry: menu, spuštění arény, vykreslení po snímcích, ovládání a návrat do hry.
const path = require("path"),
  vm = require("vm");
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
  const run = (c) => vm.runInContext(c, g.ctx);
  run('var __ov = ""; ov = function (h) { __ov = h; }');
  run("openMinigameMenu()");
  check(
    /Minihra/.test(run("__ov")) && /odemkne/.test(run("__ov")),
    "před dohráním je minihra zamčená",
  );
  run("save.finished = true; hud(); openMinigameMenu()");
  check(
    /startBreakout\(1\)/.test(run("__ov")) && /startBreakout\(50\)/.test(run("__ov")),
    "po dohrání menu nabízí všech 50 arén",
  );
  await run("startBreakout(7)");
  check(run("!!MG && MG.l === 7 && MG.bricks.length > 5"), "aréna 7 se postavila z mapy levelu");
  let err = "";
  try {
    run("mgPointer({clientX: 200, clientY: 300}); MGK.left = true");
    for (let i = 0; i < 300; i++) run("mgFrame(1/60); mgDraw()");
    run("MGK.left = false; mgKey({type:'keydown', key:' ', preventDefault(){}})");
    for (let i = 0; i < 300; i++) run("mgFrame(1/60); mgDraw()");
  } catch (e) {
    err = e.message;
  }
  check(!err, "snímky, vykreslení a ovládání běží bez chyby " + err);
  check(
    run("MG.state === 'play' || MG.state === 'ready'") && run("Number.isFinite(MG.ball.x)"),
    "hra běží, míček má platné souřadnice",
  );
  run(
    "MG.remaining = 1; for (const b of MG.bricks) b.hp = 0; MG.bricks[0].hp = 1; MG.state = 'play'; mgHit(MG, MG.bricks[0]); mgFrame(1/60)",
  );
  check(
    run("MG.state === 'won'") && /vyčištěna/.test(run("__ov")) && !!run("save.mini[7]"),
    "vyčištění arény uloží rekord a ukáže výsledek",
  );
  run("exitBreakout()");
  check(run("MG === null"), "návrat do hry vypne minihru");
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: minihra je správně napojená");
  process.exit(bad ? 1 : 0);
})();
