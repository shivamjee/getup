/** Everything saved, kept live from the artifact's private storage, and the only place that writes to it. */
import { useSyncExternalStore } from 'react';
import { clean, index, own, type Item } from './tags.ts';
import { goodFit, measure } from './photo.ts';

/** `feel` and `feelHi` are what the low and high feel like. `wind` is in mph with F, km/h with C, and missing on weather saved before wind was looked up. */
export type Weather = { lo: number; hi: number; feel?: number | null; feelHi?: number | null; wind?: number | null; rain: boolean; text: string; url: string; unit: string; city: string; hand?: boolean };
/** `from` is what Claude first chose, kept so wearing it can note what was changed. */
export type Pick = { ids: string[]; title: string; why: Record<string, string>; tried?: string[]; from?: string[] };
export type Day = { wx?: Weather; picks?: Record<string, Pick> };
export type Look = { id: string; ids: string[]; occ: string; title: string; note: string; img: string; liked: boolean; worn: string[]; at: number };
export type Trip = { id: string; place: string; from: string; n: number; pack: string[]; days: { label: string; when: string; ids: string[] }[]; also: string[]; tip: string; wx: Weather | null; packed: Record<string, boolean>; at: number };
export type Profile = { city?: string; unit?: string; looks?: string; style?: string; days?: string; dress?: string; temp?: string; never?: string; occ: string[]; done?: boolean; step?: number };
export type Notes = { text?: Record<string, string>; at?: number; edited?: number };
export type State = { status: 'loading' | 'slow' | 'ready' | 'failed'; items: Item[]; prof: Profile; notes: Notes; looks: Look[]; days: Record<string, Day>; events: { occ: string; text: string; at: number }[]; trips: Trip[] };

let S: State = { status: 'loading', items: [], prof: { occ: [] }, notes: {}, looks: [], days: {}, events: [], trips: [] };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => { S = { ...S, ...p }; subs.forEach(f => f()); };
export const state = () => S;
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => void subs.delete(f)), state);

export const claude = (): any => (window as any).claude;
let db: any = null, assets: any = null;

const str = (v: unknown) => (typeof v === 'string' ? v : ''), arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
export const blob = (id: string) => (/^[\w-]{4,80}$/.test(id || '') ? '/_blob/' + id : '');
export const now = () => new Date().toLocaleDateString('sv');
export const nice = (d: string) => { const t = new Date(d + 'T12:00'); return isNaN(+t) ? '' : t.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
export const get = (id: string) => S.items.find(i => i.id === id);
export const all = (ids: string[]) => ids.map(get).filter((i): i is Item => !!i);
export const names = (ids: string[]) => all(ids).map(i => i.name).join(', ');
export const key = (ids: string[], o: string) => { let h = 5381; for (const c of [...ids].sort().join() + o) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return 'k' + h.toString(36); };

export const ALWAYS = ['Everyday', 'Office', 'Gym', 'Errands', 'Party'];
export const occasions = () => [...new Set([...ALWAYS, ...S.prof.occ])];
/** Occasions asked for today only. They live as picks on today's page and can be taken off again. */
export const todayOnly = () => Object.keys(today().picks || {}).filter(o => !occasions().includes(o));
export const today = (): Day => S.days[now()] || {};
export const weatherNow = () => { const w = today().wx; return w && (w.hand || (w.city === S.prof.city && w.unit === (S.prof.unit || 'F'))) ? w : null; };

export const oops = (e: any): string => e?.say || ({
  rate_limited: 'You have reached a usage limit. Try again later.', not_granted: 'Claude is not allowed on this page yet. Reload to be asked again, or do this part by hand.',
  sampling_disabled: 'Claude is not available here. You can do this part by hand.', count: 'Claude sent back an answer that did not fit. Try again.', quota_exceeded: 'Your closet storage is full.',
  quota_or_state: 'Your photo storage is full.', session_expired: 'Sign in to Claude again, then retry.',
} as Record<string, string>)[e?.code] || 'Something went wrong. Nothing was lost, so you can try again.';

/* ---------- Writing ---------- */
/* Swiping changes today's page many times a second, so it shows at once and is written when the hand rests. */
let dirty = '', timer = 0;
let failed = (_: unknown) => {};
export const onSaveError = (f: (e: unknown) => void) => { failed = f; };
export function saveDay(p: Day) { const id = now(); flush(id); set({ days: { ...S.days, [id]: { ...S.days[id], ...p } } }); dirty = id; clearTimeout(timer); timer = window.setTimeout(flush, 700); }
/** Writes what is waiting, unless it already belongs to `same`. */
async function flush(same?: unknown) {
  if (!dirty || dirty === same) return;
  const id = dirty, v = S.days[id];
  try { await db.doc('days/' + id).set(v); if (S.days[id] === v) dirty = ''; } catch (e) { dirty = ''; failed(e); }
}
addEventListener('pagehide', () => void flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) void flush(); });
export const savePick = (occ: string, p: Pick) => saveDay({ picks: { ...today().picks, [occ]: p } });
export const dropPick = (occ: string) => { const { [occ]: _, ...picks } = today().picks || {}; saveDay({ picks }); };
export async function saveProfile(p: Partial<Profile>) { const prof = { ...S.prof, ...p }; set({ prof }); await db.doc('me/profile').set(prof); }
export async function saveNotes(notes: Notes) { set({ notes }); await db.doc('me/notes').set(notes); }
export const log = (occ: string, text: string) => db.collection('events').doc().set({ occ, text: String(text).slice(0, 400), at: Date.now() });
export const lookOf = (ids: string[], occ: string) => S.looks.find(l => l.id === key(ids, occ));
export async function putLook(ids: string[], occ: string, title: string, patch: Partial<Look>) {
  const id = key(ids, occ), o = S.looks.find(l => l.id === id);
  await db.doc('looks/' + id).set({ ids, occ, title: title || occ + ' look', note: o?.note || '', img: o?.img || '', liked: o?.liked || false, worn: o?.worn || [], at: o?.at || Date.now(), ...patch });
}
/** A photographed outfit gets its own entry, so the same clothes in two photos are both kept. */
export const putPhotoLook = (ids: string[], occ: string, img: string, note: string) => db.doc('looks/' + key(ids, occ + img)).set({ ids, occ, title: occ + ' outfit', note, img, liked: true, worn: [], at: Date.now() });
export async function dropLook(l: Look) { await db.doc('looks/' + l.id).delete(); if (l.img) await assets?.delete(l.img).catch(() => {}); }
export const upload = async (b: Blob): Promise<string> => (await assets.upload(b)).id;
export async function addItem(v: object): Promise<string> { const d = db.collection('items').doc(); await d.set({ ...v, added: Date.now() }); return d.id; }
export const editItem = (id: string, v: object) => db.doc('items/' + id).update(v);
export const dropPhoto = (id: string) => assets?.delete(id).catch(() => {});
export async function dropItem(i: Item) { await db.doc('items/' + i.id).delete(); if (i.img) await dropPhoto(i.img); }
export const addTrip = (t: Omit<Trip, 'id'>) => db.collection('trips').doc().set(t);
export const checkPacked = (t: Trip, id: string, on: boolean) => { const packed = { ...t.packed, [id]: on }; set({ trips: S.trips.map(x => (x.id === t.id ? { ...x, packed } : x)) }); return db.doc('trips/' + t.id).update({ packed }); };
export const dropTrip = (id: string) => db.doc('trips/' + id).delete();

