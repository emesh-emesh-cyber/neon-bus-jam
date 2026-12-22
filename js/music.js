// Oslavná písnička: vlastní krátká skladba (C dur, 132 tepů za minutu) zahraná syntezátorem prohlížeče.
const NOTE_SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteHz(n) {
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  const semi = NOTE_SEMI[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}
// Hlavní melodie po taktech (4 doby): [nota, délka v dobách]; "-" je pauza.
const TUNE_LEAD = [
  [
    ["C5", 0.5],
    ["E5", 0.5],
    ["G5", 0.5],
    ["E5", 0.5],
    ["C6", 1],
    ["G5", 1],
  ],
  [
    ["B5", 0.5],
    ["G5", 0.5],
    ["D5", 0.5],
    ["G5", 0.5],
    ["B5", 1],
    ["D6", 1],
  ],
  [
    ["A5", 0.5],
    ["C6", 0.5],
    ["E6", 0.5],
    ["C6", 0.5],
    ["A5", 1],
    ["E5", 1],
  ],
  [
    ["F5", 0.5],
    ["A5", 0.5],
    ["C6", 0.5],
    ["A5", 0.5],
    ["F5", 1],
    ["A5", 1],
  ],
  [
    ["E6", 0.5],
    ["D6", 0.5],
    ["C6", 0.5],
    ["B5", 0.5],
    ["C6", 1],
    ["G5", 1],
  ],
  [
    ["D6", 0.5],
    ["B5", 0.5],
    ["G5", 0.5],
    ["B5", 0.5],
    ["D6", 2],
  ],
  [
    ["C6", 1],
    ["A5", 1],
    ["B5", 1],
    ["G5", 1],
  ],
  [["C6", 4]],
];
// Akord každého taktu: [basa na 1. a 3. dobu, basa na 2. a 4. dobu, tercie arpeggia: 3 tóny]
const TUNE_CHORDS = [
  ["C3", "G3", ["C4", "E4", "G4"]],
  ["G2", "D3", ["G3", "B3", "D4"]],
  ["A2", "E3", ["A3", "C4", "E4"]],
  ["F2", "C3", ["F3", "A3", "C4"]],
  ["C3", "G3", ["C4", "E4", "G4"]],
  ["G2", "D3", ["G3", "B3", "D4"]],
  ["F2", "C3", ["F3", "A3", "C4"]],
  ["C3", "G3", ["C4", "E4", "G4"]],
];
// Naplánuje celou skladbu na ctx od času t0, vrátí délku v sekundách a počet not.
function scheduleTune(ctx, dest, t0) {
  const beat = 60 / 132;
  let count = 0;
  const play = (hz, startBeat, durBeat, type, vol) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      st = t0 + startBeat * beat,
      d = durBeat * beat;
    o.type = type;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, st);
    g.gain.linearRampToValueAtTime(vol, st + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, st + d);
    o.connect(g);
    g.connect(dest);
    o.start(st);
    o.stop(st + d + 0.05);
    count++;
  };
  // Úvod (4 doby): stoupající arpeggio a akord.
  ["C4", "E4", "G4", "C5", "E5", "G5"].forEach((n, i) =>
    play(noteHz(n), i * 0.25, 0.4, "square", 0.1),
  );
  play(noteHz("C6"), 1.5, 2.2, "square", 0.1);
  ["C4", "G4", "C5", "E5"].forEach((n) => play(noteHz(n), 1.5, 2.4, "triangle", 0.08));
  // Hlavní téma (8 taktů), začíná po úvodu.
  const start = 4;
  TUNE_LEAD.forEach((bar, bi) => {
    let t = start + bi * 4;
    for (const [n, len] of bar) {
      if (n !== "-") play(noteHz(n), t, len * 0.95, "square", 0.085);
      t += len;
    }
    const [b1, b2, arp] = TUNE_CHORDS[bi];
    for (let k = 0; k < 4; k++)
      play(noteHz(k % 2 ? b2 : b1), start + bi * 4 + k, 0.9, "triangle", 0.16);
    if (bi < 7)
      for (let k = 0; k < 8; k++)
        play(noteHz(arp[[0, 1, 2, 1][k % 4]]), start + bi * 4 + k * 0.5, 0.45, "triangle", 0.05);
  });
  // Závěrečný akord.
  ["E5", "G5", "C5"].forEach((n) => play(noteHz(n), start + 28, 3.8, "triangle", 0.07));
  return { seconds: (start + 32) * beat, notes: count };
}
function playFanfare() {
  if (!AC || mute) return 0;
  return scheduleTune(AC, mg, AC.currentTime + 0.05).seconds;
}
