/** What a piece of clothing is: kinds, tags, and finding pieces by words. Nothing here touches storage or the page. */
export type Cat = 'outer' | 'layer' | 'top' | 'bottom' | 'dress' | 'shoes' | 'extra';
/** Where the garment sits in its own picture, as fractions of it. */
export type Fit = { a: number; t: number; b: number; l: number; r: number; body: number; sh: number; waist: number; mid: number };
export type Tags = { name: string; type: string; cat: Cat; uses: string[]; color: string; style: string; fabric: string; warmth: number; rain: boolean };
export type Item = Tags & { id: string; img: string; sample: boolean; crop: boolean; m: Fit | null; added: number; words: Set<string> };

export const TABS: Record<string, string> = { outer: 'Jackets', layer: 'Hoodies and sweaters', top: 'Tops', pants: 'Pants', shorts: 'Shorts', skirt: 'Skirts', dress: 'Dresses and sets', shoes: 'Shoes', extra: 'Extras' };

/** type: [name, slot in an outfit, closet tab if it differs from the slot, extra search words] */
export const TYPES: Record<string, [string, Cat, string?, string?]> = {
  jacket: ['Light jackets', 'outer', '', 'bomber'], blazer: ['Blazers', 'outer', '', 'suit'], rainjacket: ['Rain jackets', 'outer'], puffer: ['Puffers and coats', 'outer', '', 'winter'],
  hoodie: ['Hoodies', 'layer'], sweater: ['Sweaters', 'layer', '', 'jumper knit'],
  tee: ['T-shirts', 'top', '', 'tee'], longtee: ['Long-sleeve tees', 'top', '', 'tshirt'], gymtop: ['Gym tops', 'top', '', 'tshirt'], polo: ['Polos', 'top'], shirt: ['Button-up shirts', 'top'], jersey: ['Jerseys', 'top'], blouse: ['Blouses and tanks', 'top'], sweatshirt: ['Sweatshirts', 'top'],
  jeans: ['Jeans', 'bottom', 'pants', 'denim'], chinos: ['Chinos', 'bottom', 'pants', 'trousers khakis'], dresspants: ['Dress pants', 'bottom', 'pants', 'trousers slacks'], cargo: ['Cargo pants', 'bottom', 'pants'], sweatpants: ['Sweatpants', 'bottom', 'pants', 'joggers'], leggings: ['Leggings', 'bottom', 'pants'],
  shorts: ['Casual shorts', 'bottom', 'shorts'], gymshorts: ['Gym shorts', 'bottom', 'shorts'], skirt: ['Skirts', 'bottom', 'skirt'],
  dress: ['Dresses', 'dress'], jumpsuit: ['Jumpsuits', 'dress'], set: ['Sets and suits', 'dress'],
  runners: ['Running shoes', 'shoes', '', 'trainers'], sneakers: ['Sneakers', 'shoes', '', 'trainers'], loafers: ['Loafers', 'shoes'], dressshoes: ['Dress shoes', 'shoes', '', 'oxfords'], boots: ['Boots', 'shoes'], sandals: ['Sandals', 'shoes'], heels: ['Heels', 'shoes'],
  bag: ['Bags', 'extra'], hat: ['Hats', 'extra'], scarf: ['Scarves', 'extra'], belt: ['Belts', 'extra'], jewelry: ['Jewelry', 'extra'], other: ['Other', 'extra'],
};
export const ORDER = Object.keys(TYPES);
const FIRST: Record<string, string> = { outer: 'jacket', layer: 'sweater', top: 'tee', bottom: 'chinos', dress: 'dress', shoes: 'sneakers', extra: 'other' };
export const tabOf = (type: string) => TYPES[type][2] || TYPES[type][1];
export const byKind = (a: { type: string }, b: { type: string }) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type);

