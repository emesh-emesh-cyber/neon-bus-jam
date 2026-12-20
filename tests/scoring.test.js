const path = require("path");
const { loadGame } = require("./harness");
let bad = 0;
const eq = (a, b, m) => {
  if (a !== b) {
    bad++;
    console.log("SELHÁNÍ:", m, "→", a, "místo", b);
  } else console.log("ok:", m);
};
(async () => {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const stars = g.get("starsFor"),
    par = g.get("parTime"),
    fmt = g.get("fmtTime"),
    upd = g.get("updateRecord");
  eq(stars(0, 10, 20, false), 3, "bez nárazů v limitu = 3 hvězdy");
  eq(stars(0, par(20) + 1, 20, false), 2, "bez nárazů, ale pomalu = 2 hvězdy");
  eq(stars(2, 10, 20, false), 2, "2 nárazy = 2 hvězdy");
  eq(stars(3, 10, 20, false), 1, "3 nárazy = 1 hvězda");
  eq(stars(0, 1, 20, true), 1, "s nápovědou nejvýš 1 hvězda");
  eq(fmt(65), "1:05", "formát času");
  const a = upd(5, 123, { stars: 2, time: 80, bumps: 1 });
  eq(a.newTime, true, "první dohrání = nový čas");
  const b = upd(5, 123, { stars: 1, time: 95, bumps: 3 });
  eq(b.newTime, false, "pomalejší čas není rekord");
  eq(b.rec.stars, 2, "rekordní hvězdy se nezhorší");
  const c = upd(5, 123, { stars: 3, time: 60, bumps: 0 });
  eq(
    c.newTime && c.rec.time === 60 && c.rec.plays === 3,
    true,
    "rychlejší čas je rekord, počet her roste",
  );
  const d = upd(5, 124, { stars: 1, time: 200, bumps: 5 });
  eq(d.rec.plays, 1, "jiný seed má vlastní rekord");
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: hodnocení a rekordy fungují");
  process.exit(bad ? 1 : 0);
})();
