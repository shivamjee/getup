/** Rules for what makes an outfit, how the pieces hang together, and swapping one for the next. Pure, so it is tested. */
import { suitsBy, tabOf, type Cat, type Item, useOf } from './tags.ts';

export const MAX: Record<Cat, number> = { outer: 1, layer: 1, top: 2, bottom: 1, dress: 1, shoes: 1, extra: 2 };
export const SLOTS: [Cat, string][] = [['outer', 'Jacket'], ['layer', 'Layer'], ['top', 'Top'], ['bottom', 'Bottoms'], ['dress', 'Dress'], ['shoes', 'Shoes'], ['extra', 'Extra']];
const has = (l: Item[], c: Cat) => l.some(i => i.cat === c);
export const dressed = (l: Item[]) => has(l, 'dress') || ((has(l, 'top') || has(l, 'layer')) && has(l, 'bottom'));

export type Get = (id: string) => Item | undefined;

/** Keeps an outfit wearable: one of each, no dress with bottoms, and one warm layer unless `both` says it is cold. */
export function tidy(ids: string[], get: Get, both = true, keep: string[] = []) {
  const n: Partial<Record<Cat, number>> = {}, out: string[] = [], sweat = ids.some(id => get(id)?.type === 'sweatshirt');
  for (const id of new Set(ids)) {
    const c = get(id)?.cat;
    if (!c || (!both && sweat && (c === 'layer' || c === 'outer') && !keep.includes(id)) || (n[c] || 0) >= MAX[c] || (c === 'bottom' && n.dress) || (c === 'dress' && n.bottom)
      || (!both && ((c === 'layer' && n.outer) || (c === 'outer' && n.layer)))) continue;
    n[c] = (n[c] || 0) + 1; out.push(id);
  }
  return out;
}

/** What can go in a slot, in an order that does not change while you swipe. `null` is "nothing here". */
export function choices(items: Item[], slot: Cat, occ: string, current: string | null): (string | null)[] {
  const l = items.filter(i => i.cat === slot).sort(suitsBy(useOf(occ))).map(i => i.id);
  return (slot === 'top' || slot === 'bottom') && current ? l : [null, ...l];
}

/** Puts `id` in a slot (or empties it) and keeps the rest of the outfit wearable. `spare` supplies the half a dress leaves missing. */
export function put(ids: string[], slot: Cat, id: string | null, get: Get, spare: Item[] = []) {
  const cur = ids.find(x => get(x)?.cat === slot);
  let out = cur ? ids.flatMap(x => (x === cur ? (id ? [id] : []) : [x])) : id ? [...ids, id] : [...ids];
  const drop = (...c: Cat[]) => { out = out.filter(x => !c.includes(get(x)!.cat)); };
  if (id && slot === 'dress') drop('top', 'bottom');
  if (id && (slot === 'top' || slot === 'bottom')) {
    drop('dress');
    const other = slot === 'top' ? 'bottom' : 'top';
    if (cur === undefined && !out.some(x => get(x)?.cat === other)) { const s = spare.find(i => i.cat === other); if (s) out.push(s.id); }
  }
  if (!id && slot === 'dress') for (const c of ['top', 'bottom'] as const) { const s = spare.find(i => i.cat === c); if (s) out.push(s.id); }
  return [...new Set(out)];
}

/** Something to start swiping from before Claude has picked: the first top, bottoms and shoes that suit the occasion. */
export function starter(items: Item[], occ: string) {
  const l = [...items].sort(suitsBy(useOf(occ)));
  const one = (c: Cat) => l.find(i => i.cat === c)?.id, two = [one('top') || one('layer'), one('bottom')];
  return [...(two[0] && two[1] ? two : [one('dress') || two[0] || two[1]]), one('shoes')].filter((x): x is string => !!x);
}

/* ---------- Hanging the clothes, in centimeters ----------
   Tops hang from the shoulders (y = 0), bottoms from the waist. x = 0 is the middle of the body.
   ponytail: typical sizes per type, not the wearer's own. Add measurements to You if that matters. */
const WIDE: Record<string, number> = { jersey: 62, shirt: 56, blouse: 52, sweater: 57, sweatshirt: 59, hoodie: 60, jacket: 60, puffer: 62, rainjacket: 60, blazer: 56 };
const WAIST = 47;
const Z: Cat[] = ['bottom', 'shoes', 'dress', 'top', 'layer', 'outer', 'extra'];
/** What the stage shows. The top leaves room for a hood. `.stage` in app.css repeats w and h. */
export const FRAME = { x: -58, y: -36, w: 116, h: 204 };
/** One garment in place. `clip` is the share of each side hidden (sleeves inside a jacket); `open` hangs it unzipped; `boxed` has no measured outline. */
export type Hung = { i: Item; x: number; y: number; w: number; h: number; clip: number; open: boolean; boxed: boolean };

