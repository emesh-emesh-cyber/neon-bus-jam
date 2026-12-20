/* ---- kreslení ---- */
function rr(x, y, w, h, r) {
  cx.beginPath();
  cx.roundRect(x, y, w, h, r);
}
function dv(v, x, y, ang, u, al = 1, lab = "") {
  const isSec = !!v.secret;
  const L = v.len * u,
    w = u * 0.76,
    col = isSec ? "#4a5568" : COL[v.color];
  cx.save();
  cx.globalAlpha = al;
  cx.translate(x, y);
  cx.rotate(ang);
  cx.fillStyle = "#0006";
  rr(-w * 0.42 + 2, -L / 2 + 3, w * 0.84, L, u * 0.14);
  cx.fill();
  cx.fillStyle = col;
  cx.shadowColor = isSec ? "#94a3b8" : col;
  cx.shadowBlur = isSec ? 4 : 8;
  rr(-w * 0.42, -L / 2, w * 0.84, L, u * 0.14);
  cx.fill();
  cx.shadowBlur = 0;
  cx.strokeStyle = "#fff5";
  cx.lineWidth = 1.5;
  rr(-w * 0.42, -L / 2, w * 0.84, L, u * 0.14);
  cx.stroke();
  cx.fillStyle = "#101838";
  rr(-w * 0.38, -L / 2 + u * 0.1, w * 0.76, u * 0.26, u * 0.08);
  cx.fill();
  rr(-w * 0.36, L / 2 - u * 0.3, w * 0.72, u * 0.18, u * 0.06);
  cx.fill();
  const rl = L - u * 0.9;
  if (rl > 0) {
    cx.fillStyle = "#0005";
    rr(-w * 0.34, -L / 2 + u * 0.42, w * 0.68, rl, u * 0.1);
    cx.fill();
    cx.fillStyle = col;
    for (let k = 1; k < v.len - 1; k++)
      cx.fillRect(-w * 0.34, -L / 2 + u * 0.42 + (k * rl) / (v.len - 1) - 1, w * 0.68, 2);
  }
  cx.fillStyle = "#fff";
  cx.fillRect(-w * 0.42, -L / 2, w * 0.22, u * 0.07);
  cx.fillRect(w * 0.2, -L / 2, w * 0.22, u * 0.07);
  cx.fillStyle = "#f22";
  cx.fillRect(-w * 0.42, L / 2 - u * 0.07, w * 0.22, u * 0.07);
  cx.fillRect(w * 0.2, L / 2 - u * 0.07, w * 0.22, u * 0.07);
  if (v.turn && Math.floor(S.t * 7) % 2 === 0) {
    const sx = v.turn > 0 ? w / 2 - u * 0.14 : -w / 2;
    cx.fillStyle = "#ffb800";
    cx.shadowColor = "#ffb800";
    cx.shadowBlur = 10;
    cx.fillRect(sx, -L / 2 + u * 0.06, u * 0.14, u * 0.16);
    cx.fillRect(sx, L / 2 - u * 0.22, u * 0.14, u * 0.16);
    cx.shadowBlur = 0;
  }
  if (v.door > 0.02 && v.st != "leave") {
    const dw = Math.max(2, u * 0.08);
    cx.save();
    cx.globalAlpha = Math.min(1, v.door * 1.4);
    cx.translate(-w / 2, -L / 2 + u * 0.45);
    cx.rotate(v.door * 1.15);
    cx.fillStyle = "#fff";
    cx.fillRect(-dw / 2, 0, dw, u * 0.45);
    cx.restore();
  }
  const ay = -L * 0.2,
    ar = u * 0.22;
  cx.fillStyle = "#fff";
  cx.strokeStyle = "#000a";
  cx.lineWidth = 2;
  cx.beginPath();
  cx.moveTo(0, ay - ar);
  cx.lineTo(ar * 0.85, ay + ar * 0.5);
  cx.lineTo(0, ay + ar * 0.1);
  cx.lineTo(-ar * 0.85, ay + ar * 0.5);
  cx.closePath();
  cx.stroke();
  cx.fill();
  cx.restore();
  cx.save();
  cx.globalAlpha = al;
  const txt = save.cb && !v.secret ? SYM[v.color] + lab : lab;
  cx.font = `bold ${u * (txt.length > 3 ? 0.28 : 0.34)}px system-ui`;
  cx.textAlign = "center";
  cx.textBaseline = "middle";
  cx.lineWidth = 3;
  cx.strokeStyle = "#000c";
  cx.strokeText(txt, x, y);
  cx.fillStyle = "#fff";
  cx.fillText(txt, x, y);
  cx.restore();
}
function dp(x, y, c, s, bob) {
  cx.fillStyle = COL[c];
  cx.shadowColor = COL[c];
  cx.shadowBlur = 6;
  cx.beginPath();
  cx.arc(x, y - s * 0.22 + bob, s * 0.15, 0, 7);
  cx.fill();
  rr(x - s * 0.17, y - s * 0.05 + bob, s * 0.34, s * 0.32, s * 0.1);
  cx.fill();
  cx.shadowBlur = 0;
  if (save.cb) {
    cx.font = `bold ${s * 0.3}px system-ui`;
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.lineWidth = 2;
    cx.strokeStyle = "#000c";
    cx.strokeText(SYM[c], x, y + s * 0.11 + bob);
    cx.fillStyle = "#fff";
    cx.fillText(SYM[c], x, y + s * 0.11 + bob);
  }
}
function draw() {
  cx.save();
  cx.clearRect(0, 0, W, H);
  if (S.sshake > 0) {
    const m = S.sshake * 9;
    cx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  const lR = W - rl,
    bY = gy + S.rows * cs + cs * 0.9,
    rt = roadY - roadH / 2,
    ix = rl + cs * 0.5,
    iy = rt + roadH,
    iw = lR - rl - cs,
    ih = bY - cs * 0.5 - iy;
  cx.fillStyle = "#2e3760";
  cx.fillRect(0, rt, W, roadH);
  cx.fillRect(rl - cs * 0.5, rt, lR - rl + cs, bY + cs * 0.5 - rt);
  cx.fillStyle = "#0a1030";
  cx.fillRect(ix, iy, iw, ih);
  cx.strokeStyle = "#1f5a32";
  cx.lineWidth = cs * 0.4;
  cx.strokeRect(ix + cs * 0.2, iy + cs * 0.2, iw - cs * 0.4, ih - cs * 0.4);
  cx.fillStyle = "#2e3760";
  cx.fillRect(rl, gy, gx - rl, S.rows * cs);
  cx.fillRect(gx + S.cols * cs, gy, lR - gx - S.cols * cs, S.rows * cs);
  cx.fillRect(gx, iy, S.cols * cs, gy - iy);
  cx.fillRect(gx, gy + S.rows * cs, S.cols * cs, bY - gy - S.rows * cs);
  cx.fillStyle = "#0a1030";
  cx.fillRect(gx, gy, S.cols * cs, S.rows * cs);
  cx.strokeStyle = "#1a2a6a";
  cx.lineWidth = 1;
  cx.beginPath();
  for (let i = 0; i <= S.cols; i++) {
    cx.moveTo(gx + i * cs, gy);
    cx.lineTo(gx + i * cs, gy + S.rows * cs);
  }
  for (let i = 0; i <= S.rows; i++) {
    cx.moveTo(gx, gy + i * cs);
    cx.lineTo(gx + S.cols * cs, gy + i * cs);
  }
  cx.stroke();
  cx.strokeStyle = "#ffd23b88";
  cx.lineWidth = 2;
  cx.strokeRect(gx, gy, S.cols * cs, S.rows * cs);
  for (let i = 0; i < nSlots(); i++) {
    const w = slotW(),
      x0 = slotX(i) - w / 2,
      y0 = yBay,
      h = cs * 1.2,
      isVip = i === 4,
      locked = isVip && !S.vipUnlocked;
    cx.fillStyle = isVip ? (locked ? "#140d24" : "#1e1142") : "#0c1236";
    cx.fillRect(x0, y0, w, h);
    cx.strokeStyle =
      S.evictMode && S.slots[i] && S.slots[i].st == "slot"
        ? "#3dff8f"
        : isVip
          ? locked
            ? "#c35bff55"
            : "#c35bff"
          : "#fff9";
    cx.setLineDash([8, 6]);
    cx.lineWidth = S.evictMode && S.slots[i] && S.slots[i].st == "slot" ? 3 : 2;
    cx.beginPath();
    cx.moveTo(x0, y0 + h);
    cx.lineTo(x0, y0);
    cx.lineTo(x0 + w, y0);
    cx.lineTo(x0 + w, y0 + h);
    cx.stroke();
    cx.setLineDash([]);
    for (let k = 0; k < w / 12; k++) {
      cx.fillStyle = k % 2 ? "#111" : isVip ? (locked ? "#553377" : "#c35bff") : "#ffd23b";
      cx.fillRect(x0 + k * 12, y0, Math.min(12, w - k * 12), 6);
    }
    cx.fillStyle = isVip ? (locked ? "#c35bff88" : "#e2a8ff") : "#ffffff55";
    cx.font = "bold 12px system-ui";
    cx.textAlign = "left";
    cx.fillText(
      isVip
        ? locked
          ? save.vipCard > 0
            ? "🔒 VIP (klikni · karta)"
            : "🔒 VIP (zamčeno)"
          : "VIP"
        : "P" + (i + 1),
      x0 + 6,
      y0 + h - 6,
    );
  }
  function drawGarage(g) {
    const x = gx + g.x * cs,
      y = gy + g.y * cs;
    cx.fillStyle = "#1a1230";
    cx.strokeStyle = "#ff9f3b";
    cx.lineWidth = 2;
    rr(x + 2, y + 2, cs - 4, cs - 4, cs * 0.15);
    cx.fill();
    cx.stroke();
    cx.save();
    cx.translate(x + cs / 2, y + cs / 2);
    cx.rotate(ANG[g.dir]);
    cx.fillStyle = "#ff9f3b99";
    cx.beginPath();
    cx.moveTo(0, -cs * 0.35);
    cx.lineTo(cs * 0.26, -cs * 0.08);
    cx.lineTo(-cs * 0.26, -cs * 0.08);
    cx.fill();
    cx.restore();
    cx.fillStyle = "#ffb35c";
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.font = `bold ${cs * 0.3}px system-ui`;
    cx.fillText(g.q.length, x + cs / 2, y + cs * 0.55);
    cx.font = `${cs * 0.15}px system-ui`;
    cx.fillText("GARÁŽ", x + cs / 2, y + cs * 0.82);
  }
  for (const g of S.gs) drawGarage(g);
  const vs = [...S.vs].sort((a, b) => (a.st == "grid" ? 0 : 1) - (b.st == "grid" ? 0 : 1));
  for (const v of vs) {
    if (v.st == "grid") {
      let [x, y] = vctr(v);
      if (v.bump) {
        const t = v.bump.t,
          e = t < 0.5 ? t * 2 : (1 - t) * 2,
          o = v.bump.dist * e * e * (3 - 2 * e);
        x += DV[v.dir][0] * o;
        y += DV[v.dir][1] * o;
      }
      if (v.shake > 0) {
        x += (Math.random() - 0.5) * cs * 0.12;
        y += (Math.random() - 0.5) * cs * 0.12;
      }
      const gv = () => dv(v, x, y, ANG[v.dir], cs, 1, v.secret ? "?" : "" + v.cap);
      if (v.em < 1) {
        const e = 1 - (1 - v.em) * (1 - v.em),
          s = v.len * cs * (1 - e);
        x -= DV[v.dir][0] * s;
        y -= DV[v.dir][1] * s;
        if (v.gx != null) {
          const c0 = gx + (v.gx + 0.5) * cs,
            c1 = gy + (v.gy + 0.5) * cs,
            B = 2e4;
          cx.save();
          cx.beginPath();
          if (v.dir == "R") cx.rect(c0, -B, B, 2 * B);
          else if (v.dir == "L") cx.rect(c0 - B, -B, B, 2 * B);
          else if (v.dir == "D") cx.rect(-B, c1, 2 * B, B);
          else cx.rect(-B, c1 - B, 2 * B, B);
          cx.clip();
          gv();
          cx.restore();
        } else gv();
      } else gv();
    } else
      dv(
        v,
        v.x,
        v.y,
        v.ang,
        v.u || su,
        1,
        v.st == "moving" || v.st == "returning" ? "" + v.cap : v.boarded + "/" + v.cap,
      );
  }
  for (const g of S.gs) drawGarage(g);
  const q = S.queue;
  cx.strokeStyle = "#33ffff66";
  cx.lineWidth = 1.5;
  rr(qx0() - 4, by() - bw() * 0.5, 6 * bw() + 8, bw() + 2, 10);
  cx.stroke();
  for (let i = Math.min(15, q.length - 1); i >= 0; i--) {
    cx.globalAlpha = i < 6 ? 1 : 0.75;
    dp(q[i].x, q[i].y, q[i].c, i < 6 ? bw() : bw() * 0.72, 0);
  }
  cx.globalAlpha = 1;
  if (q.length > 16) {
    cx.fillStyle = "#e8f0ff";
    cx.font = "bold 14px system-ui";
    cx.textAlign = "left";
    cx.textBaseline = "middle";
    cx.fillText("+" + (q.length - 16), bx(15) + qw() * 0.7, by());
  }
  cx.fillStyle = "#ffffff55";
  cx.font = "10px system-ui";
  cx.textAlign = "center";
  cx.textBaseline = "alphabetic";
  cx.fillText("BUFFER (nastoupí kdokoli)", qx0() + 3 * bw(), bufH - 2);
  for (const p of S.walkers) dp(p.x, p.y, p.c, bw(), Math.sin(S.t * 16) * 2);
  for (const p of S.parts) {
    cx.globalAlpha = Math.max(0, p.l / 0.6);
    cx.fillStyle = p.c;
    cx.fillRect(p.x, p.y, 3, 3);
  }
  for (const f of S.floats) {
    cx.globalAlpha = Math.max(0, f.l / f.max);
    cx.font = "bold 15px system-ui";
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.lineWidth = 3;
    cx.strokeStyle = "#000c";
    cx.strokeText(f.t, f.x, f.y);
    cx.fillStyle = f.c;
    cx.fillText(f.t, f.x, f.y);
  }
  if (S.hintMode && S.hintMoves && S.hintMoves.length && S.state == "play") {
    const m = occ();
    const maxDots = Math.min(3, S.hintMoves.length);
    for (let hi = maxDots - 1; hi >= 0; hi--) {
      const mv = S.hintMoves[hi];
      const v = m.get(mv.hx + "," + mv.hy);
      if (!v || v.st != "grid") continue;
      const [vx, vy] = vctr(v);
      const isFirst = hi === 0;
      const pulse = 0.5 + 0.5 * Math.sin(S.t * 6.5);
      cx.save();
      if (isFirst) {
        cx.strokeStyle = "#3dff8f";
        cx.lineWidth = 3 + pulse * 2.5;
        cx.shadowColor = "#3dff8f";
        cx.shadowBlur = 16;
        cx.beginPath();
        cx.arc(vx, vy, cs * (0.42 + pulse * 0.18), 0, Math.PI * 2);
        cx.stroke();
        cx.fillStyle = "#3dff8f";
        cx.beginPath();
        cx.arc(vx, vy, cs * 0.24, 0, Math.PI * 2);
        cx.fill();
        cx.shadowBlur = 0;
        cx.fillStyle = "#07101d";
        cx.font = `bold ${Math.max(11, cs * 0.26)}px system-ui`;
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText("1", vx, vy + 0.5);
      } else {
        cx.globalAlpha = 0.82 - hi * 0.18;
        cx.fillStyle = hi === 1 ? "#ffd23b" : "#3ba7ff";
        cx.shadowColor = cx.fillStyle;
        cx.shadowBlur = 8;
        cx.beginPath();
        cx.arc(vx, vy, cs * 0.19, 0, Math.PI * 2);
        cx.fill();
        cx.shadowBlur = 0;
        cx.fillStyle = "#07101d";
        cx.font = `bold ${Math.max(10, cs * 0.22)}px system-ui`;
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText(String(hi + 1), vx, vy + 0.5);
      }
      cx.restore();
    }
  }
  cx.globalAlpha = 1;
  cx.restore();
}
