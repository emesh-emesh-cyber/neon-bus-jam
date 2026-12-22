// Konec hry: gratulace, shrnutí, ohňostroj a oslavná písnička. Odemyká minihru.
const miniUnlocked = () => !!(save.finished || save.best[MAXL]);
function endingStats() {
  let stars = 0,
    perfect = 0,
    played = 0;
  for (let l = 1; l <= MAXL; l++) {
    const s = save.stars[l] || 0;
    stars += s;
    if (s === 3) perfect++;
    if (save.best[l]) played++;
  }
  return { stars, perfect, played, points: save.pts };
}
function showEnding() {
  const st = endingStats();
  ov(`<div style="font-size:32px">🏆 GRATULUJEME! 🏆</div>
   <div style="font-size:18px">Dohráli jste všech ${MAXL} úrovní Neon Bus Jamu!</div>
   <div class="shop" style="max-width:420px;font-size:15px">
    <div>⭐ Hvězdy celkem: <b style="color:#ffd23b">${st.stars} / ${MAXL * 3}</b></div>
    <div>🥇 Levely na 3 hvězdy: <b style="color:#3dff8f">${st.perfect}</b></div>
    <div>💰 Body na účtu: <b style="color:#ffd23b">${st.points}</b></div>
   </div>
   <div><button onclick="openMinigameMenu()">🕹 Hrát Bus Breakout</button>
   <button onclick="playFanfare()">♪ Přehrát znovu</button>
   <button onclick="ov('')">Zavřít</button></div>`);
  $("ov").style.background = "#0007";
}
function startEnding() {
  save.finished = true;
  persist();
  S.fireworks = 14;
  playFanfare();
  showEnding();
}
