function openSeedDialog() {
  if (!S) return;
  S.evictMode = false;
  hud();
  if (S.daily) {
    ov(
      `<div class="shop"><h3>📅 Denní výzva</h3><div>Seed dnešní výzvy: <b style="color:#3ff">${S.seed}</b></div>${seedRecordHtml()}<div style="font-size:13px;color:#9bb0e8">Seed je pro všechny hráče stejný a mění se o půlnoci UTC.</div><button class="shop-close" onclick="ov('')">Zavřít</button></div>`,
    );
    return;
  }
  ov(`<div class="shop"><h3>🔢 Seed úrovně ${S.l}</h3>
   <div>Aktuální seed: <b style="color:#3ff">${S.seed != null ? S.seed : "neznámý (starší uložení)"}</b></div>
   ${seedRecordHtml()}
   <div style="font-size:13px;color:#9bb0e8">Stejný level a stejný seed dají vždy stejné rozložení, můžeš ho poslat kamarádovi.</div>
   <input id="seedin" type="number" min="0" max="999999" step="1" placeholder="seed 0–999999"
    style="font:inherit;padding:8px;border-radius:6px;border:1px solid #3ff;background:#0a1030;color:#e8f0ff"
    onkeydown="if(event.key==='Enter')playSeed()">
   <div><button onclick="playSeed()">▶ Hrát tento seed</button><button onclick="generateNewLayoutForCurrentLevel()">🎲 Náhodný</button></div>
   <button class="shop-close" onclick="ov('')">Zavřít</button></div>`);
  setTimeout(() => {
    const i = $("seedin");
    if (i) i.focus();
  }, 0);
}
function playSeed() {
  const i = $("seedin"),
    raw = i ? i.value.trim() : "";
  if (!/^\d{1,6}$/.test(raw)) {
    if (i) {
      i.style.borderColor = "#ff3b5c";
      i.value = "";
      i.placeholder = "zadej celé číslo 0–999999";
    }
    return;
  }
  if (
    S.state == "play" &&
    S.left > 0 &&
    !confirm("Zadat seed? Rozehraný postup v tomto levelu se ztratí.")
  )
    return;
  load(S.l, { forceNewDesign: true, seed: +raw, countAttempt: true });
}
