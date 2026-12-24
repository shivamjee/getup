/** Cutting pieces out of a photo and measuring them, all on this device.
 *  Assumes a plain sheet: fits its color and lighting from the photo's edges, then keeps whatever differs.
 *  ponytail: color difference only. Busy backgrounds come back whole; swap in a segmentation model if that is common. */
import type { Fit } from './tags.ts';

type Blob8 = { n: number; x0: number; y0: number; x1: number; y1: number; edge: boolean };
export type Cutter = { L: Int32Array; list: Blob8[]; w: number; h: number; groups: number[][] };
export type Photo = { src: HTMLCanvasElement; cutter: Cutter | null };

const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = (c: HTMLCanvasElement) => { const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; return g; };

export async function load(f: Blob, max = 2000) {
  const bm = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(bm.width, bm.height)), c = canvas(bm.width * k, bm.height * k);
  pen(c).drawImage(bm, 0, 0, c.width, c.height); bm.close();
  return c;
}

/** The pieces in a photo, `'cut'` when it is already cut out, or null when the background is not plain enough. */
export function split(src: HTMLCanvasElement): Cutter | 'cut' | null {
  const W = src.width, H = src.height, k = Math.min(1, 440 / Math.max(W, H)), c0 = canvas(W * k, H * k), w = c0.width, h = c0.height, n = w * h;
  const s = pen(c0); s.drawImage(src, 0, 0, w, h);
  const p = s.getImageData(0, 0, w, h).data;
  let clear = 0;
  for (let i = 3; i < p.length; i += 4) if (p[i] < 128) clear++;
  if (clear > n * 0.04) return 'cut';
  const F = [0, 1, 2].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) { const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2]; F[0][i] = 0.3 * r + 0.59 * g + 0.11 * b; F[1][i] = r - g; F[2][i] = (r + g) / 2 - b; }
  const m = Math.max(3, Math.round(Math.min(w, h) * 0.03)), edge: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < m || y < m || x >= w - m || y >= h - m) edge.push(y * w + x);
  const med = F.map(f => { const a = edge.map(i => f[i]).sort((a, b) => a - b); return a[a.length >> 1]; });
  let C = med.map(v => [v, 0, 0]), keep = edge, rms = 0;
  const at = (c: number[], i: number) => c[0] + c[1] * ((i % w) / w - 0.5) + c[2] * (((i / w) | 0) / h - 0.5);
  for (let t = 0; t < 4; t++) {
    const lim = t ? Math.max(12, 3 * rms) : 34;
    keep = edge.filter(i => F.every((f, c) => Math.abs(f[i] - at(C[c], i)) < lim));
    if (keep.length < edge.length * 0.5) return null;
    C = F.map(f => plane(keep, f, w, h));
    rms = Math.sqrt(keep.reduce((a, i) => a + (F[0][i] - at(C[0], i)) ** 2, 0) / keep.length);
  }
  if (rms > 16) return null;
  const D = new Float32Array(n);
  let M = new Uint8Array(n);
  // A little darker counts less, so soft shadows drop out.
  for (let i = 0; i < n; i++) { const bg = at(C[0], i), l = F[0][i] - bg; D[i] = Math.hypot(l * (l < 0 && l > -0.33 * bg ? 0.4 : 0.9), F[1][i] - at(C[1], i), F[2][i] - at(C[2], i)); }
  const ed = edge.map(i => D[i]).filter(v => v < 40).sort((a, b) => a - b), T = Math.max(15, 3.2 * rms, 1.35 * (ed[(ed.length * 0.96) | 0] || 0)); // creases along the edge raise the bar
  for (let i = 0; i < n; i++) M[i] = D[i] > T ? 1 : 0;
  const grow = (a: Uint8Array, v: number) => {
    const o = a.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (a[i] !== v && ((x && a[i - 1] === v) || (x < w - 1 && a[i + 1] === v) || (y && a[i - w] === v) || (y < h - 1 && a[i + w] === v))) o[i] = v; }
    return o;
  };
  M = grow(grow(M, 0), 1); M = grow(grow(grow(grow(M, 1), 1), 0), 0);
  const holes = label(M, 0, w, h);
  holes.list.forEach((c, j) => { if (!c.edge && c.n < n * 0.004) for (let i = 0; i < n; i++) if (holes.L[i] === j + 1) M[i] = 1; });
  const { L, list } = label(M, 1, w, h);
  const big = list.map((c, j) => ({ ...c, id: j + 1, col: [0, 0, 0] })).filter(c => c.n > n * 0.0022);
  if (!big.length || big.reduce((a, c) => a + c.n, 0) > n * 0.9) return null;
  for (const c of big) for (let i = 0; i < n; i++) if (L[i] === c.id) F.forEach((f, q) => (c.col[q] += f[i] / c.n));
  // Two alike shapes side by side are a pair of shoes.
  const groups: number[][] = [], used = new Set<object>();
  for (const a of big) {
    if (used.has(a)) continue;
    used.add(a);
    const g = [a.id];
    const b = big.find(b => !used.has(b) && Math.max(a.n, b.n) / Math.min(a.n, b.n) < 1.3 && Math.max(a.n, b.n) < n * 0.06 && Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1) < w * 0.06
      && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.6 * Math.min(a.y1 - a.y0, b.y1 - b.y0) && Math.hypot(...a.col.map((v, q) => v - b.col[q])) < 16);
    if (b) { used.add(b); g.push(b.id); }
    groups.push(g);
  }
  return { L, list, w, h, groups };
}

