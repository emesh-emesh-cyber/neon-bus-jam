// Pro každý level 1-50 vygeneruje rozložení a ověří: řešitelné, rozumné série stejné barvy.
// Selže (exit 1), pokud některý level není řešitelný, nebo má víc než 5 % rozložení dlouhou sérii (>= 15)
// mimo konec fronty. Vzácně se to stát může, když jsou všechna aktivní auta stejné barvy.
const { loadGame } = require("./harness");
const REPEAT = +process.argv[2] || 1;
(async () => {
  const g = await loadGame(require("path").resolve(__dirname, "..", "index.html"));
  const create = g.get("createFreshDesign"),
    solvable = g.get("solvable"),
    inst = g.get("instantiateDesign");
  let bad = 0,
    maxRun = 0,
    designs = 0,
    longMid = 0;
  for (let l = 1; l <= 50; l++) {
    for (let r = 0; r < REPEAT; r++) {
      const snap = await create(l, undefined, 1000 * r + l),
        d = inst(snap);
      designs++;
      let flagged = false;
      if (!solvable(d.cols, d.rows, d.vs, d.gs, d.queue, d.total)) {
        bad++;
        console.log("NEŘEŠITELNÝ level", l);
      }
      let run = 0,
        cur = -1;
      d.queue.forEach((q, i) => {
        run = q.c === cur ? run + 1 : 1;
        cur = q.c;
        if (run > maxRun) maxRun = run;
        if (run >= 15 && i < d.queue.length - 25 && !flagged) {
          flagged = true;
          longMid++;
          console.log("Dlouhá série mimo konec fronty, level", l);
        }
      });
    }
  }
  if (longMid > Math.max(1, Math.floor(designs * 0.05))) bad++;
  console.log(
    bad
      ? "SELHÁNÍ: " + bad + " (rozložení s dlouhou sérií: " + longMid + " z " + designs + ")"
      : "OK: všechny levely řešitelné, dlouhá série mimo konec fronty u " +
          longMid +
          " z " +
          designs +
          " rozložení, nejdelší série " +
          maxRun,
  );
  process.exit(bad ? 1 : 0);
})();
