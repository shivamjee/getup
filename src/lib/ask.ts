/** Every question put to Claude. Answers are treated as untrusted: ids, sizes and links are checked before use. */
import { COLORS, ORDER, STYLES, TYPES, USES, clean, own, type Item, type Tags } from './tags.ts';
import { dressed, tidy } from './outfit.ts';
import { crop, flatten, toBlob } from './photo.ts';
import { PARTS, addTrip, all, claude, get, names, occasions, oops, saveNotes, state, type Trip, type Weather } from './store.ts';

const sample = async () => { const x = await claude()?.use('sample'); if (!x) throw { code: 'sampling_disabled' }; return x; };
const limits = async () => (await sample()).limits();
const ask = async (p: string, o?: object): Promise<any> => (await sample()).json(p, o);
const STOP = ['not_granted', 'rate_limited', 'sampling_disabled', 'session_expired'];

const line = (i: Item, n: number) => `${n + 1}. ${i.name} | ${TYPES[i.type][0]}${({ layer: ' (warm layer)', outer: ' (jacket)' } as Record<string, string>)[i.cat] || ''} | ${i.color} | ${i.style} | ${i.fabric || '?'} | warmth ${i.warmth}${i.rain ? ' | ok in rain' : ''} | for ${i.uses.join(', ')}`;
/** Samples drop out once the person's own clothes make an outfit. */
export const pool = () => { const l = state().items, mine = l.filter(i => !i.sample); return dressed(mine) ? mine : l; };
/** A warm layer and a jacket together only when it properly feels cold. Trips allow it a little sooner. */
export const cold = (w: Weather | null, trip = false) => !!w && (w.feel ?? w.lo) <= (w.unit === 'C' ? (trip ? 8 : 2) : trip ? 46 : 36);
export const speed = (unit: string) => (unit === 'C' ? 'km/h' : 'mph');
export const windy = (w: Weather | null) => !!w && (w.wind ?? 0) >= (w.unit === 'C' ? 30 : 19);
/** What it feels like, when that is far enough from the real temperature to matter: the cold end first, then the hot end. */
export const feels = (w: Weather) => { const far = w.unit === 'C' ? 3 : 5; return w.feel != null && Math.abs(w.feel - w.lo) >= far ? w.feel : w.feelHi != null && w.feelHi - w.hi >= far ? w.feelHi : null; };
export const wtext = (w: Weather | null) => (w ? `${w.lo} to ${w.hi}°${w.unit}, ${w.feel != null ? `feels like ${w.feel}${w.feelHi != null ? ` to ${w.feelHi}` : ''}°${w.unit}, ` : ''}${w.wind != null ? `wind ${w.wind} ${speed(w.unit)}, ` : ''}${w.text || (w.rain ? 'rain' : 'dry')}${w.rain && w.text && !/rain/i.test(w.text) ? ', rain likely' : ''}` : 'unknown');
const layers = (ok: boolean) => `Hoodies and sweaters are a warm layer worn over a top, never the only thing on top. A sweatshirt is the top itself, worn alone, but it is warm. ${ok ? 'It is cold enough to wear a warm layer and a jacket together.' : 'Wear at most one of a sweatshirt, a warm layer or a jacket, never two together, and skip all three if it is warm.'}`;

function about(occ: string) {
  const { prof, notes, looks } = state(), mine = looks.filter(l => l.occ === occ && l.liked), recent = looks.flatMap(l => l.worn.map(d => [d, l.ids] as const)).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 8);
  return [
    prof.looks && `How they look: ${prof.looks}. Use this only to choose colors, lengths and proportions that suit them. Never mention their body, skin or background in your answer.`, prof.style && `Style they like: ${prof.style}`,
    prof.temp && prof.temp !== 'About average' && `They usually feel ${prof.temp.toLowerCase()}.`, prof.days && `Normal week: ${prof.days}`, prof.dress && occ === 'Office' && `Dress code at work: ${prof.dress}`, prof.never && `NEVER suggest: ${prof.never}`,
    notes.text?.[occ] && `Notes on how they dress for ${occ}:\n${notes.text[occ]}`, mine.length && `Outfits they liked for ${occ}: ${mine.slice(0, 8).map(l => names(l.ids)).filter(Boolean).join(' / ')}`,
    recent.length && `Worn lately: ${recent.map(([d, ids]) => d + ': ' + names(ids)).join(' / ')}`,
  ].filter(Boolean).join('\n');
}

