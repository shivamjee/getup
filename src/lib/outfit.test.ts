import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAME, choices, dressed, hang, put, slotAt, spread, starter, tidy } from './outfit.ts';
import { clean, find, index, suits, useOf, type Item } from './tags.ts';

const m = { a: 1, t: 0.05, b: 0.95, l: 0.05, r: 0.95, body: 0.6, sh: 0.1, waist: 0.5, mid: 0.5 };
const mk = (id: string, type: string, uses: string[], more = {}): Item => { const t = clean({ name: id, type, uses, color: 'Blue', ...more }); return { ...t, id, img: id, sample: false, crop: false, m, added: 0, words: index(t) }; };
const L = [mk('bomber', 'jacket', ['Office']), mk('tee', 'tee', ['Gym']), mk('oxford', 'shirt', ['Office']), mk('jeans', 'jeans', ['Office']), mk('slip', 'dress', ['Party']), mk('loafers', 'loafers', ['Office'])];
const get = (id: string) => L.find(i => i.id === id), all = (ids: string[]) => ids.map(i => get(i)!);

test('a swipe replaces only its own slot', () => assert.deepEqual(put(['bomber', 'tee', 'jeans'], 'top', 'oxford', get), ['bomber', 'oxford', 'jeans']));
test('a slot can be emptied', () => assert.deepEqual(put(['bomber', 'tee', 'jeans'], 'outer', null, get), ['tee', 'jeans']));
test('a dress replaces top and bottoms, and both come back', () => {
  const d = put(['tee', 'jeans', 'loafers'], 'dress', 'slip', get, L);
  assert.deepEqual(d, ['loafers', 'slip']);
  assert.ok(dressed(all(put(d, 'top', 'oxford', get, L))));
  assert.ok(dressed(all(put(d, 'dress', null, get, L))));
});
test('choices keep their order while you swipe, and best-suited come first', () => {
  assert.deepEqual(choices(L, 'top', 'Office', 'tee'), choices(L, 'top', 'Office', 'oxford'));
  assert.equal(choices(L, 'top', 'Office', 'tee')[0], 'oxford');
  assert.equal(choices(L, 'outer', 'Office', null)[0], null);
});
test('starter is always wearable', () => { for (const o of ['Office', 'Gym', 'Moon landing']) assert.ok(dressed(all(starter(L, o)))); assert.deepEqual(starter([], 'Office'), []); });
test('tidy never pairs a dress with bottoms', () => assert.deepEqual(tidy(['slip', 'jeans', 'gone'], get), ['slip']));
test('the open front of a jacket reaches the shirt', () => { const h = hang(all(['bomber', 'oxford', 'jeans'])); assert.equal(slotAt(h, 0, 20), 'top'); assert.equal(slotAt(h, 20, 20), 'outer'); assert.equal(slotAt(h, 10, 100), 'bottom'); });
test('cropped or unmeasured pieces still get a place', () => { for (const h of hang(L.map(i => ({ ...i, m: null })))) assert.ok([h.x, h.y, h.w, h.h].every(Number.isFinite)); });
test('search', () => { assert.equal(useOf('grocery run'), 'Errands'); assert.deepEqual(find(L, 'blue jeans').map(i => i.id), ['jeans']); assert.equal(suits(L, 'Office').length, 4); });
test('a hood stays on the stage', () => { const h = hang([mk('parka', 'puffer', [], { m }), mk('jeans2', 'jeans', [])].map(i => (i.cat === 'outer' ? { ...i, m: { ...m, a: 1.02, sh: 0.31, body: 0.55, t: 0 } } : i))); assert.ok(h.every(p => p.y >= FRAME.y && p.y + p.h * 0.95 <= FRAME.y + FRAME.h)); });
test('laid flat, every piece is whole, on the stage and clear of the others', () => {
  const box = (p: ReturnType<typeof spread>[number]) => [p.x + 0.05 * p.w, p.x + 0.95 * p.w, p.y + 0.05 * p.h, p.y + 0.95 * p.h];
  for (const ids of [['bomber', 'tee', 'jeans', 'loafers'], ['tee', 'jeans'], ['slip', 'loafers'], ['bomber', 'slip', 'loafers'], ['jeans']]) {
    const l = spread(all(ids)), b = l.map(box);
    assert.equal(l.length, ids.length);
    for (const [x0, x1, y0, y1] of b) assert.ok(x0 >= FRAME.x && x1 <= FRAME.x + FRAME.w && y0 >= FRAME.y && y1 <= FRAME.y + FRAME.h);
    b.forEach((p, i) => b.slice(i + 1).forEach(q => assert.ok(p[1] <= q[0] || q[1] <= p[0] || p[3] <= q[2] || q[3] <= p[2])));
  }
});