/** Least squares for v = a + b·x + c·y. */
function plane(I: number[], f: Float32Array, w: number, h: number) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0];
  for (const i of I) { const v = [1, (i % w) / w - 0.5, ((i / w) | 0) / h - 0.5]; for (let r = 0; r < 3; r++) { B[r] += v[r] * f[i]; for (let c = 0; c < 3; c++) A[r][c] += v[r] * v[c]; } }
  for (let i = 0; i < 3; i++) for (let r = 0; r < 3; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = 0; c < 3; c++) A[r][c] -= q * A[i][c]; B[r] -= q * B[i]; }
  return B.map((b, i) => b / A[i][i]);
}

/** Connected regions of value `v`. */
function label(M: Uint8Array, v: number, w: number, h: number) {
  const L = new Int32Array(w * h), list: Blob8[] = [], st: number[] = [];
  for (let s = 0; s < L.length; s++) {
    if (M[s] !== v || L[s]) continue;
    const c: Blob8 = { n: 0, x0: w, y0: h, x1: 0, y1: 0, edge: false }, id = list.push(c);
    L[s] = id; st.push(s);
    while (st.length) {
      const i = st.pop()!, x = i % w, y = (i / w) | 0;
      c.n++; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y);
      if (!x || !y || x === w - 1 || y === h - 1) c.edge = true;
      for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, y > 0], [i + w, y < h - 1]] as [number, boolean][]) if (ok && M[j] === v && !L[j]) { L[j] = id; st.push(j); }
    }
  }
  return { L, list };
}

export function cut({ src, cutter: z }: Photo, ids: number[]) {
  if (!z) { const k = Math.min(1, 1000 / Math.max(src.width, src.height)), out = canvas(src.width * k, src.height * k); pen(out).drawImage(src, 0, 0, out.width, out.height); return out; }
  const b = ids.map(i => z.list[i - 1]), lo = (f: (c: Blob8) => number) => Math.max(0, Math.min(...b.map(f)) - 2);
  const x0 = lo(c => c.x0), y0 = lo(c => c.y0), x1 = Math.min(z.w, Math.max(...b.map(c => c.x1)) + 3), y1 = Math.min(z.h, Math.max(...b.map(c => c.y1)) + 3), mw = x1 - x0, mh = y1 - y0;
  const mask = canvas(mw, mh), mc = pen(mask), d = mc.createImageData(mw, mh), set = new Set(ids);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (set.has(z.L[(y + y0) * z.w + x + x0])) d.data[(y * mw + x) * 4 + 3] = 255;
  mc.putImageData(d, 0, 0);
  const r = src.width / z.w, k = Math.min(1, 1000 / (Math.max(mw, mh) * r)), out = canvas(mw * r * k, mh * r * k), g = pen(out);
  g.drawImage(mask, 0, 0, out.width, out.height); g.globalCompositeOperation = 'source-in';
  g.drawImage(src, x0 * r, y0 * r, mw * r, mh * r, 0, 0, out.width, out.height);
  return out;
}

