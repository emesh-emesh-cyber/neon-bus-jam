// Skutečný herní engine bez prohlížeče: zahraje řešení nalezené solverem (upd() po snímcích s náhodným dt),
// kontroluje, že se hra dohraje.
const path = require("path"),
  vm = require("vm");
const { loadGame } = require("./harness");
(async () => {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const run = (c) => vm.runInContext(c, g.ctx);
  const solvable = g.get("solvable"),
    inst = g.get("instantiateDesign");
  run(`function __try(m){
    const v=S.vs.find(v=>v.st=='grid'&&v.hx==m.hx&&v.hy==m.hy&&v.dir==m.dir&&v.em>=1&&!v.bump);
    if(!v||scan(v,occ()).blk)return 0;
    if(S.slots.findIndex((x,i)=>x===null&&(i<4||S.vipUnlocked))<0)return 0;
    launch(v);return 1}`);
  let seedR = 12345;
  const rnd = () => (seedR = (seedR * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let bad = 0;
  const levels = (process.argv[2] || "1,4,8,10,14,19,23").split(",").map(Number);
  for (const l of levels) {
    await run(`load(${l},{forceNewDesign:true,seed:${700 + l},countAttempt:false})`);
    const d = inst(run(`JSON.parse(JSON.stringify(save.designs[${l}]))`));
    const res = solvable(d.cols, d.rows, d.vs, d.gs, d.queue, d.total, true);
    if (!res) {
      bad++;
      console.log("level", l, ": solver nenašel řešení");
      continue;
    }
    let mi = 0,
      frames = 0,
      why = "";
    for (; frames < 120000; frames++) {
      const st = run("S.state");
      if (st === "won") break;
      if (st === "stuck") {
        why = "hra hlásí zablokování";
        break;
      }
      if (mi < res.moves.length && run(`__try(${JSON.stringify(res.moves[mi])})`)) mi++;
      run(`upd(${(0.012 + rnd() * 0.04).toFixed(4)})`);
    }
    const ok = run("S.state") === "won";
    if (!ok) {
      bad++;
      console.log(
        "level",
        l,
        "NEDOHRÁNO:",
        why || "vypršel limit snímků",
        `(tah ${mi}/${res.moves.length})`,
      );
    } else
      console.log(
        "level",
        l,
        "dohráno za",
        (frames * 0.03).toFixed(0),
        "s hry,",
        res.moves.length,
        "tahů",
      );
  }
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: engine dohrál všechny zkoušené levely");
  process.exit(bad ? 1 : 0);
})();