/** What a piece is good for, with the words people search by. */
export const USES: Record<string, string> = {
  Gym: 'gym workout sport training running run athletic exercise yoga fitness lifting', Errands: 'errands grocery groceries market shop shopping store supermarket run',
  Office: 'office work meeting business', Everyday: 'everyday casual daily weekend friends brunch lunch coffee', Party: 'party night evening dinner date club bar drinks',
  Formal: 'formal wedding interview ceremony', Home: 'home sleep lounge lounging bed pajamas cozy relax hotel',
};
const BYSTYLE: Record<string, string[]> = { Sport: ['Gym', 'Errands'], Casual: ['Everyday', 'Errands'], Smart: ['Office', 'Everyday', 'Party'], Formal: ['Office', 'Party', 'Formal'] };
/** How well a piece suits a use: tagged for it first, then dressed about right for it. No use known means an ordinary day. */
export const suitsBy = (use: string) => { const u = use || 'Everyday'; return (a: Tags, b: Tags) => score(b, u) - score(a, u) || byKind(a, b); };
const score = (i: Tags, u: string) => (i.uses.includes(u) ? 2 : 0) + (BYSTYLE[i.style]?.includes(u) || (u === 'Formal' && i.style === 'Smart') ? 1 : 0);
/** Each color tag with the swatch that stands for it. */
export const COLORS: Record<string, string> = { White: '#f4f4f2', Cream: '#efe6d2', Beige: '#cdb796', Brown: '#74492c', Grey: '#96989b', Black: '#1d1d1f', Blue: '#4f7fc0', Navy: '#25335a', Green: '#3f6b4c', Yellow: '#e8bf3a', Orange: '#dd7a35', Red: '#b8322f', Pink: '#e79bb0', Purple: '#75518f', Multicolor: '#a89a94' };
export const STYLES = ['Casual', 'Smart', 'Formal', 'Sport'];
export const WARM: Record<string, string> = { 1: 'Very light', 2: 'Light', 3: 'Medium', 4: 'Warm', 5: 'Very warm' };

export const own = (o: object, k: unknown): k is string => typeof k === 'string' && Object.hasOwn(o, k);

/** Tags are checked here whether they came from Claude, storage or a form. */
export function clean(t: any): Tags {
  const type = own(TYPES, t?.type) ? t.type : own(FIRST, t?.cat) ? FIRST[t.cat] : 'other';
  const uses = (Array.isArray(t?.uses) ? t.uses : []).filter((x: unknown) => own(USES, x)) as string[];
  return {
    name: String(t?.name || 'Untitled piece').slice(0, 60), type, cat: TYPES[type][1],
    uses: uses.length ? [...new Set(uses)] : BYSTYLE[t?.style] || BYSTYLE.Casual,
    color: own(COLORS, t?.color) ? t.color : 'Multicolor', style: STYLES.includes(t?.style) ? t.style : 'Casual',
    fabric: String(t?.fabric || '').slice(0, 60), warmth: Math.min(5, Math.max(1, Math.round(+t?.warmth) || 3)), rain: t?.rain === true,
  };
}

/* ---------- Search ---------- */
export const words = (s: unknown) => String(s).toLowerCase().replace(/\bt[- ]shirt/g, 'tshirt').replace(/[-'’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  .map(w => (w === 'shorts' || w.length < 4 || /ss$/.test(w) ? w : w.replace(/s$/, '')));
const FILL = new Set(words('a an the to for my in of and with wear wearing clothes clothing outfit outfits stuff something things go going'));
export const terms = (q: string) => words(q).filter(w => !FILL.has(w));
export const index = (i: Tags) => new Set(words([i.name, i.fabric, i.color, i.style, TYPES[i.type][0], TYPES[i.type][3] || '', i.cat === 'layer' ? '' : TABS[tabOf(i.type)], ...i.uses.map(u => u + ' ' + USES[u])].join(' ')));
export function find(items: Item[], q: string) {
  const t = terms(q);
  return items.filter(i => t.every(w => (items.some(x => x.words.has(w)) ? i.words.has(w) : [...i.words].some(x => x.startsWith(w)))));
}
/** The use a phrase is about, by most words in common: "grocery run" is Errands, "run" is Gym. */
export function useOf(q: string) {
  let best = '', n = 0;
  const t = terms(q);
  for (const u in USES) { const l = words(USES[u]), k = t.filter(w => l.includes(w)).length; if (k > n) { n = k; best = u; } }
  return best;
}
/** Pieces that suit an occasion, found on this device without asking Claude. */
export function suits(items: Item[], occ: string) {
  const u = useOf(occ);
  return (u ? items.filter(i => i.uses.includes(u)) : find(items, occ)).sort(byKind);
}