/* Pieces saved before outlines were measured get measured the first time they are loaded. */
const tried = new Set<string>();
function remeasure(i: Item) {
  if (i.m || i.crop || tried.has(i.img) || !blob(i.img)) return;
  tried.add(i.img);
  const im = new Image();
  im.onload = () => { try { const m = measure(im); if (m) editItem(i.id, { m }).catch(() => {}); } catch { /* stays framed */ } };
  im.src = blob(i.img);
}

/* ---------- Reading ---------- */
export async function connect() {
  const slow = setTimeout(() => S.status === 'loading' && set({ status: 'slow' }), 10000);
  const fail = () => { clearTimeout(slow); if (S.status !== 'ready') set({ status: 'failed' }); };
  try {
    if (!claude()) return fail();
    [db, assets] = await Promise.all([claude().use('db'), claude().use('assets')]);
    if (!db) return fail();
    // Nothing is editable until the saved copies have arrived, so an old one cannot overwrite them.
    const need = new Set(['items', 'me', 'days', 'looks']);
    const watch = (c: string, f: (l: any[]) => Partial<State>) => db.collection(c).onSnapshot((s: any) => {
      const p = f(s.docs.map((d: any) => ({ ...d.data(), id: d.id })));
      if (!s.metadata.fromCache && need.delete(c) && !need.size) { p.status = 'ready'; clearTimeout(slow); }
      set(p);
    }, fail);
    watch('items', l => {
      const items = l.map((v): Item => { const t = clean(v); return { ...t, words: index(t), id: v.id, img: str(v.img), sample: v.sample === true, crop: v.crop === true, m: goodFit(v.m), added: +v.added || 0 }; }).sort((a, b) => b.added - a.added);
      items.forEach(remeasure);
      return { items };
    });
    watch('me', l => { const { id: _, ...p } = l.find(x => x.id === 'profile') || {}; const { id: _n, ...n } = l.find(x => x.id === 'notes') || {}; return { prof: { ...p, occ: arr(p.occ) }, notes: n }; });
    watch('looks', l => ({ looks: l.map(v => ({ ...v, ids: arr(v.ids), worn: arr(v.worn), occ: str(v.occ), title: str(v.title), note: str(v.note), img: str(v.img), liked: v.liked === true, at: +v.at || 0 })) }));
    watch('days', l => ({ days: {...Object.fromEntries(l.map(({ id, ...v }) => [id, { ...v, picks: v.picks && Object.fromEntries(Object.entries<any>(v.picks).map(([o, p]) => [o, { ...p, ids: arr(p?.ids), title: str(p?.title), why: p?.why || {} }])) }])), ...(dirty ? { [dirty]: S.days[dirty] } : {}) } }));
    // ponytail: loads all history, trim when it reaches thousands
    watch('events', l => ({ events: l.map(v => ({ occ: str(v.occ), text: str(v.text), at: +v.at || 0 })).sort((a, b) => a.at - b.at) }));
    watch('trips', l => ({ trips: l.map(v => ({ ...v, place: str(v.place), from: str(v.from), n: +v.n || 1, tip: str(v.tip), packed: v.packed || {}, pack: arr(v.pack), also: arr(v.also), days: (Array.isArray(v.days) ? v.days : []).map((d: any) => ({ label: str(d?.label), when: own(PARTS, d?.when) ? d.when : '', ids: arr(d?.ids) })) })).sort((a, b) => b.at - a.at) }));
  } catch { fail(); }
}

/** Kinds of outfit a trip can need: [name, what Claude is told it means]. */
export const PARTS: Record<string, [string, string]> = {
  Day: ['Daytime', 'casual, comfortable and easy to walk in'], Evening: ['Evenings out', 'a step up from the day for dinner or going out, changing at least the top or the shoes'],
  Hotel: ['Hotel and sleep', 'soft and loose, such as a t-shirt with shorts or sweatpants, no shoes'], Gym: ['Gym', 'gym clothes with running shoes'], Formal: ['Something formal', 'the dressiest they have'],
};
