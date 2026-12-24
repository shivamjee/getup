import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ChevronRight, Plus, SlidersHorizontal, Search } from 'lucide-react';
import { COLORS, ORDER, STYLES, TABS, TYPES, USES, WARM, byKind, clean, find, tabOf, type Item, type Tags } from '../lib/tags.ts';
import { biggest, cut, goodFit, load, measure, split, toBlob } from '../lib/photo.ts';
import { dropItem, dropPhoto, editItem, get, today, upload, useStore } from '../lib/store.ts';
import { put, starter } from '../lib/outfit.ts';
import { pool } from '../lib/ask.ts';
import { Chip, DeleteButton, Empty, Icon, IconButton, Sheet, Thumb, useNav, useTry } from './bits.tsx';
import { Figure } from './Figure.tsx';

export function Closet({ start }: { start: { use: string; words: string } }) {
  const { items } = useStore(), { go, openPiece } = useNav(), tryTo = useTry();
  const [q, setQ] = useState(start.words), [tab, setTab] = useState(''), [type, setType] = useState(''), [use, setUse] = useState(start.use), [color, setColor] = useState(''), [style, setStyle] = useState(''), [open, setOpen] = useState(false);
  const kinds = Object.keys(TABS).filter(t => items.some(i => tabOf(i.type) === t)), at = kinds.includes(tab) ? tab : '';
  const types = at ? ORDER.filter(t => tabOf(t) === at && items.some(i => i.type === t)) : [], kind = types.includes(type) ? type : '';
  const shown = useMemo(() => find(items, q).filter(i => (!at || tabOf(i.type) === at) && (!kind || i.type === kind) && (!use || i.uses.includes(use)) && (!color || i.color === color) && (!style || i.style === style)).sort(byKind), [items, q, at, kind, use, color, style]);
  const set = [use, color, style].filter(Boolean).length, samples = items.filter(i => i.sample);
  // Clothes hang on rails, by kind and then by type. Choosing one type lays all of it out with names.
  const rails = kind ? [] : (at ? types.map(t => ({ k: t, name: TYPES[t][0], l: shown.filter(i => i.type === t), more: () => setType(t) })) : kinds.map(k => ({ k, name: TABS[k], l: shown.filter(i => tabOf(i.type) === k), more: () => { setTab(k); setType(''); } }))).filter(x => x.l.length);
  const clear = () => { setUse(''); setColor(''); setStyle(''); setQ(''); };
  const Piece = ({ i }: { i: Item }) => <button type="button" className="piece" onClick={() => openPiece(i.id)}><Thumb i={i} /><b>{i.name}</b></button>;
  return (
    <div className="page">
      <header className="top"><h1>Closet</h1><span className="count">{items.length || ''}</span><Button label="Add clothes" variant="primary" icon={<Icon of={Plus} />} onClick={() => go('add')} /></header>
      {!items.length ? <Empty figure={<Figure name="rail" />} title="Nothing hanging here yet" text="Take one photo of a few pieces laid on a plain sheet and Getup cuts them apart" /> : <>
        <div className="find"><TextInput label="Search your closet" isLabelHidden type="search" startIcon={<Icon of={Search} />} value={q} onChange={setQ} placeholder="Black jeans" width="100%" /><IconButton of={SlidersHorizontal} label={set ? `Filters, ${set} on` : 'Filters'} pressed={set > 0} onClick={() => setOpen(true)} className="big" /></div>
        <div className="chips scroll" role="group" aria-label="Kind"><Chip on={!at} onClick={() => setTab('')}>All</Chip>{kinds.map(k => <Chip key={k} on={at === k} onClick={() => { setTab(k); setType(''); }}>{TABS[k]}</Chip>)}</div>
        {types.length > 1 && <div className="chips scroll sub" role="group" aria-label={TABS[at]}>{['', ...types].map(t => <Chip key={t} on={kind === t} onClick={() => setType(t)}>{t ? TYPES[t][0] : 'Every kind'}</Chip>)}</div>}
        {set > 0 && <p className="soft">Showing {[use && `good for ${use}`, color, style].filter(Boolean).join(', ')}. <button type="button" className="text-btn" onClick={clear}>Clear</button></p>}
        {rails.length ? rails.map(({ k, name, l, more }) => (
          <section className="rail" key={k}><h2><button type="button" onClick={more}>{name}<span className="count">{l.length}</span><Icon of={ChevronRight} /></button></h2>
            <div className="hangers" role="group" aria-label={name}>{l.map(i => <button type="button" className={i.crop ? 'photo' : ''} key={i.id} aria-label={i.name} onClick={() => openPiece(i.id)}><Thumb i={i} /></button>)}</div></section>))
          : shown.length ? <div className="grid">{shown.map(i => <Piece key={i.id} i={i} />)}</div>
          : <Empty title="Nothing matches" text="Try fewer words or clear the filters"><Button label="Clear all" onClick={() => { clear(); setTab(''); }} /></Empty>}
        {samples.length > 0 && <div className="note"><p>{samples.length} sample pieces are here so you can try things out.</p><DeleteButton label="Remove samples" sure="Remove all samples" onDelete={() => tryTo(async () => { for (const i of samples) await dropItem(i); })} /></div>}
      </>}
      <Sheet title="Filters" open={open} close={() => setOpen(false)} foot={<><Button label="Clear" size="lg" onClick={clear} /><Button label={`Show ${shown.length}`} variant="primary" size="lg" width="100%" onClick={() => setOpen(false)} /></>}>
        <h3>Good for</h3><div className="chips">{Object.keys(USES).map(u => <Chip key={u} on={use === u} onClick={() => setUse(use === u ? '' : u)}>{u}</Chip>)}</div>
        <h3>Color</h3><Swatches value={color} pick={c => setColor(c === color ? '' : c)} only={[...new Set(items.map(i => i.color))]} />
        <h3>Style</h3><div className="chips">{STYLES.map(u => <Chip key={u} on={style === u} onClick={() => setStyle(style === u ? '' : u)}>{u}</Chip>)}</div>
      </Sheet>
    </div>
  );
}

