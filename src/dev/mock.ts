/** A stand-in for window.claude while working locally: storage in memory, canned answers, drawn clothes.
 *  Only loaded by the dev server. ?new starts with an empty closet, ?offline never answers. */
import type { Weather } from '../lib/store.ts';

const q = new URLSearchParams(location.search), day = (n: number) => new Date(Date.now() - n * 864e5).toLocaleDateString('sv');
const it = (name: string, type: string, img: string, color: string, uses: string[], warmth = 2, fabric = 'Cotton', style = 'Casual', rain = false) => ({ name, type, img, color, uses, warmth, fabric, style, rain, crop: false });
const ITEMS: Record<string, any> = Object.fromEntries([
  it('Olive bomber jacket', 'jacket', 'jacket-6b7351', 'Green', ['Everyday', 'Office'], 3, 'Nylon', 'Casual', true), it('Navy blazer', 'blazer', 'blazer-2a3658', 'Navy', ['Office', 'Party', 'Formal'], 3, 'Wool', 'Smart'), it('Black rain jacket', 'rainjacket', 'jacket-2b2c30', 'Black', ['Everyday', 'Errands'], 2, 'Nylon', 'Casual', true),
  it('Oatmeal crewneck', 'sweater', 'sweater-d8c7a5', 'Beige', ['Everyday', 'Office'], 4, 'Lambswool', 'Smart'), it('Grey hoodie', 'hoodie', 'hoodie-9a9ca0', 'Grey', ['Everyday', 'Errands', 'Home'], 3),
  it('White oxford shirt', 'shirt', 'shirt-f3f3ef', 'White', ['Office', 'Everyday'], 2, 'Cotton', 'Smart'), it('Sky linen shirt', 'shirt', 'shirt-a9c3e2', 'Blue', ['Office', 'Everyday', 'Party'], 1, 'Linen', 'Smart'), it('White tee', 'tee', 'tee-f4f4f1', 'White', ['Everyday', 'Errands'], 1), it('Rust tee', 'tee', 'tee-b4532f', 'Orange', ['Everyday', 'Party'], 1), it('Black gym top', 'gymtop', 'tee-26272b', 'Black', ['Gym'], 1, 'Polyester', 'Sport'), it('Forest polo', 'polo', 'polo-2f5a41', 'Green', ['Office', 'Everyday'], 2, 'Pique cotton', 'Smart'),
  it('Indigo jeans', 'jeans', 'jeans-3d5a8c', 'Blue', ['Everyday', 'Office', 'Errands'], 3, 'Denim'), it('Black jeans', 'jeans', 'jeans-2c2d32', 'Black', ['Party', 'Everyday'], 3, 'Denim'), it('Stone chinos', 'chinos', 'chinos-c9b797', 'Beige', ['Office', 'Everyday'], 2, 'Cotton twill', 'Smart'), it('Charcoal trousers', 'dresspants', 'chinos-4c4e54', 'Grey', ['Office', 'Formal'], 3, 'Wool', 'Formal'), it('Navy gym shorts', 'gymshorts', 'shorts-2b3b63', 'Navy', ['Gym'], 1, 'Polyester', 'Sport'),
  it('Black slip dress', 'dress', 'dress-28282d', 'Black', ['Party'], 1, 'Satin', 'Smart'),
  it('Brown loafers', 'loafers', 'loafer-7a4a2b', 'Brown', ['Office', 'Everyday', 'Party'], 2, 'Leather', 'Smart'), it('White sneakers', 'sneakers', 'shoe-f1f1ee', 'White', ['Everyday', 'Errands'], 2, 'Leather'), it('Grey running shoes', 'runners', 'shoe-8a93a3', 'Grey', ['Gym'], 2, 'Mesh', 'Sport'),
  it('Tan tote', 'bag', 'bag-b98a55', 'Brown', ['Everyday', 'Office', 'Errands'], 1, 'Leather'), it('Red scarf', 'scarf', 'scarf-b23a34', 'Red', ['Everyday'], 4, 'Wool'),
].map((v, n) => ['i' + n, { ...v, added: 1000 - n }]));
const id = (name: string) => Object.keys(ITEMS).find(k => ITEMS[k].name === name)!;
const wx: Weather = { lo: 52, hi: 63, feel: 50, feelHi: 63, wind: 8, rain: false, text: 'Partly cloudy', url: 'https://www.weather.gov/', unit: 'F', city: 'Portland' };
const look = (occ: string, title: string, n: string[], more = {}) => ({ ids: n.map(id), occ, title, note: '', img: '', liked: true, worn: [], at: Date.now(), ...more });
const DATA: Record<string, Record<string, any>> = q.has('new') ? { items: {}, me: {}, looks: {}, days: {}, events: {}, trips: {} } : {
  items: ITEMS,
  me: { profile: { done: true, city: 'Portland', unit: 'F', looks: 'Olive skin, dark hair, 5 ft 6', style: 'Relaxed fit, earth tones', days: 'Office three days, gym twice', dress: 'Smart casual', temp: 'Cold', never: '', occ: ['Date night'] }, notes: { at: 1, text: { Office: 'Prefers a jacket over a sweater\nLoafers with everything' } } },
  looks: { a: look('Office', 'Desk to dinner', ['Navy blazer', 'White oxford shirt', 'Stone chinos', 'Brown loafers'], { worn: [day(1)] }), b: look('Everyday', 'Slow Sunday', ['Oatmeal crewneck', 'White tee', 'Indigo jeans', 'White sneakers'], { worn: [day(4)] }), c: look('Party', 'Late table', ['Black slip dress', 'Brown loafers']), d: look('Gym', 'Lift and leave', ['Black gym top', 'Navy gym shorts', 'Grey running shoes'], { worn: [day(2), day(6)] }) },
  days: { [day(0)]: { wx, picks: { Office: { ids: ['Olive bomber jacket', 'White oxford shirt', 'Indigo jeans', 'Brown loafers'].map(id), title: 'Easy office layers', why: { [id('Olive bomber jacket')]: 'For a cool 52 degree start', [id('White oxford shirt')]: 'Neat enough for the office', [id('Indigo jeans')]: 'Dark enough to look smart', [id('Brown loafers')]: 'Dressier than sneakers' } } } } },
  events: { a: { occ: 'Office', text: 'Wore the blazer', at: 5 }, b: { occ: 'Everyday', text: 'Liked the crewneck', at: 6 } },
  trips: { t: { place: 'Lisbon', from: day(-12), n: 4, pack: ['Olive bomber jacket', 'White tee', 'Sky linen shirt', 'Rust tee', 'Indigo jeans', 'Stone chinos', 'White sneakers', 'Brown loafers'].map(id), days: [{ label: 'Hills and trams', when: 'Day', ids: ['White tee', 'Indigo jeans', 'White sneakers'].map(id) }, { label: 'Dinner by the river', when: 'Evening', ids: ['Sky linen shirt', 'Stone chinos', 'Brown loafers'].map(id) }, { label: 'Museum day', when: 'Day', ids: ['Olive bomber jacket', 'Rust tee', 'Indigo jeans', 'White sneakers'].map(id) }], also: ['Socks', 'Swimwear', 'Plug adapter'], tip: 'Pack shoes with grip, the pavement is slippery', wx: { ...wx, lo: 54, hi: 66, city: 'Lisbon' }, packed: { [id('White tee')]: true, [id('Indigo jeans')]: true }, at: 1 } },
};

