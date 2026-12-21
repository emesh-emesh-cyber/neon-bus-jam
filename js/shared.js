// Sdílené konstanty a pomocné funkce. Načítá je hra i Web Worker (bez přístupu k DOM).
const DV = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] },
  ANG = { U: 0, R: Math.PI / 2, D: Math.PI, L: -Math.PI / 2 },
  CAP = { 2: 5, 3: 12, 4: 40 };
const DAILY_LEVEL = 51; // pomocné číslo levelu pro denní výzvu (mimo kampaň 1-50)
const isBossLevel = (l) => l % 10 === 0 || l > 50;
let idc = 0;
function rng(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
