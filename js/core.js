const $ = (id) => document.getElementById(id),
  cv = $("c"),
  cx = cv.getContext("2d");
const COL = ["#ff3b5c", "#3ba7ff", "#3dff8f", "#ffd23b", "#c35bff", "#ff8a3b"],
  DV = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] },
  ANG = { U: 0, R: Math.PI / 2, D: Math.PI, L: -Math.PI / 2 },
  CAP = { 2: 5, 3: 12, 4: 40 },
  MAXL = 50;
const BASE_EVICT = 160,
  BASE_VIP = 260,
  BASE_SHUF = 110,
  PRICE_STEP = 1.1;
const MAX_EVICT_OWNED = 2,
  MAX_VIP_OWNED = 1;
let S,
  W,
  H,
  cs,
  gx,
  gy,
  roadH,
  roadY,
  bufH,
  slotH,
  slotYc,
  su,
  yB,
  yBay,
  rl,
  idc = 0;
const DAY_MS = 24 * 60 * 60 * 1000;
let save = {
  lvl: 1,
  max: 1,
  pts: 0,
  evictTok: 0,
  vipCard: 0,
  bought: { shuf: 0, evict: 0, vip: 0 },
  best: {},
  designs: {},
  attempts: {},
  lastSessionAt: 0,
};
try {
  const raw = JSON.parse(localStorage.getItem("nbj") || "{}");
  Object.assign(save, raw);
  if (!save.best || typeof save.best != "object") save.best = {};
  if (!save.designs || typeof save.designs != "object") save.designs = {};
  if (!save.attempts || typeof save.attempts != "object") save.attempts = {};
  if (!save.bought || typeof save.bought != "object") save.bought = { shuf: 0, evict: 0, vip: 0 };
  save.bought.shuf = Math.max(0, save.bought.shuf | 0);
  save.bought.evict = Math.max(0, save.bought.evict | 0);
  save.bought.vip = Math.max(0, save.bought.vip | 0);
  save.evictTok = Math.min(MAX_EVICT_OWNED, Math.max(0, save.evictTok | 0));
  save.vipCard = Math.min(MAX_VIP_OWNED, Math.max(0, save.vipCard | 0));
  save.lastSessionAt = Number(save.lastSessionAt) || 0;
} catch (e) {}
const persist = () => {
  try {
    save.lastSessionAt = Date.now();
    localStorage.setItem("nbj", JSON.stringify(save));
  } catch (e) {}
};
const itemPrice = (base, count) => Math.round(base * Math.pow(PRICE_STEP, count));
const getPrice = (kind) =>
  kind === "shuf"
    ? itemPrice(BASE_SHUF, save.bought.shuf)
    : kind === "evict"
      ? itemPrice(BASE_EVICT, save.bought.evict)
      : itemPrice(BASE_VIP, save.bought.vip);
const norm = (a) => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};
function rng(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
