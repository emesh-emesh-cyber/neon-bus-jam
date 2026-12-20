// Web Worker: generuje a ověřuje levely mimo hlavní vlákno.
importScripts("shared.js", "solver.js", "generator.js");
onmessage = async (e) => {
  const { id, l, seed } = e.data;
  try {
    const snap = await createFreshDesign(l, (m) => postMessage({ id, progress: m }), seed);
    postMessage({ id, snap });
  } catch (err) {
    postMessage({ id, error: String(err) });
  }
};