export const biggest = (z: Cutter) => z.groups.map(g => [g, g.reduce((a, x) => a + z.list[x - 1].n, 0)] as const).sort((a, b) => b[1] - a[1])[0][0];

/** A box Claude drew, as fractions of the photo, with a little room around it. */
export function crop(c: HTMLCanvasElement, box: unknown) {
  let [x0, y0, x1, y1] = Array.isArray(box) && box.length === 4 ? box.map(v => Math.min(1, Math.max(0, +v || 0))) : [0, 0, 1, 1];
  if (x1 - x0 < 0.03 || y1 - y0 < 0.03) [x0, y0, x1, y1] = [0, 0, 1, 1];
  x0 = Math.max(0, x0 - 0.02); y0 = Math.max(0, y0 - 0.02); x1 = Math.min(1, x1 + 0.02); y1 = Math.min(1, y1 + 0.02);
  const o = canvas((x1 - x0) * c.width, (y1 - y0) * c.height);
  pen(o).drawImage(c, -x0 * c.width, -y0 * c.height);
  return o;
}

/** The picture on a flat color, for formats and readers that have no transparency. */
export function flatten(c: HTMLCanvasElement, fill: string, max = Infinity) {
  const k = Math.min(1, max / Math.max(c.width, c.height)), o = canvas(c.width * k, c.height * k), g = pen(o);
  g.fillStyle = fill; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0, o.width, o.height);
  return o;
}
export const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no({ code: 'image' })), type, q));

export const goodFit = (m: any): Fit | null => (m && ['a', 't', 'b', 'l', 'r', 'body', 'sh', 'waist', 'mid'].every(k => Number.isFinite(m[k])) && m.a > 0.05 && m.body > 0.05 && m.waist > 0.05 && m.b > m.t && m.r > m.l ? m : null);

/** Where the body of a cut-out sits, as fractions of its picture. */
export function measure(im: HTMLCanvasElement | HTMLImageElement): Fit | null {
  const w = 160, h = Math.max(1, Math.round((w * im.height) / im.width)), c = canvas(w, h), g = pen(c);
  g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, on = (x: number, y: number) => d[(y * w + x) * 4 + 3] > 110;
  const span = (y: number) => { let l = 0, r = w - 1; while (l < w && !on(l, y)) l++; while (r > l && !on(r, y)) r--; return l < w ? [l, r + 1] : null; };
  const rows = Array.from({ length: h }, (_, y) => span(y)), full = rows.filter(x => !!x);
  if (full.length < 4) return null;
  const t = rows.findIndex(Boolean), b = rows.findLastIndex(Boolean), H = b - t, wide = (y: number) => (rows[y] ? rows[y][1] - rows[y][0] : 0);
  // Body width: the solid run through the middle low down, where sleeves hang free of it.
  const run = (y: number) => { let l = w >> 1, r = l; while (l > 0 && on(l - 1, y)) l--; while (r < w && on(r, y)) r++; return r - l; }, low: number[] = [];
  for (let y = t + Math.floor(H * 0.6); y < t + H * 0.95; y++) low.push(run(y));
  low.sort((x, y) => x - y);
  const body = low[Math.floor(low.length * 0.3)] || Math.max(...full.map(x => x[1] - x[0])); // trousers have a gap in the middle
  let sh = t;
  while (sh < b && wide(sh) < body * 0.82) sh++;
  const top = rows[t + Math.round(H * 0.03)] || full[0], n = (v: number) => Math.round(v * 1e3) / 1e3;
  return goodFit({ a: n(h / w), t: n(t / h), b: n((b + 1) / h), l: n(Math.min(...full.map(x => x[0])) / w), r: n(Math.max(...full.map(x => x[1])) / w), body: n(body / w), sh: n(sh / h), waist: n((top[1] - top[0]) / w), mid: n((top[0] + top[1]) / 2 / w) });
}
