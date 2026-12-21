// node tests/runs.js [index.html] [opakování]  → rozdělení délek sérií stejné barvy ve frontách levelů 1-50
const path = require("path");
const { loadGame } = require("./harness");
(async () => {
  const g = await loadGame(
    path.resolve(process.argv[2] || path.join(__dirname, "..", "index.html")),
  );
  const create = g.get("createFreshDesign"),
    REP = +process.argv[3] || 2;
  const hist = {};
  let blocks = 0,
    aba = 0,
    total = 0,
    pax = 0,
    tailLong = 0;
  for (let l = 1; l <= 50; l++)
    for (let r = 0; r < REP; r++) {
      const q = (await create(l, undefined, 500 + r * 37 + l)).queue;
      for (let i = 0; i < q.length;) {
        let j = i;
        while (j < q.length && q[j].c === q[i].c) j++;
        hist[j - i] = (hist[j - i] || 0) + 1;
        total++;
        if (j - i >= 5) tailLong++;
        i = j;
      }
      pax += q.length;
      {
        const bl = [];
        for (let i = 0; i < q.length;) {
          let j = i;
          while (j < q.length && q[j].c === q[i].c) j++;
          bl.push(q[i].c);
          i = j;
        }
        for (let i = 2; i < bl.length; i++) {
          blocks++;
          if (bl[i] === bl[i - 2]) aba++;
        }
      }
    }
  for (const k of Object.keys(hist)
    .map(Number)
    .sort((a, b) => a - b))
    console.log(
      String(k).padStart(3) +
        " : " +
        String(hist[k]).padStart(6) +
        " (" +
        ((100 * hist[k]) / total).toFixed(1) +
        " %)",
    );
  console.log(
    "průměrná délka série: " + (pax / total).toFixed(2) + ", sérií délky 5+: " + tailLong,
  );
})();
