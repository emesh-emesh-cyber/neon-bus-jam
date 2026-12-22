function ov(h) {
  const o = $("ov");
  o.innerHTML = h;
  o.style.display = h ? "flex" : "none";
  o.style.background = "";
}
function openShop() {
  if (!S) return;
  S.evictMode = false;
  hud();
  const canShuffle = S.shuf + S.shufUsed < S.shufCap;
  const canEvict = save.evictTok < MAX_EVICT_OWNED;
  const canVip = save.vipCard < MAX_VIP_OWNED;
  const pShuf = getPrice("shuf"),
    pEvict = getPrice("evict"),
    pVip = getPrice("vip");
  const nextBtn =
    S.state == "won" && S.l < MAXL ? '<button onclick="nextL()">Další úroveň ▶</button>' : "";
  const closeBtn =
    S.state == "won"
      ? nextBtn + '<button class="shop-close" onclick="showWinOverlay()">Zpět na shrnutí</button>'
      : '<button class="shop-close" onclick="ov(\'\')">Zavřít</button>';
  ov(`<div class="shop"><h3>🛒 Obchod (+10% za každý další kus)</h3><div>Dostupné body: <b style="color:#ffd23b">${save.pts}</b></div>
  <div class="shop-item"><div><b>Promíchání fronty</b><small>Max 3 za kolo (v kole: <b>${S.shufUsed + S.shuf}/${S.shufCap}</b>, k použití: <b>${S.shuf}</b> · koupeno celkem: ${save.bought.shuf})</small></div>
   <button onclick="buyShuffle()" ${save.pts < pShuf || !canShuffle ? "disabled" : ""}>${pShuf} b.</button></div>
  <div class="shop-item"><div><b>Přednostní vyklizení stání</b><small>Max ${MAX_EVICT_OWNED} v držení. Žetonů: <b>${save.evictTok}/${MAX_EVICT_OWNED}</b> · koupeno celkem: ${save.bought.evict}</small></div>
   <button onclick="buyEvict()" ${save.pts < pEvict || !canEvict ? "disabled" : ""}>${canEvict ? pEvict + " b." : "MAX"}</button></div>
  <div class="shop-item"><div><b>VIP parkovací karta</b><small>Max ${MAX_VIP_OWNED} karta v držení (VIP jen na 1 kolo). Karet: <b>${save.vipCard}/${MAX_VIP_OWNED}</b> · koupeno celkem: ${save.bought.vip}</small></div>
   ${save.vipCard > 0 && !S.vipUnlocked ? "<button onclick=\"ov('');unlockVip()\">Aktivovat</button>" : ""}
   <button onclick="buyVipCard()" ${save.pts < pVip || !canVip ? "disabled" : ""}>${canVip ? pVip + " b." : "MAX"}</button></div>
  ${closeBtn}</div>`);
}
function buyEvict() {
  const p = getPrice("evict");
  if (save.pts < p || save.evictTok >= MAX_EVICT_OWNED) return;
  save.pts -= p;
  save.evictTok++;
  save.bought.evict++;
  persist();
  tone(680, 0.1, "triangle", 0.4);
  openShop();
}
function buyVipCard() {
  const p = getPrice("vip");
  if (save.pts < p || save.vipCard >= MAX_VIP_OWNED) return;
  save.pts -= p;
  save.vipCard++;
  save.bought.vip++;
  persist();
  tone(523, 0.12, "triangle", 0.4);
  tone(784, 0.16, "triangle", 0.4, 0.08);
  openShop();
}
function buyShuffle() {
  const p = getPrice("shuf");
  if (save.pts < p || S.shuf + S.shufUsed >= S.shufCap) return;
  save.pts -= p;
  S.shuf++;
  save.bought.shuf++;
  persist();
  tone(600, 0.1, "triangle", 0.4);
  openShop();
}
function unlockVip() {
  if (!S || (S.state != "play" && S.state != "stuck") || S.vipUnlocked || save.vipCard <= 0) return;
  save.vipCard--;
  S.vipUnlocked = true;
  S.state = "play";
  ov("");
  persist();
  spark(slotX(4), yBay + cs * 0.6, "#c35bff", 16);
  tone(587, 0.12, "triangle", 0.45);
  tone(880, 0.16, "triangle", 0.45, 0.08);
  hud();
  checkWinPossibleAfterBonus("VIP karta");
}
function toggleEvict() {
  if (!S || (S.state != "play" && S.state != "stuck") || save.evictTok <= 0) return;
  if (S.state === "stuck") S.state = "play";
  S.evictMode = !S.evictMode;
  tone(S.evictMode ? 520 : 320, 0.08, "triangle", 0.3);
  hud();
}
