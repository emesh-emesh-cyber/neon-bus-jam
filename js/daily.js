// Denní výzva: jeden společný seed pro všechny hráče na daný den (podle data v UTC), vždy boss level.
const dailyKey = (d = new Date()) =>
  d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
const dailySeedFor = (key) => (key * 7919 + 104729) % 1000000;
const dailySeed = () => dailySeedFor(dailyKey());
function openDaily() {
  if (
    S &&
    S.state == "play" &&
    S.left > 0 &&
    !S.daily &&
    !confirm("Spustit denní výzvu? Rozehraný level zůstane uložený.")
  )
    return;
  load(DAILY_LEVEL, { daily: true, countAttempt: true });
}
