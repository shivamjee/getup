import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { DateInput } from '@astryxdesign/core/DateInput';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { feels, pack } from '../lib/ask.ts';
import { PARTS, all, checkPacked, dropTrip, get, nice, now, useStore, type Trip } from '../lib/store.ts';
import { Chip, DeleteButton, Empty, Icon, Letters, Sheet, Thumb, ViewSwitch, useNav, useTry } from './bits.tsx';
import { Figure } from './Figure.tsx';
import { Outfit } from './Stage.tsx';

export function Trips() {
  const { trips } = useStore(), [form, setForm] = useState(false), [open, setOpen] = useState<string | null>(null), at = open ?? trips[0]?.id;
  return (
    <div className="page">
      <header className="top"><h1>Trips</h1><Button label="Pack for a trip" variant="primary" icon={<Icon of={Plus} />} onClick={() => setForm(true)} /></header>
      {!trips.length && <Empty figure={<Figure name="case" />} title="No bag to pack yet" text="Say where and how long, and Claude packs a few pieces that mix well from your closet" />}
      {trips.map(t => <Bag key={t.id} t={t} open={t.id === at} toggle={() => setOpen(t.id === at ? '' : t.id)} />)}
      <TripForm open={form} close={() => { setForm(false); setOpen(null); }} />
    </div>
  );
}

function Bag({ t, open, toggle }: { t: Trip; open: boolean; toggle: () => void }) {
  const tryTo = useTry(), { wearToday } = useNav(), l = all(t.pack), done = l.filter(i => t.packed[i.id]).length;
  return (
    <article className="bag" data-open={open}>
      <button type="button" className="bag-head" aria-expanded={open} onClick={toggle}>
        <span><b>{t.place}</b><small>{[nice(t.from), t.n === 1 ? '1 night' : `${t.n} nights`, t.wx && `${t.wx.lo}–${t.wx.hi}°${feels(t.wx) != null ? `, feels like ${feels(t.wx)}°` : ''}${t.wx.rain ? ', rain likely' : ''}`].filter(Boolean).join(', ')}</small></span><Icon of={ChevronDown} />
      </button>
      {open && <>
        <div className="packed"><p><Letters mode="slot" text={`${done} of ${l.length}`} /> packed</p><div className="measure" role="progressbar" aria-label="Packed" aria-valuemin={0} aria-valuemax={l.length} aria-valuenow={done}><i style={{ transform: `scaleX(${l.length ? done / l.length : 0})` }} /></div></div>
        <div className="grid">{l.map(i => <button type="button" className="piece pack" key={i.id} aria-pressed={!!t.packed[i.id]} onClick={() => tryTo(() => checkPacked(t, i.id, !t.packed[i.id]))}><Thumb i={i} /><span className="tick"><Icon of={Check} size={16} /></span><b>{i.name}</b></button>)}</div>
        {t.also.length > 0 && <><h3>Also bring</h3><p>{t.also.join(', ')}</p></>}
        {t.tip && <p className="soft">{t.tip}</p>}
        {t.days.length > 0 && <><div className="split"><h3>Outfits</h3><ViewSwitch /></div><div className="days">{t.days.map((d, n) => { const ids = d.ids.filter(get); return ids.length ? <button type="button" key={n} onClick={() => wearToday(ids, 'Trip', d.label)} aria-label={`Wear ${d.label} today`}><Outfit ids={ids} /><b>{d.label}</b><small>{PARTS[d.when]?.[0]}</small></button> : null; })}</div></>}
        <DeleteButton label="Delete trip" sure="Delete for good" onDelete={() => tryTo(() => dropTrip(t.id))} />
      </>}
    </article>
  );
}

function TripForm({ open, close }: { open: boolean; close: () => void }) {
  const tryTo = useTry(), [place, setPlace] = useState(''), [from, setFrom] = useState(now()), [n, setN] = useState(3), [plan, setPlan] = useState(''), [parts, setParts] = useState(['Day', 'Evening', 'Hotel']), [busy, setBusy] = useState('');
  async function go() {
    setBusy('Checking the weather there');
    let wx: unknown = true;
    const ok = await tryTo(async () => { wx = await pack(place.trim().slice(0, 80), from || now(), Math.min(30, Math.max(1, Math.round(n) || 1)), plan.trim(), parts, setBusy); });
    setBusy('');
    if (ok) { setPlace(''); setPlan(''); close(); if (!wx) void tryTo(() => {}, 'The weather could not be looked up, so check it before you go'); }
  }
  return (
    <Sheet title="Pack for a trip" open={open} close={close} act={<Button label="Pack my bag" variant="primary" isLoading={!!busy} isDisabled={!place.trim() || !parts.length} onClick={go} />}>
      <div className="form">
        <p role="status" className="soft status">{busy}</p>
        <TextInput label="Where to" value={place} onChange={setPlace} placeholder="Lisbon" />
        <div className="pair trip-when"><DateInput label="Leaving" value={from as any} onChange={(v: any) => setFrom(v || now())} /><NumberInput label="Nights" value={n} min={1} max={30} onChange={(v: any) => setN(v ?? 1)} /></div>
        <div><h3>Outfits for</h3><div className="chips">{Object.entries(PARTS).map(([k, v]) => <Chip key={k} on={parts.includes(k)} onClick={() => setParts(Object.keys(PARTS).filter(x => (x === k ? !parts.includes(k) : parts.includes(x))))}>{v[0]}</Chip>)}</div></div>
        <TextInput label="Plans" value={plan} onChange={setPlan} placeholder="Museums, one nice dinner, a beach day" />
      </div>
    </Sheet>
  );
}
