import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useToast } from '@astryxdesign/core/Toast';
import { ChevronRight, CloudRain, CloudSun, Heart, Search, Wind, X } from 'lucide-react';
import { MAX, SLOTS, put, starter } from '../lib/outfit.ts';
import { feels, maybeLearn, pool, speed, suggest, tryWeather, windy, wtext } from '../lib/ask.ts';
import { all, dropPick, get, log, lookOf, names, now, occasions, oops, putLook, saveDay, savePick, today, todayOnly, useStore, weatherNow, type Pick } from '../lib/store.ts';
import { USES, suits, suitsBy, terms, useOf, words, type Cat } from '../lib/tags.ts';
import { Icon, IconButton, Letters, Sheet, Thumb, ViewSwitch, useNav, useTry } from './bits.tsx';
import { Mixer, Strip, slotsOf } from './Stage.tsx';

const clip = (s: string) => s.replace(/[^\p{L}\p{N} ,&'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

export function Today() {
  const s = useStore(), { occ, setOcc, go, showUse, openPiece } = useNav(), tryTo = useTry(), toast = useToast();
  const told = useRef(false), [slot, setSlot] = useState<Cat>('top'), [kept, setKept] = useState<string[]>([]), [plan, setPlan] = useState(''), [busy, setBusy] = useState(''), [sheet, setSheet] = useState<'' | 'occ' | 'wx' | 'slot'>('');
  const items = useMemo(pool, [s.items]), pick = today().picks?.[occ], saved = (pick?.ids || []).filter(get);
  const ids = useMemo(() => (saved.length ? saved : starter(items, occ)), [saved.join(), items, occ]);
  const l = all(ids), title = pick?.title || `${occ} look`, wx = weatherNow(), look = lookOf(ids, occ), worn = !!look?.worn.includes(now()), keep = kept.filter(k => ids.includes(k));

  const change = (n: string[]) => savePick(occ, { title, why: {}, ...today().picks?.[occ], ids: n });
  /** What was swiped away from Claude's pick, noted once when the outfit is used. */
  const swaps = () => { const a = pick?.from; if (!a) return ''; const out = a.filter(i => !ids.includes(i)), into = ids.filter(i => !a.includes(i)); return out.length || into.length ? ` Changed your pick: took out ${names(out) || 'nothing'}, put in ${names(into) || 'nothing'}.` : ''; };
  const used = (verb: string) => { void log(occ, `${verb} ${names(ids)} (${wtext(wx)}).${swaps()}`).catch(() => {}); if (pick?.from) savePick(occ, { ...pick, ids, from: ids }); maybeLearn(); };
  const wear = () => tryTo(async () => { await putLook(ids, occ, title, { worn: worn ? look!.worn.filter(d => d !== now()) : [...(look?.worn || []), now()] }); if (!worn) used('Wore'); }, worn ? undefined : 'Saved as worn today');
  const like = () => tryTo(async () => { await putLook(ids, occ, title, { liked: !look?.liked }); if (!look?.liked) used('Liked'); }, look?.liked ? undefined : 'Saved to Looks');

  async function pickForMe() {
    if (busy) return;
    const o = occ, before = today().picks?.[o];
    let note = '';
    try {
      const had = weatherNow();
      if (s.prof.city && (!had || (!had.hand && had.wind === undefined))) { setBusy('Checking the weather'); const w = await tryWeather(s.prof.city, now()); if (w) saveDay({ wx: w }); else if (!had) note = 'The weather could not be looked up, so this pick ignores it'; }
      setBusy('Going through your closet');
      const tried = [...(before?.tried || []), ...(before ? [names(before.ids)] : [])].slice(-6);
      const p = await suggest({ occ: o, plan: plan.trim(), wx: weatherNow(), keep, avoid: tried });
      savePick(o, { ...p, tried, from: p.ids });
      if (before?.from) void log(o, `Passed on ${names(before.ids)}`).catch(() => {});
      if (note) toast({ body: note, type: 'info' });
    } catch (e) { toast({ body: oops(e), type: 'error', uniqueID: 'say' }); }
    setBusy('');
  }
  function removeOcc(o: string) {
    const was = today().picks?.[o] as Pick;
    dropPick(o); if (o === occ) setOcc(occasions()[0]);
    const hide = toast({ body: `${o} removed`, type: 'info', uniqueID: 'undo', endContent: <Button label="Undo" variant="ghost" size="sm" onClick={() => { hide(); savePick(o, was); setOcc(o); }} /> });
  }

  const lock = (id: string) => { const was = keep.includes(id); setKept(was ? kept.filter(k => k !== id) : [...kept, id]); if (!was && !told.current) { told.current = true; toast({ body: 'Kept. Fill the rest picks around it', type: 'info', uniqueID: 'say' }); } }, slots = slotsOf(items), why = ids.map(id => pick?.why?.[id]).filter(Boolean).join('. ');
  const strip = (c: Cat, name: string) => <Strip key={c} slot={c} name={name} ids={ids} items={items} occ={occ} change={change} keep={keep} lock={lock} showAll={() => { setSlot(c); setSheet('slot'); }} />;
  const count = suits(items, occ).length, use = useOf(occ);
  return (
    <>
      <div className="front">
        <header className="paper-head">
          <ViewSwitch />
          <button type="button" className="wx" onClick={() => setSheet('wx')}><Icon of={wx?.rain ? CloudRain : windy(wx) ? Wind : CloudSun} />{wx ? <span><Letters mode="slot" text={`${wx.lo}–${wx.hi}°`} />{feels(wx) != null && <small>Feels like {feels(wx)}°</small>}</span> : 'Set weather'}</button>
        </header>
        {items.length ? <Mixer ids={ids} items={items} occ={occ} slot={slot} setSlot={setSlot} change={change} />
          : <div className="bare-stage"><p>Your clothes hang here once you add them</p><Button label="Add clothes" variant="primary" onClick={() => go('add')} /></div>}
        <div className="bench">
          {items.length > 0 && <div className="one">
            {strip(slot, slots.find(x => x[0] === slot)?.[1] || '')}
            <div className="slots" role="group" aria-label="What to change">{slots.map(([c, n]) => <button type="button" key={c} aria-pressed={c === slot} className={l.some(i => i.cat === c) ? '' : 'bare'} onClick={() => (c === slot ? setSheet('slot') : setSlot(c))} aria-label={c === slot ? `See all: ${n}` : undefined}>{n}{c === slot && <Icon of={ChevronRight} size={16} />}</button>)}</div>
          </div>}
          <Occasions occ={occ} pickOcc={setOcc} remove={removeOcc} ask={() => setSheet('occ')} />
        </div>
      </div>
      {items.length > 0 && <div className="side">
        <div className="about">
          <h1 className="title" aria-live="polite"><Letters text={busy || title} /></h1>
          {why && <p className="why">{why}</p>}
          {!keep.length && <p className="soft">Tap a piece you have on to keep it in the next pick</p>}
          <div className="every">{slots.map(([c, n]) => strip(c, n))}</div>
          <TextInput label="Plans today" value={plan} onChange={setPlan} placeholder="Dinner outside, lots of walking" />
          {count > 0 && <button type="button" className="link-row" onClick={() => showUse(use, use ? '' : occ)}>{count === 1 ? '1 piece' : `${count} pieces`} for {occ}<Icon of={ChevronRight} /></button>}
          {items.some(i => i.sample) && <p className="soft">These are sample clothes. They step aside once your own make an outfit.</p>}
        </div>
        <div className="actions">
          <Button label={worn ? 'Wearing it' : 'Wear this'} variant="primary" size="lg" onClick={wear} aria-pressed={worn} />
          <Button label={keep.length ? 'Fill the rest' : 'Pick for me'} size="lg" onClick={pickForMe} isLoading={!!busy} />
          <IconButton of={Heart} label={look?.liked ? 'Remove from liked' : 'Like this outfit'} pressed={!!look?.liked} onClick={like} className="big" />
        </div>
      </div>}
      <OccSheet open={sheet === 'occ'} close={() => setSheet('')} choose={q => {
        const u = useOf(q), known = u ? words(USES[u]) : [], have = [...occasions(), ...todayOnly()].find(o => o.toLowerCase() === q.toLowerCase());
        // "Grocery run" is just Errands. Anything with more in it, like "Wedding", gets its own place for today.
        const o = have || (['Gym', 'Office', 'Errands'].includes(u) && terms(q).every(w => known.includes(w)) ? u : q);
        if (!occasions().includes(o) && !today().picks?.[o]) savePick(o, { ids: starter(items, o), title: `${o} look`, why: {} });
        setOcc(o); setSheet('');
      }} />
      <WeatherSheet open={sheet === 'wx'} close={() => setSheet('')} />
      <SlotSheet open={sheet === 'slot'} close={() => setSheet('')} slot={slot} ids={ids} change={change} occ={occ} />
    </>
  );
}

function Occasions({ occ, pickOcc, remove, ask }: { occ: string; pickOcc: (o: string) => void; remove: (o: string) => void; ask: () => void }) {
  const row = useRef<HTMLDivElement>(null), extra = todayOnly();
  useEffect(() => { const el = row.current, b = el?.querySelector<HTMLElement>('[aria-pressed=true]'); if (el && b && (b.offsetLeft < el.scrollLeft || b.offsetLeft + b.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollTo({ left: b.offsetLeft - 20, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [occ]);
  return (
    <div className="for">
    <button type="button" className="ask" onClick={ask}><Icon of={Search} />Any occasion</button>
    <div className="occasions" ref={row} role="group" aria-label="What you are dressing for">
      {[...occasions(), ...extra].map(o => <span key={o}>
        <button type="button" aria-pressed={o === occ} onClick={() => pickOcc(o)}>{o}</button>
        {extra.includes(o) && <IconButton of={X} label={`Remove ${o}`} onClick={() => remove(o)} />}
      </span>)}
    </div>
    </div>
  );
}

function OccSheet({ open, close, choose }: { open: boolean; close: () => void; choose: (q: string) => void }) {
  const field = useRef<HTMLDivElement>(null), [q, setQ] = useState(''), done = (v: string) => { const c = clip(v); if (c) { choose(c); setQ(''); } };
  useEffect(() => { if (open) { const t = setTimeout(() => field.current?.querySelector('input')?.focus(), 350); return () => clearTimeout(t); } }, [open]);
  const have = [...occasions(), ...todayOnly()], ideas = ['Date night', 'Wedding', 'Interview', 'Brunch', 'Long flight', 'Hike', 'Concert', 'Work from home'].filter(i => !have.includes(i));
  return (
    <Sheet title="What are you dressing for" open={open} close={close} tall>
      <div className="find" ref={field}><TextInput label="Occasion" isLabelHidden size="lg" value={q} onChange={setQ} onEnter={() => done(q)} placeholder="Gallery opening" /><Button label="Dress for it" variant="primary" size="lg" isDisabled={!clip(q)} onClick={() => done(q)} /></div>
      <div className="chips">{ideas.map(i => <button type="button" className="chip" key={i} onClick={() => done(i)}>{i}</button>)}</div>
      <p className="soft">Type anything, even a piece you want in it, like gallery opening, black jeans. It stays for today. Add ones you use often under You.</p>
    </Sheet>
  );
}

function WeatherSheet({ open, close }: { open: boolean; close: () => void }) {
  const { prof } = useStore(), wx = weatherNow(), u = prof.unit || 'F', { go } = useNav();
  const [lo, setLo] = useState<number | null>(null), [hi, setHi] = useState<number | null>(null), [feel, setFeel] = useState<number | null>(null), [wind, setWind] = useState<number | null>(null), [rain, setRain] = useState(false), bad = lo != null && hi != null && lo > hi;
  useEffect(() => { if (open) { setLo(wx?.lo ?? null); setHi(wx?.hi ?? null); setFeel(wx?.feel ?? null); setWind(wx?.wind ?? null); setRain(!!wx?.rain); } }, [open]);
  return (
    <Sheet title={wx?.city && !wx.hand ? `Weather in ${wx.city}` : 'Weather today'} open={open} close={close} act={<Button label="Save" variant="primary" isDisabled={lo == null || hi == null || bad} onClick={() => { saveDay({ wx: { lo: Math.round(lo!), hi: Math.round(hi!), feel: feel == null ? null : Math.round(feel), feelHi: hi === wx?.hi ? wx?.feelHi ?? null : null, wind: wind == null ? null : Math.max(0, Math.round(wind)), rain, text: '', url: '', unit: u, city: prof.city || '', hand: true } }); close(); }} />}>
      {wx?.text && <p>{wx.text}. {wx.url && <a href={wx.url} target="_blank" rel="noopener noreferrer">Source</a>}</p>}
      <div className="pair"><NumberInput label={`Low, °${u}`} value={lo as any} onChange={(v: any) => setLo(v ?? null)} /><NumberInput label={`High, °${u}`} value={hi as any} onChange={(v: any) => setHi(v ?? null)} status={bad ? { type: 'error', message: 'Must be above the low' } : undefined} /></div>
      <div className="pair"><NumberInput label={`Low feels like, °${u}`} value={feel as any} onChange={(v: any) => setFeel(v ?? null)} /><NumberInput label={`Wind, ${speed(u)}`} value={wind as any} onChange={(v: any) => setWind(v ?? null)} /></div>
      <Switch label="Rain or snow" value={rain} onChange={setRain} labelPosition="start" labelSpacing="spread" width="100%" />
      {prof.city ? <p className="soft">Claude looks up {prof.city} when it picks an outfit.</p> : <Button label="Set your city to look it up" variant="ghost" onClick={() => { close(); go('you'); }} />}
    </Sheet>
  );
}

/** Every piece that fits the place being changed, for going straight to one. */
function SlotSheet({ open, close, slot, ids, change, occ }: { open: boolean; close: () => void; slot: Cat; ids: string[]; change: (ids: string[]) => void; occ: string }) {
  const items = pool(), l = items.filter(i => i.cat === slot).sort(suitsBy(useOf(occ))), on = ids.filter(i => get(i)?.cat === slot);
  const spare = all(starter(items, occ)), must = slot === 'top' || slot === 'bottom';
  function tap(id: string) {
    if (on.includes(id)) { if (!must || on.length > 1) change(slot === 'dress' ? put(ids, slot, null, get, spare) : ids.filter(x => x !== id)); return; }
    if (slot === 'extra' && on.length && on.length < MAX.extra) change([...ids, id]); else change(put(ids, slot, id, get, spare));
    if (slot !== 'extra') close();
  }
  return (
    <Sheet title={SLOTS.find(s => s[0] === slot)![1]} open={open} close={close} tall={l.length > 6}>
      <div className="grid">{l.map(i => <button type="button" className="piece" key={i.id} aria-pressed={on.includes(i.id)} onClick={() => tap(i.id)}><Thumb i={i} /><b>{i.name}</b></button>)}</div>
      {slot === 'extra' && <p className="soft">Choose up to two.</p>}
    </Sheet>
  );
}