export async function suggest({ occ, plan = '', wx, keep = [], avoid = [] }: { occ: string; plan?: string; wx: Weather | null; keep?: string[]; avoid?: string[] }) {
  const base = pool(), list = base.concat(all(keep).filter(i => !base.includes(i)));
  if (!dressed(list)) throw { say: 'Add at least a top and bottoms, or a dress, and Claude can put an outfit together.' };
  const kept = all(keep), both = cold(wx) || (kept.some(i => i.cat === 'layer') && kept.some(i => i.cat === 'outer'));
  const r = await ask(`Pick one outfit for this person from their own closet.
What it is for: ${occ}${plan ? `. Today: ${plan}` : ''}
Weather: ${wtext(wx)}
${about(occ)}
Closet (number. name | type | color | style | fabric | warmth 1-5 | what it is good for):
${list.map(line).join('\n')}
${keep.length ? `They already chose numbers ${keep.map(k => list.findIndex(i => i.id === k) + 1).join(', ')}. Keep those and add what is missing.\n` : ''}${avoid.length ? `Do not repeat these: ${avoid.join(' / ')}\n` : ''}Rules: one top and bottoms, or a dress. ${layers(both)} Shoes if there are any. Extras only if they help. Use pieces that are good for what it is for: gym clothes and running shoes for the gym, never gym clothes for the office or a party. Suit the weather first, by what it feels like, then the occasion, then the style they like and their notes.${windy(wx) ? ' It is windy, so choose an outside piece that blocks wind, such as nylon or leather, over an open knit.' : ''} Avoid what they wore in the last few days.
Reply with only JSON: {"title": 2 to 4 plain words, "pieces": [{"n": closet number, "why": one short plain sentence to them about why this piece}]}`, { cache: false });
  const got = (Array.isArray(r?.pieces) ? r.pieces : []).map((p: any) => [list[+p?.n - 1]?.id, String(p?.why || '').slice(0, 160)]).filter((p: any) => p[0]) as [string, string][];
  const ids = tidy([...keep, ...got.map(p => p[0])], get, both, keep);
  if (!dressed(all(ids))) throw { code: 'count' };
  return { ids, title: String(r.title || occ).slice(0, 50), why: Object.fromEntries(got.filter(p => ids.includes(p[0]))) as Record<string, string> };
}

