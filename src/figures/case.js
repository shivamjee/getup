/**
 * Case: a suitcase lying open a crack. The lid follows the pointer's height,
 * and what is inside, three folded piles, rises as it opens. The slider is how
 * far the lid can go, in degrees.
 *
 * One continuous input, so one spring drives everything: the lid's angle.
 */
const { Cam, clamp, facing, fit, hull, lerp, open, poly, proj, prism, rad, ringAt, rings, rrect, run, seg, spring, stepS, disposer, mk, pointer, put, reflect, register, solid } = HL;

const W = 104, D = 74, B = 22, T = 13, R = 10, IN = 4, REST = 16;
const PILES = [[8, 8, 48, 36, 12], [54, 8, 96, 30, 8], [8, 42, 40, 66, 7], [48, 37, 96, 66, 14]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let far = value;
  const C = Cam(45, 0.5, 1.7);
  const lidAt = (deg) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return (u, v, z) => [u, v * c - z * s, B + v * s + z * c]; };
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], lidAt(104)(0, D, T), lidAt(104)(W, D, T)], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [outer, crease] = rings(0, 0, W, D, R, 1.4), inner = rrect(IN, IN, W - IN, D - IN, R - IN, 6);
  reflect(svg, g, P, front, outer, 0, 14);
  put(solid(g), prism(P, front, outer, crease, 0, B));
  mk("path", { d: poly(ringAt(P, inner, B)), class: "" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), B - 7)), class: "nf lo" }, g);

  // folded piles: hidden by the near wall until the lid is up
  const piles = PILES.map(([x0, y0, x1, y1, h]) => { const [ring, inn] = rings(x0, y0, x1, y1, 4, 1.2); return { ring, inn, h, el: solid(g), fold: mk("path", { class: "nf lo" }, g), mid: [x0, x1, (y0 + y1) / 2] }; });
  // the near wall again, painted over the piles so they sit inside
  const byX = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());
  const lip = byX(ringAt(P, run(inner, front), B)), rim = byX(ringAt(P, run(outer, front), B)), base = byX(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...lip, rim[rim.length - 1], ...base.slice().reverse(), rim[0]]), class: "fo" }, g);
  mk("path", { d: open(lip), class: "nf" }, g); mk("path", { d: open(rim), class: "nf lo" }, g);
  mk("path", { d: open([rim[0], ...base, rim[rim.length - 1]]), class: "nf sil" }, g);
  // handle and two catches on the side that faces you
  mk("path", { d: open([P(W / 2 - 13, D, 11), P(W / 2 - 13, D + 5, 11), P(W / 2 + 13, D + 5, 11), P(W / 2 + 13, D, 11)]), class: "nf" }, g);
  for (const x of [20, W - 20]) mk("path", { d: poly(rrect(x - 4, B - 8, x + 4, B - 2, 1.4, 4).map((q) => P(q.u, D, q.v))), class: "nf lo" }, g);

  const lid = { back: mk("path", { class: "sil hi" }, g), face: mk("path", { class: "" }, g), strap: mk("path", { class: "nf lo" }, g) };
  const skin = rrect(IN, IN, W - IN, D - IN, R - IN, 6);
  const sp = spring(REST);
  let drawn = NaN;
  function draw(deg) {
    const at = lidAt(deg), q = (ring, z) => ring.map((s) => P(...at(s.u, s.v, z)));
    lid.back.setAttribute("d", poly(hull(q(outer, 0).concat(q(outer, T)))));
    // past the edge-on angle you see into the lid; before it, its top
    const inside = deg > 63;
    lid.face.setAttribute("d", poly(q(inside ? skin : crease, inside ? 0 : T)));
    lid.strap.setAttribute("d", inside ? seg(P(...at(W * 0.32, IN, 0)), P(...at(W * 0.32, D - IN, 0))) + seg(P(...at(W * 0.68, IN, 0)), P(...at(W * 0.68, D - IN, 0))) : seg(P(...at(W * 0.24, 2, T)), P(...at(W * 0.24, D - 2, T))) + seg(P(...at(W * 0.76, 2, T)), P(...at(W * 0.76, D - 2, T))));
    const up = clamp((deg - 30) / 70, 0, 1);
    for (const p of piles) {
      const z0 = lerp(4, 11, up), z1 = z0 + p.h;
      put(p.el, prism(P, front, p.ring, p.inn, z0, z1));
      p.fold.setAttribute("d", seg(P(p.mid[0] + 3, p.mid[2], z1), P(p.mid[1] - 3, p.mid[2], z1)));
    }
  }
  const K = register(stage, (dt) => { const moving = stepS(sp, dt); if (sp.x !== drawn) { drawn = sp.x; draw(drawn); } return moving; });
  bag.add(K.unregister);
  const aim = (t) => { sp.t = t; read.textContent = t === REST ? "rest" : Math.round(t) + "°"; K.wake(); };
  bag.add(pointer(stage, { move: ([, y]) => aim(lerp(far, REST, clamp((y - 90) / 150, 0, 1))), leave: () => aim(REST) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { far = v; }, destroy: bag.dispose };
}

hairline({
  name: "case",
  means: "A suitcase left open a crack: move up and the lid lifts to show what is folded inside.",
  rules: [3, 5, 6, 8],
  range: [70, 92, 104],
  tour: [[200, 200], [200, 90], [230, 140], null],
  mount,
});
