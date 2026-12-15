/* A chimney cut open: footing, firebox, damper, liner, crown and cap, with the sweep's brush. Built on the Hairline engine (js/kernel.js, MIT). */
(() => {
  const { Cam, clamp, circ, facing, fit, lerp, open, poly, proj, rrect, rings, prism, ringAt, solid, put, spring, stepS,
    mk, register, inject } = HL;
  const stage = document.getElementById("fig");
  stage.setAttribute("data-hairline", "cobb-hollow-chimney");
  inject(document);
  stage.replaceChildren(); // the HTML holds a still copy for visitors without scripts
  const svg = mk("svg", { viewBox: "0 0 300 420", "aria-hidden": "true" }, stage);
  const C = Cam(45, 0.5, 1.28);
  fit(C, [[-14, -14, -14], [114, 114, -14], [114, -14, 0], [-14, 114, 0], [0, 0, 262], [100, 100, 262]], 150, 210);
  const P = proj(C), front = facing(C);
  const part = [0, 1, 2, 3].map(() => []);
  const group = () => mk("g", {}, svg);
  const block = (g, x0, y0, x1, y1, z0, z1, fill) => {
    const s = solid(g), [o, i] = rings(x0, y0, x1, y1, 1.5, 1.2);
    put(s, prism(P, front, o, i, z0, z1)); if (fill) s.sil.style.fill = fill;
    return s;
  };
  // brickwork: courses with staggered joints on one inside face
  const bricks = (g, at, z0, z1) => {
    let d = "";
    for (let z = z0, row = 0; z < z1; z += 13, row++) {
      d += open([at(0, z), at(1, z)]);
      for (let u = row % 2 ? 0.125 : 0.25; u < 1; u += 0.25) d += open([at(u, z), at(u, Math.min(z + 13, z1))]);
    }
    const p = mk("path", { d }, g); p.style.cssText = "fill:none;stroke:#a5563f;stroke-width:1";
  };
  const base = group(), walls = group();
  block(base, -14, -14, 114, 114, -14, 0);
  block(walls, 0, 0, 14, 100, 0, 210, "#4a241b"); bricks(walls, (u, z) => P(14, 14 + u * 86, z), 0, 210);
  block(walls, 16, 0, 100, 14, 0, 210, "#3a1c15"); bricks(walls, (u, z) => P(16 + u * 84, 14, z), 0, 210);
  // 3 firebox: a lintel and an opening with a grate
  const fire = group();
  part[3].push(block(fire, 14, 14, 96, 30, 46, 58, "#6b3424").sil);
  const arch = mk("path", { d: poly([P(30, 14, 0), P(30, 14, 30), P(55, 14, 44), P(80, 14, 30), P(80, 14, 0)]) }, fire);
  arch.style.fill = "#0d0a09"; part[3].push(arch);
  for (let k = 0; k < 4; k++) part[3].push(mk("path", { class: "nf", d: open([P(34 + k * 13, 24, 8), P(34 + k * 13, 62, 8)]) }, fire));
  // 2 damper: a hinged plate across the throat
  const damper = group();
  const plate = mk("path", { d: poly([P(20, 20, 74), P(88, 20, 74), P(88, 78, 62), P(20, 78, 62)]) }, damper);
  plate.style.fill = "#5b4438"; part[2].push(plate);
  part[2].push(mk("path", { class: "nf", d: open([P(54, 78, 62), P(54, 92, 50)]) }, damper));
  // 1 flue liner: stacked clay tiles
  const liner = group();
  for (let z = 80; z < 200; z += 30) {
    const [o, i] = rings(26, 26, 84, 84, 8, 5);
    const s = solid(liner); put(s, prism(P, front, o, i, z, z + 27)); s.sil.style.fill = "#8a5a3c"; s.sil.style.fillOpacity = ".55"; part[1].push(s.sil);
  }
  // the brush and its rods, inside the flue
  const rod = mk("path", { class: "nf" }, svg);
  const disc = [0, 1, 2].map(() => mk("path", { class: "nf" }, svg));
  const bristles = mk("path", { class: "nf" }, svg);
  const cx = 55, cy = 55;
  const moved = circ(24, 40).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
  // 0 crown and cap
  const top = group();
  part[0].push(block(top, -8, -8, 108, 14, 210, 222, "#8d8578").sil, block(top, -8, 16, 14, 108, 210, 222, "#8d8578").sil);
  [[8, 8], [92, 8], [8, 92]].forEach(([x, y]) => part[0].push(mk("path", { class: "nf", d: open([P(x, y, 222), P(x, y, 248)]) }, top)));
  const lid = mk("path", { class: "nf", d: poly([P(-4, -4, 248), P(104, -4, 248), P(104, 104, 248), P(-4, 104, 248)]) }, top);
  const peak = mk("path", { class: "nf", d: open([P(-4, -4, 248), P(50, 50, 266), P(104, 104, 248)]) + open([P(104, -4, 248), P(50, 50, 266), P(-4, 104, 248)]) }, top);
  part[0].push(lid, peak);

  const light = (i) => part.forEach((els, k) => els.forEach((el) => { el.style.stroke = k === i ? "#ffb08a" : ""; el.style.strokeWidth = k === i ? "2.8" : ""; }));
  const stops = [214, 140, 70, 22];
  const z = spring(stops[0], { k: 60, c: 14 });
  let drawn;
  function draw() {
    const at = clamp(z.x, 18, 226);
    if (drawn === at) return; drawn = at;
    rod.setAttribute("d", open([P(cx, cy, at), P(cx, cy, 300)]));
    disc.forEach((el, k) => el.setAttribute("d", open(ringAt(P, moved, at + (k - 1) * 7)) + "Z"));
    bristles.setAttribute("d", moved.filter((_, k) => k % 2 === 0).map((q) => open([P(cx, cy, at), P((q.u - cx) * 1.3 + cx, (q.v - cy) * 1.3 + cy, at)])).join(""));
  }
  [rod, bristles, ...disc].forEach((el) => { el.style.stroke = "#f4ead8"; });
  disc[1].style.strokeWidth = "2.6";
  light(0); draw();
  const loop = register(stage, (dt) => { const moving = stepS(z, dt); draw(); return moving; });
  // The page drives it: the brush starts at the crown and reaches the firebox with the last finding.
  window.brushAt = (p) => {
    const i = Math.min(3, Math.floor(clamp(p, 0, 1) * 4));
    z.t = lerp(stops[0], stops[3], clamp(p, 0, 1)); light(i); loop.wake();
  };
})();
