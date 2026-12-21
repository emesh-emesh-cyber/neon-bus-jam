// Obtížnost levelů 1-50 sleduje cílovou křivku a roste; boss levely (každý 10.) jsou těžší než sousední.
const path = require("path");
const { loadGame } = require("./harness");
let bad = 0;
const fail = (m) => {
  bad++;
  console.log("SELHÁNÍ:", m);
};
(async () => {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const create = g.get("createFreshDesign"),
    diff = g.get("difficulty"),
    tgt = g.get("targetD");
  const d = [];
  for (let l = 1; l <= 50; l++) {
    const s = await create(l, undefined, 100 + l);
    d[l] = diff(s);
    if (Math.abs(d[l] - tgt(l)) > 8)
      fail(`level ${l}: obtížnost ${d[l]}, cíl ${Math.round(tgt(l))}`);
  }
  let dips = 0;
  for (let l = 2; l <= 50; l++) if (l % 10 !== 0 && (l - 1) % 10 !== 0 && d[l] < d[l - 1]) dips++;
  if (dips > 3) fail(`příliš mnoho poklesů obtížnosti mezi běžnými levely: ${dips}`);
  for (const b of [10, 20, 30, 40, 50])
    if (d[b] <= d[b - 1]) fail(`boss ${b} není těžší než level ${b - 1}`);
  if (d[50] < 1.8 * d[25]) fail("level 50 má být mnohem těžší než level 25");
  // denní výzva
  const key = g.get("dailyKey")(new Date(Date.UTC(2026, 11, 21)));
  if (key !== 20261221) fail("dailyKey: " + key);
  const sf = g.get("dailySeedFor");
  if (sf(key) !== sf(key) || sf(key) < 0 || sf(key) > 999999 || sf(key) === sf(key + 1))
    fail("dailySeedFor");
  const daily = await create(51, undefined, sf(key));
  if (daily.cols < 15 || daily.total < 60)
    fail(`denní výzva má být velký boss level (${daily.cols}x${daily.rows}, ${daily.total} aut)`);
  console.log(
    bad
      ? "SELHÁNÍ: " + bad
      : `OK: obtížnost roste (poklesy ${dips}), bossové jsou těžší, denní výzva je velká`,
  );
  process.exit(bad ? 1 : 0);
})();
