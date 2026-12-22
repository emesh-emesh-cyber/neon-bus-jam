/* ---- stav hry ---- */
async function load(l, opts = {}) {
  const myToken = ++loadGenToken;
  const daily = !!opts.daily;
  const forceNew =
    !!opts.forceNewDesign || (daily && !(save.designs[l] && save.designs[l].seed === dailySeed()));
  const countAttempt = opts.countAttempt !== false;
  if (!daily) save.lvl = l;
  let shown = false;
  const timer = setTimeout(() => {
    if (myToken === loadGenToken) {
      shown = true;
      showLoader("Hledám řešitelné rozložení…");
    }
  }, 1000);
  let design;
  try {
    design = await getLevelDesign(
      l,
      forceNew,
      (msg) => {
        if (shown && myToken === loadGenToken) {
          const sub = $("loader-sub");
          if (sub) sub.textContent = msg;
        }
      },
      daily ? dailySeed() : opts.seed,
    );
  } finally {
    clearTimeout(timer);
    if (myToken === loadGenToken) hideLoader();
  }
  if (myToken !== loadGenToken) return;
  if (countAttempt) {
    save.attempts[l] = (save.attempts[l] || 0) + 1;
  }
  persist();
  const slots = Array(5).fill(null);
  const prevHint = !!(S && S.l === l && (save.attempts[l] || 0) >= 10 && S.hintMode);
  S = Object.assign(design, {
    l,
    vipUnlocked: false,
    slots,
    walkers: [],
    parts: [],
    floats: [],
    left: 0,
    state: "play",
    lastStuckReason: "",
    shuf: 0,
    shufUsed: 0,
    shufCap: 3,
    bumps: 0,
    seqCounter: 0,
    daily,
    boss: isBossLevel(l),
    play: 0,
    lastSec: -1,
    result: null,
    t: 0,
    dt: 0,
    ck: 0,
    score: 0,
    combo: 0,
    comboT: 0,
    evictMode: false,
    hintMode: prevHint,
    hintMoves: [],
    hintStatus: "",
    sshake: 0,
  });
  S.hintUsed = !!(save.designs[l] && save.designs[l].hinted);
  lay();
  reveal();
  if (S.hintMode) refreshHints(false);
  hud();
  ov("");
}
function hud() {
  const best = save.best[S.l] || 0;
  const cmb = S.combo > 1 ? ` · kombo ×${Math.min(5, S.combo)}` : "";
  const vipTag = S.vipUnlocked ? " · VIP otevřeno" : "";
  const evictTag = S.evictMode ? " · KLIKNI NA AUTO VE STÁNÍ" : "";
  $("info").textContent =
    `${S.daily ? "📅 Denní výzva" : "Úr. " + S.l + "/" + MAXL}${S.boss ? " · 👑 BOSS" : ""} · vozidel: ${S.total - S.left} · body: ${S.score} (rekord ${best}) · účet: ${save.pts} · seed ${S.seed != null ? S.seed : "–"} · ⏱ ${fmtTime(S.play)}${cmb}${vipTag}${evictTag}`;
  $("pv").disabled = S.l <= 1 || S.daily;
  $("nx").disabled = S.l >= Math.min(save.max, MAXL) || S.daily;
  $("sh").textContent = `🔀 Promíchat (${S.shuf}/${S.shufCap})`;
  $("sh").disabled = S.shuf <= 0 || S.state == "won";
  $("ev").textContent = `🚪 Vyklidit (${save.evictTok})`;
  $("ev").className = S.evictMode ? "active" : "";
  $("cb").className = save.cb ? "active" : "";
  $("mini").textContent = miniUnlocked() ? "🕹 Minihra" : "🔒 Minihra";
  $("dl").textContent = save.dailyDone === dailyKey() ? "📅 Denní ✔" : "📅 Denní";
  $("ev").disabled = (S.state != "play" && S.state != "stuck") || save.evictTok <= 0;
  if ($("hn")) {
    const ok = isHintUnlocked();
    const att = save.attempts[S.l] || 0;
    $("hn").textContent = ok
      ? S.hintMode
        ? "💡 Vypnout"
        : "💡 Nápověda"
      : `🔒 Nápověda (${att}/10)`;
    $("hn").className = S.hintMode ? "active" : "";
    $("hn").disabled = S.state == "won" || !ok;
    $("hn").title = ok ? "Grafická nápověda (H)" : "Odemkne se po 10. pokusu v úrovni";
  }
}
