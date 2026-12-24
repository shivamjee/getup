/**
 * Rail: a freestanding clothes rail with bare hangers. The hanger under the
 * pointer lifts off the bar and turns to face you; the others slide aside,
 * staggered outwards from it on the 700ms lift curve. The slider is how far
 * they make room.
 *
 * Discrete items along one bar: tweens, a stagger by distance, and a hit test
 * on the hangers' resting places, which never move.
 */
const { Cam, clamp, facing, fit, hull, open, poly, proj, rad, ringAt, rings, prism, rrect, seg, tdone, tset, tval, tween, disposer, mk, place, pointer, put, reflect, register, solid } = HL;

const L = 132, D = 34, H = 104, N = 6, X = [20, 34, 56, 72, 92, 114], TURN = [-8, 5, -14, 4, 10, -5];
const W = 21, DROP = 17, NECK = 7, LIFT = 11;

/** One hanger, in its own upright plane: hook, neck and shoulders, as points [across, up] from the bar. */
const HOOK = Array.from({ length: 13 }, (_, k) => { const a = rad(-20 + k * 19); return [Math.cos(a) * 3, 1.2 + Math.sin(a) * 3]; });
const BODY = [[-W, -NECK - DROP], [-W + 1, -NECK - DROP + 2.6], [-2, -NECK], [0, -NECK + 0.8], [2, -NECK], [W - 1, -NECK - DROP + 2.6], [W, -NECK - DROP], [W - 1.6, -NECK - DROP - 1.6], [-W + 1.6, -NECK - DROP - 1.6]];
const HOLE = [[-W + 6, -NECK - DROP + 1.6], [0, -NECK - 3], [W - 6, -NECK - DROP + 1.6]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let room = value;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-6, -D / 2, 0], [L + 6, D / 2, 0], [-6, D / 2, 0], [L + 6, -D / 2, 0], [0, 0, H + LIFT], [L, 0, H + LIFT]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // the far foot and post, then the bar and its hangers, then the near foot and post
  const foot = (x) => { const [ring, inner] = rings(x - 4, -D / 2, x + 4, D / 2, 4, 1.2); return { ring, paths: prism(P, front, ring, inner, 0, 4) }; };
  const post = (x) => prism(P, front, rrect(x - 1.7, -1.7, x + 1.7, 1.7, 1.7, 4), rrect(x - 1, -1, x + 1, 1, 1, 4), 4, H - 1);
  const far = foot(0), near = foot(L);
  reflect(svg, g, P, front, far.ring, 0, 12); reflect(svg, g, P, front, near.ring, 0, 12);
  put(solid(g), far.paths); put(solid(g), post(0));
  mk("path", { d: seg(P(3, 0, 12), P(L - 3, 0, 12)), class: "nf lo" }, g);
  const tube = (r) => Array.from({ length: 12 }, (_, k) => [Math.cos(rad(k * 30)) * r, Math.sin(rad(k * 30)) * r]);
  mk("path", { d: poly(hull(tube(1.8).flatMap(([y, z]) => [P(-4, y, H + z), P(L + 4, y, H + z)]))), class: "sil" }, g);
  mk("path", { d: seg(P(-2, 0, H + 1), P(L + 2, 0, H + 1)), class: "nf lo" }, g);

  const items = X.map((x, i) => {
    const grp = mk("g", {}, g);
    return { x, body: mk("path", { class: i === 2 ? "sil hi" : "sil" }, grp), hole: mk("path", { class: "nf lo" }, grp), hook: mk("path", { class: "nf" + (i === 2 ? " hi" : "") }, grp), at: tween(x), turn: tween(TURN[i]), z: tween(0) };
  });
  put(solid(g), near.paths); put(solid(g), post(L));
  for (const x of [0, L]) { const cap = mk("circle", { r: 1.6, class: "dot off" }, g); place(cap, P(x, 0, H + 2.4)); }

  function draw(it, x, turn, z) {
    const c = Math.cos(rad(turn)), s = Math.sin(rad(turn)), at = ([u, v]) => P(x + u * s, u * c, H + v + z);
    it.body.setAttribute("d", poly(BODY.map(at)));
    it.hole.setAttribute("d", poly(HOLE.map(at)));
    it.hook.setAttribute("d", open([...HOOK.map(at), at([0, -NECK + 0.8])]));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const it of items) { draw(it, tval(it.at, now), tval(it.turn, now), tval(it.z, now)); if (!tdone(it.at, now) || !tdone(it.turn, now) || !tdone(it.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // The hanger whose resting centre is nearest, within the band the hangers fill.
  const spots = X.map((x) => P(x, 0, H - NECK - DROP / 2));
  function hit([px, py]) {
    let best = -1, d = 30;
    spots.forEach(([sx, sy], i) => { const e = Math.hypot(px - sx, (py - sy) * 0.5); if (e < d) { d = e; best = i; } });
    return best;
  }
  let act = -1;
  function choose(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    items.forEach((it, i) => {
      const wait = Math.abs(i - from) * 40, side = Math.sign(i - a), push = a < 0 || i === a ? 0 : side * room * (1 - (Math.abs(i - a) - 1) * 0.3);
      tset(it.at, clamp(X[i] + push, 8, L - 8), now, wait); tset(it.turn, a < 0 ? TURN[i] : i === a ? -45 : TURN[i] + side * 6, now, wait); tset(it.z, i === a ? LIFT : 0, now, wait);
      it.body.classList.toggle("hi", a < 0 ? i === 2 : i === a); it.hook.classList.toggle("hi", a < 0 ? i === 2 : i === a);
    });
    read.textContent = a < 0 ? "rest" : String(a + 1).padStart(2, "0");
    B.wake();
  }
  bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { room = v; }, destroy: bag.dispose };
}

hairline({
  name: "rail",
  means: "A clothes rail with bare hangers: the one you point at lifts and turns to face you, and the rest make room.",
  rules: [1, 2, 5, 8],
  range: [2, 8, 13],
  tour: [[150, 105], [215, 130], [270, 160], null],
  mount,
});