export function hang(l: Item[]): Hung[] {
  const at = (i: Item) => Z.indexOf(i.cat), inner = has(l, 'top') || has(l, 'dress');
  const opens = (i: Item) => i.cat === 'outer' || (i.cat === 'layer' && /\bzip\b/i.test(i.name) && !/quarter|half/i.test(i.name));
  let floor = WAIST + 98, extras = 0;
  return [...l].sort((a, b) => at(a) - at(b)).map(i => {
    const m = i.crop ? null : i.m;
    let w: number, h: number, x: number, y: number, clip = 0;
    if (!m) {
      [x, y, w, h] = { outer: [-31, -6, 62, 74], layer: [-28, -4, 56, 68], top: [-26, -2, 52, 60], bottom: [-20, WAIST + 4, 40, 92], dress: [-27, -4, 54, 112], shoes: [-18, floor, 36, 17], extra: [32, 62 + 28 * extras, 24, 24] }[i.cat] as [number, number, number, number];
      if (i.cat === 'extra') extras++;
      if (i.cat === 'bottom') floor = y + h + (tabOf(i.type) === 'pants' ? -3 : 16);
      return { i, x, y, w, h, clip, open: false, boxed: true };
    }
    if (i.cat === 'bottom') { w = Math.min(41 / m.waist, 104 / (m.a * (m.b - m.t))); h = w * m.a; x = -m.mid * w; y = WAIST - m.t * h; floor = y + m.b * h + (tabOf(i.type) === 'pants' ? -5 : 16); }
    else if (i.cat === 'dress') { h = 108 / (m.b - m.t); w = h / m.a; x = -w / 2; y = -6 - m.t * h; if (!has(l, 'bottom')) floor = y + m.b * h + (i.type === 'dress' ? 10 : -5); }
    else if (i.cat === 'shoes') { w = 36 / (m.r - m.l); h = w * m.a; x = (-(m.l + m.r) / 2) * w; y = floor - m.t * h; }
    else if (i.cat === 'extra') { h = 24 / Math.max(m.b - m.t, (m.r - m.l) / m.a); w = h / m.a; x = 32 - m.l * w; y = 62 + 28 * extras++ - m.t * h; }
    else {
      const c = WIDE[i.type] || 54;
      w = c / m.body; h = w * m.a; x = -w / 2; y = -m.sh * h;
      if (l.some(j => at(j) > at(i) && (j.cat === 'layer' || j.cat === 'outer'))) clip = Math.max(0, 0.5 - (c / 2 - 5) / w);
    }
    return { i, x, y, w, h, clip, open: opens(i) && inner, boxed: false };
  });
}

/** The outfit laid out on a table: every piece whole, none covering another. Two columns, layers and tops across from what goes with them. */
export function spread(l: Item[]): Hung[] {
  const of = (...c: Cat[]) => c.flatMap(k => l.filter(i => i.cat === k)), under = has(l, 'top') || has(l, 'dress'), over: Cat | null = !under ? null : has(l, 'outer') ? 'outer' : has(l, 'layer') ? 'layer' : null;
  const cols = over ? [of(over, 'bottom'), [...of('layer', 'top', 'dress', 'shoes', 'extra').filter(i => i.cat !== over)]] : [of('outer', 'layer', 'top', 'dress', ...(has(l, 'dress') ? [] : ['shoes' as Cat])), of('bottom', ...(has(l, 'dress') ? ['shoes' as Cat] : []), 'extra')];
  const full = cols.filter(c => c.length), cw = FRAME.w / full.length, share: Record<Cat, number> = { outer: 5, layer: 5, top: 5, bottom: 6, dress: 8, shoes: 2.6, extra: 2.4 };
  return full.flatMap((col, n) => {
    const all = col.reduce((a, i) => a + share[i.cat], 0); let y = FRAME.y;
    return col.map((i): Hung => {
      const m = i.crop ? null : i.m, box = m || { a: 1.2, t: 0, b: 1, l: 0, r: 1 }, ch = (FRAME.h * share[i.cat]) / all, mid = y + ch / 2; y += ch;
      const seen = Math.min(cw - 6, 72, ((ch - 6) * (box.r - box.l)) / ((box.b - box.t) * box.a)), w = seen / (box.r - box.l), h = w * box.a;
      return { i, w, h, x: FRAME.x + cw * (n + 0.5) - ((box.l + box.r) / 2) * w, y: mid - ((box.t + box.b) / 2) * h, clip: 0, open: false, boxed: !m };
    });
  });
}

/** Which slot a finger is on. The gap down the front of an open jacket belongs to what is under it. */
export function slotAt(hung: Hung[], cx: number, cy: number): Cat | null {
  for (const p of [...hung].reverse()) {
    const m = p.boxed ? null : p.i.m, l = p.x + (m ? m.l : 0) * p.w, r = p.x + (m ? m.r : 1) * p.w, t = p.y + (m ? m.t : 0) * p.h, b = p.y + (m ? m.b : 1) * p.h;
    if (cx < l || cx > r || cy < t || cy > b || (p.open && Math.abs(cx) < 7)) continue;
    return p.i.cat;
  }
  return null;
}