export async function weather(place: string, from: string, nights?: number): Promise<Weather> {
  if (!(await limits()).webSearch) throw { code: 'nosearch' };
  const u = state().prof.unit || 'F';
  // Search terms can leave Claude, so this prompt holds the place and dates only.
  const r = await ask(`Search the web for the weather in ${place} ${nights ? `for ${nights} nights from ${from}. If that is too far ahead for a forecast, use what is typical then` : `today, ${from}`}. Reply with only JSON: {"lo": the low for the whole day in degrees ${u}, "hi": the high for the whole day in degrees ${u}, "feelLo" and "feelHi": what that low and high feel like with wind and humidity, in the same degrees, "wind": the strongest steady wind of the day in ${speed(u)}, not gusts, "rain": true if rain or snow is likely, "text": the sky in 1 to 4 words, "url": the page you used}. Use null for a number you cannot find`, { webSearch: true });
  const lo = Math.round(r?.lo), hi = Math.round(r?.hi);
  if (r?.lo == null || r?.hi == null || !isFinite(lo) || !isFinite(hi) || lo > hi || lo < -90 || hi > 140) throw { code: 'nosearch' };
  // A feels-like far from the real temperature, or an impossible wind, is a misreading: leave it out.
  const near = (v: unknown, t: number) => (typeof v === 'number' && Math.abs(v - t) <= (u === 'C' ? 25 : 45) ? Math.round(v) : null), wind = typeof r.wind === 'number' && r.wind >= 0 && r.wind <= 250 ? Math.round(r.wind) : null;
  return { lo, hi, feel: near(r.feelLo, lo), feelHi: near(r.feelHi, hi), wind, rain: r.rain === true, text: String(r.text || '').slice(0, 40), url: /^https?:\/\//.test(r.url) ? String(r.url).slice(0, 400) : '', unit: u, city: place };
}
/** The weather, or null when it cannot be looked up. Limits and permissions still stop the whole thing. */
export const tryWeather = (...a: Parameters<typeof weather>) => weather(...a).catch(e => { if (STOP.includes(e?.code)) throw e; return null; });

/* ---------- Learning ---------- */
export const fresh = () => state().events.filter(e => e.at > (state().notes.at || 0));
let learning = false;
export async function learn() {
  const ev = fresh().slice(-60), was = state().notes.at || 0, occs = [...occasions(), 'Trip'], text0 = state().notes.text;
  if (learning || !ev.length) return;
  learning = true;
  try {
    const r = await ask(`You keep short notes on how one person dresses, one set per occasion. Update them from what happened.
Current notes (they may have edited these; keep their wording unless the new events clearly disagree):
${occs.map(o => `[${o}]\n${text0?.[o] || '(none)'}`).join('\n')}
New events:
${ev.map(e => `${e.occ}: ${e.text}`).join('\n')}
Write only what the events support. One event is a hint, not a rule. At most 6 short lines per occasion, plain words, about clothes only.
Reply with only JSON: {"notes": {occasion name: "line\\nline"}}, including only occasions that changed.`, { cache: false });
    const notes = state().notes;
    if ((notes.at || 0) !== was) return;
    const text = { ...notes.text };
    // An occasion edited by hand while Claude was writing keeps the hand-written version.
    for (const o of occs) if (typeof r?.notes?.[o] === 'string' && notes.text?.[o] === text0?.[o]) text[o] = r.notes[o].slice(0, 1200);
    await saveNotes({ text, at: Math.max(...ev.map(e => e.at)) });
  } finally { learning = false; }
}
/** Only after a tap, about every five outfits. */
export const maybeLearn = () => { if (fresh().length >= 5) learn().catch(() => {}); };

/* ---------- Reading photos ---------- */
const FIELDS = `"name": short plain name like "Forest green crewneck", "type": one of these ids: ${ORDER.map(t => `${t} (${TYPES[t][0]})`).join(', ')}, "uses": every one that fits from ${JSON.stringify(Object.keys(USES))}, "color": one of ${JSON.stringify(Object.keys(COLORS))} (main color; tell navy from black carefully), "style": one of ${JSON.stringify(STYLES)}, "fabric": best guess in one to three words, or "" if you cannot tell, "warmth": 1 (very light) to 5 (very warm), "rain": true only if it clearly suits rain`;
const needImages = async () => { const l = await limits(); if (!l.images) throw { code: 'sampling_disabled' }; return l.images; };

export async function tag(list: HTMLCanvasElement[], done: (i: number, t: Tags) => void) {
  const step = Math.min(8, (await needImages()).maxCount || 8);
  for (let i = 0; i < list.length; i += step) {
    const part = list.slice(i, i + step), images = await Promise.all(part.map(c => toBlob(flatten(c, '#d8d6d0'), 'image/jpeg', 0.88)));
    const r = await ask(`You are cataloging someone's own clothes. The ${part.length} attached image(s) each show one item, or one pair or set, cut out on a plain grey background. The grey is not part of the item.
Reply with only a JSON array of exactly ${part.length} object(s), in the same order as the images:
{${FIELDS}}`, { images });
    if (!Array.isArray(r) || r.length !== part.length) throw { code: 'count' };
    r.forEach((t, j) => done(i + j, clean(t)));
  }
}

export async function findWorn(photo: HTMLCanvasElement) {
  await needImages();
  const list = state().items;
  const r = await ask(`This photo shows someone wearing an outfit they own. List the clothes, shoes and accessories on the main person that are clearly visible. Describe only the clothes, never the person.
Their closet so far:
${list.map(line).join('\n') || '(empty)'}
Reply with only JSON: {"vibe": one short sentence on how the outfit is put together (fit, layers, colors), "pieces": [{"match": the closet number if it is very likely the same piece, else null, "box": [left, top, right, bottom] as fractions of the photo from 0 to 1, tight around the piece, ${FIELDS}}]}`, { images: [await toBlob(photo, 'image/jpeg', 0.88)] });
  if (!Array.isArray(r?.pieces)) throw { code: 'count' };
  return { vibe: String(r.vibe || '').slice(0, 200), pieces: r.pieces.slice(0, 10).map((t: any) => ({ tags: clean(t), match: list[+t?.match - 1]?.id || '', canvas: crop(photo, t?.box) })) as { tags: Tags; match: string; canvas: HTMLCanvasElement }[] };
}

/* ---------- Trips ---------- */
export async function pack(place: string, from: string, n: number, plan: string, parts: string[], say: (s: string) => void) {
  const list = pool();
  if (!dressed(list)) throw { say: 'Add at least a top and bottoms, or a dress, first.' };
  say('Checking the weather there');
  const wx = await tryWeather(place, from, n), ok = cold(wx, true), nd = Math.min(n + 1, 7), daily = parts.filter(k => k === 'Day' || k === 'Evening'), once = parts.filter(k => !(daily as string[]).includes(k));
  say('Claude is packing');
  const r = await ask(`Pack for a trip from this person's own closet: ${place}, ${n} nights from ${from}. Plans: ${plan || 'not said'}.
Weather there: ${wtext(wx)}
${about('Trip')}
Closet:
${list.map(line).join('\n')}
Outfits wanted: ${parts.map(k => `"${k}" (${PARTS[k][1]})`).join('; ')}.
${daily.length ? `Give each of the ${nd} days ${daily.map(k => `one "${k}" outfit`).join(' and ')}. ` : ''}${once.length ? `Then give one outfit each for ${once.map(k => `"${k}"`).join(', ')}, once for the whole trip. ` : ''}Choose few pieces that mix well across days and repeat them. Pack mostly casual clothes unless the plans say otherwise, with a real change for evenings.
Rules: one top and bottoms, or a dress. ${layers(ok)}
Reply with only JSON: {"pack": [closet numbers], "outfits": [{"label": 2 to 5 words on that day, "when": one of ${JSON.stringify(parts)}, "pieces": [closet numbers]}], "also": [up to 8 short things to bring that are not in the closet, such as sleepwear, socks or swimwear], "tip": one short plain sentence}`, { cache: false });
  const ids = (a: unknown) => [...new Set((Array.isArray(a) ? a : []).map(x => list[+x - 1]?.id).filter(Boolean))];
  const days = (Array.isArray(r?.outfits) ? r.outfits : []).slice(0, 18).map((d: any) => ({ label: String(d?.label || '').slice(0, 50), when: own(PARTS, d?.when) ? d.when : '', ids: tidy(ids(d?.pieces), get, ok) })).filter((d: any) => d.ids.length) as Trip['days'];
  const bag = [...new Set([...ids(r?.pack), ...days.flatMap(d => d.ids)])];
  if (!bag.length) throw { code: 'count' };
  await addTrip({ place, from, n, pack: bag, days, also: (Array.isArray(r.also) ? r.also : []).slice(0, 8).map((x: unknown) => String(x).slice(0, 40)), tip: String(r.tip || '').slice(0, 200), wx, packed: {}, at: Date.now() });
  return wx;
}
export { oops };
