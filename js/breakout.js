// Bus Breakout: Arkanoid, kde cihly jsou auta a garáže z map hry. Fyzika (mgStep) nezávisí na vykreslování.
let MG = null;
const MGK = { left: false, right: false };
const MG_BASE = 11, // rychlost míčku v buňkách za sekundu
  MG_MAX = 18,
  MG_R = 0.3,
  MG_PH = 0.5;
const MG_GARAGE_COLOR = "#ff9f3b";

// Z návrhu levelu udělá cihly: auto = obdélník (hp = délka - 1), garáž = 1x1 se 3 životy.
function mgBuild(snap) {
  const bricks = [];
  for (const v of snap.vs) {
    const [dx, dy] = DV[v.dir];
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1,
      y1 = -1;
    for (let k = 0; k < v.len; k++) {
      const x = v.hx - dx * k,
        y = v.hy - dy * k;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    bricks.push({
      x: x0,
      y: y0,
      w: x1 - x0 + 1,
      h: y1 - y0 + 1,
      hp: v.len - 1,
      hp0: v.len - 1,
      color: v.color,
      garage: false,
    });
  }
  for (const g of snap.gs)
    bricks.push({ x: g.x, y: g.y, w: 1, h: 1, hp: 3, hp0: 3, color: -1, garage: true });
  return { cols: snap.cols, rows: snap.rows, bricks };
}
function mgNew(arena, l) {
  const ww = arena.cols + 2,
    wh = arena.rows + 13;
  return {
    l,
    ww,
    wh,
    bricks: arena.bricks.map((b) => ({ ...b })),
    remaining: arena.bricks.length,
    ball: { x: ww / 2, y: wh - 2, vx: 0, vy: 0 },
    paddle: { x: ww / 2, y: wh - 1.6, w: 3.6, target: null },
    lives: 3,
    score: 0,
    time: 0,
    hits: 0,
    speed: MG_BASE,
    state: "ready",
    ev: [],
    ended: false,
  };
}
function mgLaunch(M) {
  if (M.state !== "ready") return;
  const a = (Math.random() - 0.5) * 0.6;
  M.ball.vx = Math.sin(a) * M.speed;
  M.ball.vy = -Math.cos(a) * M.speed;
  M.state = "play";
}
// Udržuje rychlost a brání téměř vodorovnému letu, který by se mohl donekonečna odrážet o stěny.
function mgNormalize(M) {
  const b = M.ball,
    s = Math.hypot(b.vx, b.vy) || 1;
  b.vx = (b.vx / s) * M.speed;
  b.vy = (b.vy / s) * M.speed;
  const minV = 0.28 * M.speed;
  if (Math.abs(b.vy) < minV) {
    b.vy = (b.vy < 0 || b.vy === 0 ? -1 : 1) * minV;
    b.vx = Math.sign(b.vx || 1) * Math.sqrt(M.speed * M.speed - minV * minV);
  }
}
function mgHit(M, br) {
  br.hp--;
  M.score += 10;
  M.hits++;
  M.speed = Math.min(MG_MAX, MG_BASE + M.hits * 0.05);
  M.ev.push("brick");
  if (br.hp <= 0) {
    M.score += 50;
    M.remaining--;
    if (br.garage && M.lives < 5) {
      M.lives++;
      M.ev.push("life");
    }
    if (M.remaining <= 0) {
      M.state = "won";
      M.score += M.lives * 100 + Math.max(0, Math.round(300 - M.time));
      M.ev.push("won");
    }
  }
}
function mgStep(M, dt, keys) {
  if (M.state === "won" || M.state === "over") return;
  if (M.state === "play") M.time += dt;
  const p = M.paddle;
  if (keys && (keys.left || keys.right)) {
    p.x += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 20 * dt;
    p.target = null;
  } else if (p.target != null) {
    const m = 40 * dt;
    p.x += Math.max(-m, Math.min(m, p.target - p.x));
  }
  p.x = Math.max(p.w / 2, Math.min(M.ww - p.w / 2, p.x));
  const b = M.ball;
  if (M.state === "ready") {
    b.x = p.x;
    b.y = p.y - MG_R;
    return;
  }
  const n = Math.max(1, Math.ceil((M.speed * dt) / 0.1)),
    h = dt / n;
  for (let i = 0; i < n && M.state === "play"; i++) {
    b.x += b.vx * h;
    b.y += b.vy * h;
    let bounced = false;
    if (b.x < MG_R) {
      b.x = MG_R;
      b.vx = Math.abs(b.vx);
      bounced = true;
    } else if (b.x > M.ww - MG_R) {
      b.x = M.ww - MG_R;
      b.vx = -Math.abs(b.vx);
      bounced = true;
    }
    if (b.y < MG_R) {
      b.y = MG_R;
      b.vy = Math.abs(b.vy);
      bounced = true;
    }
    if (
      b.vy > 0 &&
      b.y + MG_R >= p.y &&
      b.y - MG_R <= p.y + MG_PH &&
      Math.abs(b.x - p.x) <= p.w / 2 + MG_R * 0.5
    ) {
      const off = Math.max(-1, Math.min(1, (b.x - p.x) / (p.w / 2))),
        a = off * 1.05 + (Math.random() - 0.5) * 0.06;
      b.vx = Math.sin(a) * M.speed;
      b.vy = -Math.cos(a) * M.speed;
      b.y = p.y - MG_R;
      M.ev.push("paddle");
    }
    for (const br of M.bricks) {
      if (br.hp <= 0) continue;
      const rx = 1 + br.x,
        ry = 1 + br.y;
      const qx = Math.max(rx, Math.min(b.x, rx + br.w)),
        qy = Math.max(ry, Math.min(b.y, ry + br.h));
      const dx = b.x - qx,
        dy = b.y - qy,
        d2 = dx * dx + dy * dy;
      if (d2 >= MG_R * MG_R) continue;
      let nx, ny;
      if (d2 > 1e-9) {
        const d = Math.sqrt(d2);
        nx = dx / d;
        ny = dy / d;
        b.x = qx + nx * MG_R;
        b.y = qy + ny * MG_R;
      } else {
        const l = b.x - rx,
          r = rx + br.w - b.x,
          t = b.y - ry,
          bt = ry + br.h - b.y,
          m = Math.min(l, r, t, bt);
        if (m === l) {
          nx = -1;
          ny = 0;
          b.x = rx - MG_R;
        } else if (m === r) {
          nx = 1;
          ny = 0;
          b.x = rx + br.w + MG_R;
        } else if (m === t) {
          nx = 0;
          ny = -1;
          b.y = ry - MG_R;
        } else {
          nx = 0;
          ny = 1;
          b.y = ry + br.h + MG_R;
        }
      }
      const dot = b.vx * nx + b.vy * ny;
      if (dot < 0) {
        b.vx -= 2 * dot * nx;
        b.vy -= 2 * dot * ny;
      }
      mgHit(M, br);
      bounced = true;
      break;
    }
    if (M.state === "play" && b.y > M.wh + 1) {
      M.lives--;
      M.ev.push("lose");
      M.state = M.lives <= 0 ? "over" : "ready";
      b.vx = b.vy = 0;
    }
    if (bounced && M.state === "play") mgNormalize(M);
  }
}

/* ---- napojení na hru: menu, vstup, smyčka, vykreslení ---- */
function openMinigameMenu() {
  if (!S) return;
  if (!miniUnlocked()) {
    ov(
      `<div class="shop"><h3>🔒 Minihra</h3><div>Bus Breakout se odemkne po dohrání všech ${MAXL} úrovní.</div><button class="shop-close" onclick="ov('')">Zavřít</button></div>`,
    );
    return;
  }
  let items = "";
  for (let l = 1; l <= MAXL; l++) {
    const b = save.mini[l];
    items += `<button onclick="startBreakout(${l})" style="padding:7px 6px;font-size:13px;line-height:1.25"><b>${l}</b><br><small style="opacity:.8">${b ? b.score : "nová"}</small></button>`;
  }
  ov(`<div class="shop" style="max-width:540px"><h3>🕹 Bus Breakout</h3>
   <div style="font-size:13px;color:#9bb0e8">Vyber arénu: cihly jsou auta a garáže z mapy dané úrovně (stejný seed, jaký jsi hrál). Myš, prst nebo šipky ovládají pálku, klik nebo mezerník vypustí míček.</div>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;max-height:50vh;overflow:auto">${items}</div>
   <button onclick="showEnding()">🏆 Závěr hry</button><button class="shop-close" onclick="ov('')">Zavřít</button></div>`);
}
function arenaSeed(l) {
  const ks = Object.keys(save.records).filter((k) => k.startsWith(l + ":") && k !== l + ":x");
  return ks.length ? +ks[ks.length - 1].split(":")[1] : 7000 + l;
}
async function startBreakout(l) {
  ov("");
  showLoader("Stavím arénu…");
  let snap;
  try {
    snap = await generateDesign(l, null, arenaSeed(l));
  } finally {
    hideLoader();
  }
  MG = mgNew(mgBuild(snap), l);
  MGK.left = MGK.right = false;
  document.body.classList.add("mg");
  cv.style.touchAction = "none";
  lay();
}
function exitBreakout() {
  MG = null;
  document.body.classList.remove("mg");
  cv.style.touchAction = "";
  ov("");
  lay();
  hud();
}
function mgView() {
  const top = 30,
    s = Math.min(W / MG.ww, (H - top - 6) / MG.wh);
  return { s, ox: (W - MG.ww * s) / 2, oy: top + (H - top - 6 - MG.wh * s) / 2 };
}
function mgPointer(e) {
  const r = cv.getBoundingClientRect(),
    px = e.clientX - r.left,
    py = e.clientY - r.top;
  if (px > W - 44 && py < 30) return exitBreakout();
  mgMove(e);
  if (MG.state === "ready") mgLaunch(MG);
}
function mgMove(e) {
  if (!MG) return;
  const r = cv.getBoundingClientRect(),
    v = mgView();
  MG.paddle.target = (e.clientX - r.left - v.ox) / v.s;
}
function mgKey(e) {
  const down = e.type === "keydown";
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") MGK.left = down;
  else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") MGK.right = down;
  else if (down && (e.key === " " || e.key === "ArrowUp")) mgLaunch(MG);
  else if (down && e.key === "Escape") return exitBreakout();
  else return;
  e.preventDefault();
}
cv.addEventListener("pointermove", mgMove);
addEventListener("keyup", (e) => MG && mgKey(e));
function mgFrame(dt) {
  const M = MG;
  mgStep(M, dt, MGK);
  for (const ev of M.ev) {
    if (ev === "paddle") tone(300, 0.05, "square", 0.25);
    else if (ev === "brick") tone(500 + Math.min(M.hits, 40) * 12, 0.06, "triangle", 0.3);
    else if (ev === "lose") tone(110, 0.3, "sawtooth", 0.5);
    else if (ev === "life") tone(880, 0.15, "triangle", 0.4);
  }
  M.ev.length = 0;
  if ((M.state === "won" || M.state === "over") && !M.ended) {
    M.ended = true;
    const rec = save.mini[M.l];
    let best = false;
    if (M.state === "won" && (!rec || M.score > rec.score)) {
      save.mini[M.l] = { score: M.score, time: Math.round(M.time) };
      best = true;
      persist();
    }
    if (M.state === "won")
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.5, i * 0.12));
    const title = M.state === "won" ? "✔ Aréna vyčištěna!" : "💥 Konec hry";
    ov(`<div>${title}</div><div style="font-size:16px">Skóre: <b style="color:#3dff8f">${M.score}</b>${best ? " (nový rekord!)" : ""} · čas ${fmtTime(M.time)}</div>
     <div><button onclick="startBreakout(${M.l})">Znovu tuto arénu</button><button onclick="exitBreakout();openMinigameMenu()">Jiná aréna</button><button onclick="exitBreakout()">Zpět do hry</button></div>`);
  }
}
function mgDraw() {
  const M = MG,
    v = mgView(),
    s = v.s;
  cx.save();
  cx.clearRect(0, 0, W, H);
  cx.fillStyle = "#070a1a";
  cx.fillRect(0, 0, W, H);
  cx.translate(v.ox, v.oy);
  cx.fillStyle = "#0a1030";
  cx.fillRect(0, 0, M.ww * s, M.wh * s);
  cx.strokeStyle = "#3ff6";
  cx.lineWidth = 2;
  cx.strokeRect(0, 0, M.ww * s, M.wh * s);
  for (const br of M.bricks) {
    if (br.hp <= 0) continue;
    const x = (1 + br.x) * s,
      y = (1 + br.y) * s,
      w = br.w * s,
      h = br.h * s;
    const col = br.garage ? MG_GARAGE_COLOR : COL[br.color];
    cx.shadowColor = col;
    cx.shadowBlur = 8;
    cx.fillStyle = br.garage ? "#1a1230" : col;
    rr(x + 1, y + 1, w - 2, h - 2, s * 0.15);
    cx.fill();
    cx.shadowBlur = 0;
    cx.strokeStyle = br.garage ? col : "#fff5";
    cx.lineWidth = br.garage ? 2 : 1.5;
    cx.stroke();
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.font = `bold ${s * 0.45}px system-ui`;
    cx.fillStyle = br.garage ? col : "#071022";
    const label = br.garage ? "G" : save.cb ? SYM[br.color] : "";
    if (label) cx.fillText(label, x + w / 2, y + h / 2);
    for (let k = 0; k < br.hp; k++) {
      cx.fillStyle = br.garage ? col : "#071022";
      cx.fillRect(x + 3 + k * s * 0.22, y + h - s * 0.2, s * 0.14, s * 0.1);
    }
  }
  const p = M.paddle;
  cx.shadowColor = "#3ff";
  cx.shadowBlur = 12;
  cx.fillStyle = "#3ff";
  rr((p.x - p.w / 2) * s, p.y * s, p.w * s, MG_PH * s, s * 0.2);
  cx.fill();
  cx.fillStyle = "#fff";
  cx.beginPath();
  cx.arc(M.ball.x * s, M.ball.y * s, MG_R * s, 0, 7);
  cx.fill();
  cx.shadowBlur = 0;
  cx.restore();
  cx.fillStyle = "#e8f0ff";
  cx.font = "bold 14px system-ui";
  cx.textBaseline = "middle";
  cx.textAlign = "left";
  cx.fillText(
    `🕹 Aréna ${M.l} · skóre ${M.score} · ${"❤".repeat(M.lives)} · zbývá ${M.remaining} · ⏱ ${fmtTime(M.time)}`,
    10,
    15,
  );
  cx.textAlign = "right";
  cx.fillText("✕", W - 14, 15);
  if (M.state === "ready") {
    cx.textAlign = "center";
    cx.fillStyle = "#ffd23b";
    cx.fillText(
      "Klikni nebo stiskni mezerník: vypustit míček",
      W / 2,
      v.oy + (M.paddle.y - 2.2) * s,
    );
  }
}
