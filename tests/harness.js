// Načte hru (index.html + skripty v něm uvedené) do Node bez prohlížeče.
const fs = require("fs"),
  vm = require("vm"),
  path = require("path");
function dummy() {
  return new Proxy(function () {}, {
    get: (t, k) =>
      k === Symbol.toPrimitive
        ? () => 0
        : k === "getBoundingClientRect"
          ? () => ({ width: 900, height: 700, left: 0, top: 0 })
          : k === "getContext"
            ? () => dummy()
            : dummy(),
    apply: () => dummy(),
    set: () => true,
  });
}
async function loadGame(indexPath, fixedTime) {
  const dir = path.dirname(indexPath);
  const html = fs.readFileSync(indexPath, "utf8");
  const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  const codes = srcs.length
    ? srcs.map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
    : [html.match(/<script>([\s\S]*)<\/script>/)[1]];
  const ctx = vm.createContext({
    document: {
      getElementById: () => dummy(),
      documentElement: dummy(),
      fullscreenElement: null,
      body: { classList: { add() {}, remove() {} } },
    },
    localStorage: { getItem: () => null, setItem() {} },
    devicePixelRatio: 1,
    addEventListener() {},
    requestAnimationFrame() {},
    setTimeout,
    clearTimeout,
    console,
  });
  if (fixedTime) vm.runInContext("Date.now=()=>" + fixedTime, ctx);
  codes.forEach((c, i) => new vm.Script(c, { filename: srcs[i] || "inline" }).runInContext(ctx));
  await new Promise((r) => setTimeout(r, 300));
  return { get: (n) => vm.runInContext(n, ctx), ctx };
}
module.exports = { loadGame };
