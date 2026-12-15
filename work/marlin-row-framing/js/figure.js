/* A frame taken apart: backing, print, mat, moulding. Built on the Hairline engine (js/kernel.js, MIT). */
(() => {
  const { Cam, clamp, facing, fit, lerp, poly, proj, rrect, rings, prism, ringAt, solid, put, spring, stepS,
    mk, register, inject, reducedMotion } = HL;
  const stage = document.getElementById("fig");
  stage.setAttribute("data-hairline", "marlin-row-framing");
  inject(document);
  stage.replaceChildren(); // the HTML holds a still copy for visitors without scripts
  const svg = mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  const W = 150, H = 190, GAP_MIN = 2, GAP_MAX = 52;
  const C = Cam(45, 0.5, 1.08);
  fit(C, [[0, 0, 0], [W, H, 0], [W, 0, 0], [0, H, 0], [0, 0, GAP_MAX * 3 + 14], [W, H, GAP_MAX * 3]], 200, 166);
  const P = proj(C), front = facing(C);
  const ring = (i, r = 2) => rrect(i, i, W - i, H - i, r, 4);
  const layers = [0, 1, 2, 3].map(() => mk("g", {}, svg));

  // 0 backing board
  const back = solid(layers[0]); const [bo, bi] = rings(0, 0, W, H, 3, 2);
  // 1 the print, with a stitched house
  const print = mk("path", { class: "sil" }, layers[1]);
  // 2 mat and 3 moulding, each with a window
  const mat = mk("path", { class: "sil", "fill-rule": "evenodd" }, layers[2]);
  const bevel = mk("path", { class: "nf lo" }, layers[2]);
  const side = mk("path", { class: "sil", "fill-rule": "evenodd" }, layers[3]);
  const lip = mk("path", { class: "sil", "fill-rule": "evenodd" }, layers[3]);
  const groove = mk("path", { class: "nf lo" }, layers[3]);
  const at = (i, z, r) => poly(ringAt(P, ring(i, r), z));
  // The same house as the sampler in the hero, lying flat on the print: red roof, blue walls, green door and ground.
  const COLORS = ["#8c2f24", "#2c5168", "#3c6b45"];
  const stitches = COLORS.map((c) => { const p = mk("path", {}, layers[1]); p.style.cssText = `fill:none;stroke:${c};stroke-width:2.4`; return p; });
  const CELLS = [[], [], []];
  for (let r = 0; r < 6; r++) for (let k = -r; k <= r; k++) if ((k + r) % 1 === 0) CELLS[0].push([75 + k * 8, 48 + r * 9]);
  for (let j = 0; j < 6; j++) { CELLS[1].push([43, 102 + j * 9], [107, 102 + j * 9]); }
  for (let k = -3; k <= 3; k++) CELLS[1].push([75 + k * 9, 147]);
  for (let j = 0; j < 4; j++) CELLS[2].push([70, 120 + j * 9], [80, 120 + j * 9]);
  for (let k = -5; k <= 5; k++) CELLS[2].push([75 + k * 9, 158]);
  const crosses = (cells, z) => cells.map(([x, y]) => { const s = 3.6, q = (u, v) => P(u, v, z).join(" ");
    return `M${q(x - s, y - s)}L${q(x + s, y + s)}M${q(x + s, y - s)}L${q(x - s, y + s)}`; }).join("");
  const gap = spring(GAP_MIN + 10);
  let active = 3, drawn;
  function draw() {
    const g = clamp(gap.x, GAP_MIN, GAP_MAX);
    if (drawn === g) return; drawn = g;
    put(back, prism(P, front, bo, bi, 0, 5));
    print.setAttribute("d", at(10, 5 + g));
    stitches.forEach((el, i) => el.setAttribute("d", crosses(CELLS[i], 5 + g)));
    mat.setAttribute("d", at(6, 6 + g * 2) + at(32, 6 + g * 2));
    bevel.setAttribute("d", at(36, 6 + g * 2));
    const z = 7 + g * 3;
    side.setAttribute("d", at(0, z, 3) + at(18, z, 1));
    lip.setAttribute("d", at(0, z + 12, 3) + at(18, z + 12, 1));
    groove.setAttribute("d", at(9, z + 12));
  }
  // Each layer has its own material. The one being talked about is outlined in brass
  // and the layers above it turn faint, so it can always be seen.
  [[back.sil, "#b9935f"], [back.cr, "none"], [print, "#f1e8d0"], [mat, "#fbf9f2"], [side, "#2b1d12"], [lip, "#4a3320"]].forEach(([el, c]) => { el.style.fill = c; });
  const marks = [[back.sil], [print], [mat], [lip, side]];
  const light = (i) => {
    active = i;
    marks.forEach((els, k) => els.forEach((el) => { el.style.stroke = k === i ? "#c8962f" : ""; el.style.strokeWidth = k === i ? "3.2" : ""; }));
    layers.forEach((el, k) => { el.style.transition = "opacity .4s"; el.style.opacity = k > i ? "0.16" : "1"; });
  };
  light(3); draw();
  const loop = register(stage, (dt) => { const moving = stepS(gap, dt); draw(); return moving; });
  // The page drives it: open at the top of the section, closed at the bottom.
  window.frameAt = (p, i) => { gap.t = p > 0.86 ? 3 : lerp(GAP_MAX, 30, clamp(p / 0.75, 0, 1)); light(i); loop.wake(); };
  if (reducedMotion()) { gap.t = 40; light(3); loop.wake(); }
})();
