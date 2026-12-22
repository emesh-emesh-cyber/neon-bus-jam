/* ---- vstup, klávesové zkratky a smyčka ---- */
cv.addEventListener("pointerdown", (e) => {
  au();
  if (MG) return mgPointer(e);
  if (!S || S.state != "play") return;
  const r = cv.getBoundingClientRect(),
    px = e.clientX - r.left,
    py = e.clientY - r.top;
  if (S.evictMode) {
    for (let i = 0; i < S.slots.length; i++) {
      const v = S.slots[i];
      if (!v || v.st != "slot") continue;
      const w = slotW() + cs * 0.2,
        x0 = slotX(i) - w / 2;
      if (px >= x0 && px <= x0 + w && py >= yBay - cs * 0.15 && py <= yBay + cs * 1.35) {
        evictBus(v);
        return;
      }
    }
    S.evictMode = false;
    hud();
    return;
  }
  if (!S.vipUnlocked) {
    const w = slotW() + cs * 0.2,
      x0 = slotX(4) - w / 2;
    if (px >= x0 && px <= x0 + w && py >= yBay - cs * 0.15 && py <= yBay + cs * 1.35) {
      if (save.vipCard > 0) unlockVip();
      else {
        tone(140, 0.12, "sawtooth", 0.35);
        spark(slotX(4), yBay + cs * 0.6, "#c35bff", 8);
      }
      return;
    }
  }
  const x = Math.floor((px - gx) / cs),
    y = Math.floor((py - gy) / cs),
    m = occ(),
    v = m.get(x + "," + y);
  if (!v || !v.cap || v.st != "grid" || v.bump || v.em < 1) return;
  const s = scan(v, m);
  if (s.blk) {
    v.bump = { t: 0, dist: s.free * cs + cs * 0.05, blk: s.blk };
    tone(160, 0.1, "square", 0.4);
    return;
  }
  const si = S.slots.findIndex((s, i) => s === null && (i < 4 || S.vipUnlocked));
  if (si < 0) {
    tone(90, 0.2, "sawtooth", 0.5);
    spark(W / 2, bufH + slotH / 2, "#f44", 12);
    return;
  }
  launch(v, si);
});
$("pv").onclick = () => load(Math.max(1, S.l - 1), { countAttempt: false });
$("ls").onclick = openLevelSelect;
$("nx").onclick = () => load(Math.min(save.max, MAXL, S.l + 1), { countAttempt: false });
$("rs").onclick = () => load(S.l, { daily: S.daily });
$("ns").onclick = generateNewLayoutForCurrentLevel;
$("sd").onclick = openSeedDialog;
$("dl").onclick = openDaily;
$("mini").onclick = openMinigameMenu;
$("cb").onclick = () => {
  save.cb = !save.cb;
  persist();
  hud();
};
$("sh").onclick = shuf;
$("ev").onclick = toggleEvict;
$("hn").onclick = () => startVisualHint(false);
$("sp").onclick = openShop;
$("mu").onclick = () => {
  mute = !mute;
  $("mu").textContent = mute ? "🔇" : "🔊";
  updEng();
};
$("fs").onclick = () => {
  try {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  } catch (e) {}
};
addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT" && e.key !== "Escape") return;
  if (MG) return mgKey(e);
  const k = e.key.toLowerCase();
  if (k === "r") load(S.l, { daily: S.daily });
  else if (k === "s") shuf();
  else if (k === "m") {
    mute = !mute;
    $("mu").textContent = mute ? "🔇" : "🔊";
    updEng();
  } else if (k === "f") {
    try {
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    } catch (err) {}
  } else if (k === "n") generateNewLayoutForCurrentLevel();
  else if (k === "e") toggleEvict();
  else if (k === "h") startVisualHint(false);
  else if (k === "o") {
    if ($("ov").style.display === "flex" && !$("ov").querySelector(".shop")) return;
    openShop();
  } else if (k === "escape") {
    if (S) S.evictMode = false;
    ov("");
    hud();
  }
});
addEventListener("resize", () => S && lay());
let last = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (MG) {
    mgFrame(dt);
    mgDraw();
  } else if (S) {
    upd(dt);
    draw();
  }
  requestAnimationFrame(loop);
}
load(Math.min(save.lvl, MAXL), { countAttempt: false });
ov(
  `<div>NEON BUS JAM</div><div style="font-size:15px;max-width:520px;padding:0 14px">Klikni na auto – vyjede po šipce na jedno ze 4 stání a nabere cestující své barvy z bufferu nahoře. Zablokované auto narazí (-3 b.) a vrátí se. ? = tajná barva (+4 b.), GARÁŽ vypouští auta po jednom (+6 b. za vyprázdnění).<br><small>Zkratky: R restart · S promíchat · E vyklidit · O obchod · M zvuk · F celá obrazovka</small></div><button onclick="au();ov('')">${save.lvl > 1 ? "POKRAČOVAT – úroveň " + save.lvl : "HRÁT"}</button><button onclick="au();openLevelSelect()">Seznam úrovní</button>`,
);
requestAnimationFrame(loop);
