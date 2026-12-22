// Závěr hry se zobrazí po dohrání levelu 50 (ne dříve a ne po denní výzvě) a odemkne minihru.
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
async function scenario(level, opts, finish) {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const run = (c) => vm.runInContext(c, g.ctx);
  run('var __ov = ""; ov = function (h) { __ov = h; }');
  await run(`load(${level}, ${JSON.stringify(opts)})`);
  run("S.left = S.total; win();");
  return {
    html: run("__ov"),
    finished: run("save.finished"),
    unlocked: run("miniUnlocked()"),
    fw: run("S.fireworks > 0"),
  };
}
(async () => {
  const a = await scenario(49, { forceNewDesign: true, seed: 3, countAttempt: false });
  check(
    !a.finished && !a.unlocked && /splněna/.test(a.html),
    "level 49: žádný závěr, minihra zůstává zamčená",
  );
  const d = await scenario(51, { daily: true, countAttempt: false });
  check(!d.finished && /splněna|Denní|splněn/.test(d.html), "denní výzva: žádný závěr");
  const f = await scenario(50, { forceNewDesign: true, seed: 5, countAttempt: false });
  check(
    f.finished && f.unlocked && /GRATULUJEME/.test(f.html) && f.fw,
    "level 50: závěr, ohňostroj a odemčená minihra",
  );
  check(
    /Hvězdy celkem/.test(f.html) && /Bus Breakout/.test(f.html),
    "závěr obsahuje shrnutí a tlačítko minihry",
  );
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: závěr hry funguje");
  process.exit(bad ? 1 : 0);
})();
