// node tests/compare.js puvodni.html novy/index.html  -> porovná vygenerované levely 1-50
const { loadGame } = require("./harness");
(async () => {
  const out = [];
  for (const f of process.argv.slice(2)) {
    const g = await loadGame(require("path").resolve(f), 1700000000000);
    const create = g.get("createFreshDesign"),
      res = [];
    for (let l = 1; l <= 50; l++) {
      const sn = await create(l, undefined, 1700000000000 & 0xffff);
      delete sn.seed;
      res.push(JSON.stringify(sn));
    }
    out.push(res);
  }
  let diff = 0;
  out[0].forEach((x, i) => {
    if (x !== out[1][i]) {
      diff++;
      console.log("RŮZNÝ level", i + 1);
    }
  });
  console.log(diff ? "ROZDÍLY: " + diff : "IDENTICKÉ: všech 50 levelů je stejných");
  process.exit(diff ? 1 : 0);
})();
