// Ověřuje: stejný level + seed = stejné rozložení; různé seedy = různá rozložení;
// worker.js dává stejný výsledek jako hlavní vlákno a nepotřebuje DOM.
const fs = require("fs"),
  vm = require("vm"),
  path = require("path");
const { loadGame } = require("./harness");
const root = path.resolve(__dirname, "..");
let bad = 0;
const check = (ok, msg) => {
  if (!ok) {
    bad++;
    console.log("SELHÁNÍ:", msg);
  } else console.log("ok:", msg);
};
(async () => {
  const g = await loadGame(path.join(root, "index.html"));
  const create = g.get("createFreshDesign");
  const j = async (l, s) => JSON.stringify(await create(l, undefined, s));
  for (const [l, s] of [
    [3, 42],
    [12, 777],
    [30, 123456],
    [45, 0],
  ])
    check((await j(l, s)) === (await j(l, s)), `level ${l}, seed ${s}: dvakrát stejné rozložení`);
  check((await j(12, 1)) !== (await j(12, 2)), "různé seedy dávají různá rozložení");
  check((await create(5, undefined, 99)).seed === 99, "seed je uložen v rozložení");

  // Emulace Web Workeru: pouze shared.js + solver.js + generator.js, žádné DOM.
  const msgs = [];
  const ctx = vm.createContext({
    setTimeout,
    clearTimeout,
    console,
    Math,
    JSON,
    Date,
    postMessage: (m) => msgs.push(m),
  });
  ctx.importScripts = (...fs_) =>
    fs_.forEach((f) =>
      new vm.Script(fs.readFileSync(path.join(root, "js", f), "utf8"), {
        filename: f,
      }).runInContext(ctx),
    );
  new vm.Script(fs.readFileSync(path.join(root, "js", "worker.js"), "utf8")).runInContext(ctx);
  for (const [l, s] of [
    [10, 42],
    [35, 7],
  ]) {
    msgs.length = 0;
    await vm.runInContext("onmessage", ctx)({ data: { id: 1, l, seed: s } });
    const res = msgs.find((m) => m.snap || m.error);
    check(
      res && res.snap && JSON.stringify(res.snap) === (await j(l, s)),
      `worker: level ${l}, seed ${s} shodný s hlavním vláknem`,
    );
  }
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: seedy a worker fungují");
  process.exit(bad ? 1 : 0);
})();