const wait = (n: number) => new Promise(r => setTimeout(r, n));
const listeners: Record<string, Set<(s: any) => void>> = {};
const snap = (c: string) => ({ metadata: { fromCache: false }, docs: Object.entries(DATA[c]).map(([id, v]) => ({ id, data: () => structuredClone(v) })) });
const tell = (c: string) => listeners[c]?.forEach(f => f(snap(c)));
const doc = (path: string) => {
  const [c, id] = path.split('/');
  const write = async (f: () => void) => { await wait(60); if ((window as any).failWrites) throw { code: 'quota_exceeded' }; f(); tell(c); };
  return { id, set: (v: any) => write(() => (DATA[c][id] = structuredClone(v))), update: (v: any) => write(() => (DATA[c][id] = { ...DATA[c][id], ...structuredClone(v) })), delete: () => write(() => delete DATA[c][id]) };
};
const db = { doc, collection: (c: string) => ({ doc: () => doc(c + '/n' + Math.random().toString(36).slice(2, 9)), onSnapshot: (f: any) => { (listeners[c] ??= new Set()).add(f); setTimeout(() => f(snap(c)), 120); } }) };
const assets = { upload: async (b: Blob) => ({ id: await (await fetch('/_blob', { method: 'POST', body: b })).text() }), delete: async () => {} };

/** Numbers from the closet list in a prompt whose line matches. */
const pickFrom = (p: string, re: RegExp, skip = '') => { const l = [...p.matchAll(/^(\d+)\. (.+?) \| (.+)$/gm)].filter(m => re.test(m[3]) && !skip.includes(m[2])); return l[Math.floor(Math.random() * l.length)]?.[1]; };
async function json(p: string, o: any = {}) {
  await wait(900); (window as any).prompts = [...((window as any).prompts || []), p];
  if ((window as any).failAsk) throw { code: 'rate_limited' };
  if (p.startsWith('Search the web')) return { ...wx, feelLo: wx.feel };
  if (p.startsWith('Pick one outfit')) { const kept = (p.match(/chose numbers ([\d, ]+)/)?.[1] || '').split(', ').filter(Boolean); return { title: 'Clean and easy', pieces: [...kept, pickFrom(p, /^(Button|Polo|T-shirt)/), pickFrom(p, /^(Jeans|Chinos|Dress pants)/), pickFrom(p, /^(Loafers|Sneakers)/)].filter(Boolean).map(n => ({ n, why: 'Works with the rest and the weather' })) }; }
  if (p.startsWith('You keep short notes')) return { notes: { Everyday: 'Likes soft knits over a tee' } };
  if (p.startsWith('You are cataloging')) return o.images.map((_: Blob, n: number) => ({ name: 'New piece ' + (n + 1), type: ['tee', 'jeans', 'sneakers'][n % 3], uses: ['Everyday'], color: 'Blue', style: 'Casual', fabric: 'Cotton', warmth: 2 }));
  if (p.startsWith('This photo shows')) return { vibe: 'Loose layers in calm colors', pieces: [{ match: 1, box: [0.1, 0.1, 0.9, 0.5], name: 'Bomber', type: 'jacket' }, { match: null, box: [0.2, 0.5, 0.8, 0.95], name: 'Wide trousers', type: 'chinos', color: 'Beige' }] };
  if (p.startsWith('Pack for a trip')) return { pack: [1, 6, 7, 12, 14, 18], outfits: [{ label: 'Old town', when: 'Day', pieces: [6, 12, 19] }, { label: 'Tapas', when: 'Evening', pieces: [7, 14, 18] }], also: ['Socks'], tip: 'Bring a layer for the evenings' };
  throw { code: 'count' };
}
(window as any).claude = q.has('offline') ? undefined : { use: async (n: string) => ({ db, assets, sample: { json, limits: async () => ({ images: { maxCount: 8 }, webSearch: true }) } })[n] };
(window as any).mock = DATA;