const Swatches = ({ value, pick, only }: { value: string; pick: (c: string) => void; only?: string[] }) => <div className="swatches" role="group" aria-label="Color">{Object.entries(COLORS).filter(([c]) => !only || only.includes(c)).map(([c, hex]) => <button type="button" key={c} aria-pressed={value === c} onClick={() => pick(c)}><i className={c === 'Multicolor' ? 'multi' : ''} style={{ background: c === 'Multicolor' ? undefined : hex }} />{c}</button>)}</div>;

/** The tags of one piece. Used for saved pieces and for new ones from a photo. */
export function PieceForm({ t, change }: { t: Tags; change: (t: Tags) => void }) {
  const up = (p: Partial<Tags>) => change({ ...t, ...p });
  return (
    <div className="form">
      <TextInput label="Name" value={t.name} onChange={v => up({ name: v })} />
      <Selector label="Type" value={t.type} onChange={(v: any) => v && up({ type: v, cat: TYPES[v][1] })} options={Object.entries(TABS).map(([k, n]) => ({ type: 'section' as const, title: n, options: ORDER.filter(x => tabOf(x) === k).map(x => ({ value: x, label: TYPES[x][0] })) })) as any} />
      <div><h3>Good for</h3><div className="chips">{Object.keys(USES).map(u => <Chip key={u} on={t.uses.includes(u)} onClick={() => up({ uses: t.uses.includes(u) ? t.uses.filter(x => x !== u) : [...t.uses, u] })}>{u}</Chip>)}</div></div>
      <div><h3>Color</h3><Swatches value={t.color} pick={c => up({ color: c })} /></div>
      <div><h3>Style</h3><SegmentedControl label="Style" layout="fill" value={t.style} onChange={v => up({ style: v })}>{STYLES.map(x => <SegmentedControlItem key={x} value={x} label={x} />)}</SegmentedControl></div>
      <div><h3>Warmth <span className="soft">{WARM[t.warmth]}</span></h3><SegmentedControl label="Warmth" layout="fill" value={String(t.warmth)} onChange={v => up({ warmth: +v })}>{Object.keys(WARM).map(x => <SegmentedControlItem key={x} value={x} label={x} />)}</SegmentedControl></div>
      <TextInput label="Fabric" value={t.fabric} onChange={v => up({ fabric: v })} placeholder="Linen" />
      <Switch label="Fine in rain" value={t.rain} onChange={v => up({ rain: v })} labelPosition="start" labelSpacing="spread" width="100%" />
    </div>
  );
}

export function PieceSheet({ id, close }: { id: string; close: () => void }) {
  useStore();
  const i = get(id), last = useRef<Item>(undefined), [t, setT] = useState<Tags | null>(null), [busy, setBusy] = useState(''), file = useRef<HTMLInputElement>(null), tryTo = useTry(), { occ, wearToday } = useNav();
  if (i) last.current = i;
  useEffect(() => { if (i) setT(clean(i)); }, [id]);
  const p = i || last.current;
  if (!p || !t) return null;
  async function replace(f?: File) {
    if (!f || !p) return;
    setBusy('photo');
    await tryTo(async () => {
      const src = await load(f).catch(() => { throw { say: 'That picture could not be opened. Save it as JPEG and try again.' }; }), z = split(src), cutter = z === 'cut' ? null : z, c = cut({ src, cutter }, cutter ? biggest(cutter) : []), old = p.img;
      const img = await upload(await toBlob(c, 'image/webp', 0.86));
      await editItem(p.id, { img, crop: !z, m: z ? goodFit(measure(c)) : null });
      await dropPhoto(old);
    }, 'Photo replaced');
    setBusy('');
  }
  const wearIt = () => { const ids = (today().picks?.[occ]?.ids || []).filter(get), items = pool(), base = ids.length ? ids : starter(items, occ), spare = starter(items, occ).map(x => get(x)!); wearToday(base.includes(p.id) ? base : put(base, p.cat, p.id, get, spare), occ, today().picks?.[occ]?.title || `${occ} look`); close(); };
  return (
    <Sheet title={p.name} open={!!i} close={close} act={<Button label="Save" variant="primary" isLoading={busy === 'save'} onClick={async () => { setBusy('save'); if (await tryTo(() => editItem(p.id, clean({ ...t, name: t.name.trim() })))) close(); setBusy(''); }} />} foot={<Button label="Wear today" size="lg" width="100%" onClick={wearIt} />}>
      <div className="piece-top"><Thumb i={p} /><div>
        <Button label="Replace photo" isLoading={busy === 'photo'} onClick={() => file.current?.click()} />
        {p.crop && <p className="soft">This one is cropped from a photo of you. A picture of it on its own lets it hang properly.</p>}
        <DeleteButton sure="Delete for good" onDelete={() => tryTo(async () => { await dropItem(p); close(); })} />
      </div></div>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void replace(f); }} />
      <PieceForm t={t} change={setT} />
    </Sheet>
  );
}
