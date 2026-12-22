// Oslavná písnička: kontrola skladby bez zvukové karty (falešný AudioContext zaznamenává noty).
const path = require("path");
const { loadGame } = require("./harness");
let bad = 0;
const check = (ok, m) => {
  if (!ok) {
    bad++;
    console.log("SELHÁNÍ:", m);
  } else console.log("ok:", m);
};
(async () => {
  const g = await loadGame(path.resolve(__dirname, "..", "index.html"));
  const notes = [];
  const ctx = {
    createOscillator: () => ({
      frequency: { value: 0 },
      type: "",
      connect() {},
      start(t) {
        this.t = t;
        notes.push(this);
      },
      stop(t) {
        this.end = t;
      },
    }),
    createGain: () => ({
      gain: {
        setValueAtTime() {},
        linearRampToValueAtTime() {},
        exponentialRampToValueAtTime() {},
      },
      connect() {},
    }),
  };
  const noteHz = g.get("noteHz"),
    schedule = g.get("scheduleTune");
  check(
    Math.abs(noteHz("A4") - 440) < 1e-6 && Math.abs(noteHz("C5") - 523.2511) < 0.01,
    "noteHz: A4 = 440 Hz, C5 = 523,25 Hz",
  );
  const r = schedule(ctx, {}, 10);
  check(r.notes === notes.length && r.notes > 120, `počet not: ${r.notes}`);
  check(r.seconds > 12 && r.seconds < 25, `délka ${r.seconds.toFixed(1)} s`);
  check(
    notes.every((n) => n.frequency.value > 60 && n.frequency.value < 2000 && Number.isFinite(n.t)),
    "všechny frekvence a časy jsou platné",
  );
  check(
    notes.every((n) => n.t >= 10 && n.end <= 10 + r.seconds + 0.2),
    "všechny noty zní uvnitř skladby",
  );
  console.log(bad ? "SELHÁNÍ: " + bad : "OK: písnička je v pořádku");
  process.exit(bad ? 1 : 0);
})();
