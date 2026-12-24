import { useEffect, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { ImageUp, X } from 'lucide-react';
import { findWorn, tag } from '../lib/ask.ts';
import { cut, flatten, goodFit, load, measure, split, toBlob, type Photo } from '../lib/photo.ts';
import { addItem, log, names, occasions, oops, putPhotoLook, upload, useStore } from '../lib/store.ts';
import { TYPES, clean, type Tags } from '../lib/tags.ts';
import { Icon, IconButton, Sheet } from './bits.tsx';
import { PieceForm } from './Closet.tsx';

type Shot = { n: number; canvas: HTMLCanvasElement; occ: string; vibe: string; ids: string[]; found?: Piece[]; img?: string };
type Piece = { n: number; canvas: HTMLCanvasElement; crop: boolean; photo?: Photo; ids: number[]; tags?: Tags; shot?: Shot; match: string; img?: string };
let count = 0;

/** Shows a canvas that already exists, without copying it. */
const Canvas = ({ c }: { c: HTMLCanvasElement }) => <span className="canvas" ref={el => { if (el && el.firstChild !== c) el.replaceChildren(c); }} />;

export function Add({ close, onBusy }: { close?: () => void; onBusy?: (b: boolean) => void }) {
  const { items } = useStore(), file = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState('flat'), [pieces, setPieces] = useState<Piece[]>([]), [shots, setShots] = useState<Shot[]>([]), [review, setReview] = useState(false), [on, setOn] = useState<number[]>([]), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [edit, setEdit] = useState<number | null>(null), [over, setOver] = useState(false);
  const flat = mode === 'flat', idle = !pieces.length && !shots.length, sel = pieces.filter(p => on.includes(p.n)), ed = pieces.find(p => p.n === edit);
  useEffect(() => onBusy?.(!idle || busy), [idle, busy]);
  const reset = () => { setPieces([]); setShots([]); setReview(false); setOn([]); setMsg(''); };
  const run = async (f: () => Promise<void>) => { if (busy) return; setBusy(true); try { await f(); } catch (e) { setMsg(oops(e)); } setBusy(false); };

  const take = (files: File[]) => run(async () => {
    const max = flat ? 12 : 6, list = files.slice(0, max), bad: string[] = [], whole: string[] = [], got: Piece[] = [], took: Shot[] = [];
    for (const [n, f] of list.entries()) {
      setMsg(list.length > 1 ? `Opening photo ${n + 1} of ${list.length}` : 'Opening your photo');
      await new Promise(r => setTimeout(r));
      try {
        const src = await load(f);
        if (!flat) { took.push({ n: ++count, canvas: flatten(src, '#fff', 1300), occ: 'Everyday', vibe: '', ids: [] }); continue; }
        const z = split(src), photo: Photo = { src, cutter: z === 'cut' ? null : z };
        if (!z) whole.push(f.name);
        for (const ids of photo.cutter?.groups || [[]]) got.push({ n: ++count, photo, ids, crop: !z, canvas: cut(photo, ids), match: '' });
      } catch { bad.push(f.name); }
    }
    setPieces(p => [...p, ...got]); setShots(s => [...s, ...took]); setReview(false);
    setMsg([files.length > max && `Added the first ${max} photos. Do the rest next.`, whole.length && `The background was not plain enough to cut around ${whole.join(', ')}, so it was kept whole.`, bad.length && `Could not open ${bad.join(', ')}. Save as JPEG and try again.`].filter(Boolean).join(' '));
  });
  const join = () => { const [a, ...rest] = sel, ids = sel.flatMap(p => p.ids); setPieces(pieces.filter(p => !rest.includes(p)).map(p => (p === a ? { ...p, ids, canvas: cut(p.photo!, ids) } : p))); setOn([]); };
  const tagAll = () => run(async () => {
    const todo = pieces.filter(p => !p.tags), got: Record<number, Tags> = {};
    setMsg('Claude is looking at your clothes. This can take a minute.');
    // Whatever came back before a failure is kept, so trying again only asks about the rest.
    try { await tag(todo.map(p => p.canvas), (i, t) => { got[todo[i].n] = t; }); } finally { setPieces(l => l.map(p => (got[p.n] ? { ...p, tags: got[p.n] } : p))); }
    setReview(true); setMsg('');
  });
  const byHand = () => { setPieces(pieces.map(p => ({ ...p, tags: p.tags || clean({}) }))); setReview(true); setMsg(''); };
  const findAll = () => run(async () => {
    for (const [n, s] of shots.entries()) {
      if (s.found) continue;
      setMsg(shots.length > 1 ? `Claude is looking at photo ${n + 1} of ${shots.length}` : 'Claude is looking at your photo');
      const r = await findWorn(s.canvas);
      s.vibe = r.vibe; s.found = r.pieces.map(p => ({ ...p, n: ++count, shot: s, crop: true, ids: [] }));
    }
    const all = shots.flatMap(s => s.found!);
    if (!all.length) { setShots([]); setMsg('Claude could not make out any clothes. Try a clearer, full-length photo.'); return; }
    setPieces(all); setReview(true); setMsg('');
  });
  const save = () => run(async () => {
    let left = pieces, rest = shots;
    const total = pieces.length;
    try {
      for (const p of pieces) {
        setMsg(`Saving ${total - left.length + 1} of ${total}`);
        let id = p.match;
        if (!id) { p.img ??= await upload(await toBlob(p.canvas, 'image/webp', 0.86)); id = await addItem({ ...clean(p.tags), img: p.img, crop: p.crop, ...(p.crop ? {} : { m: goodFit(measure(p.canvas)) }) }); }
        p.shot?.ids.push(id); left = left.filter(x => x !== p);
      }
      for (const s of shots) {
        if (s.ids.length) { s.img ??= await upload(await toBlob(s.canvas, 'image/jpeg', 0.85)); const ids = [...new Set(s.ids)]; await putPhotoLook(ids, s.occ, s.img, s.vibe); void log(s.occ, `Wore and photographed: ${names(ids)}. ${s.vibe}`).catch(() => {}); }
        rest = rest.filter(x => x !== s);
      }
      reset(); if (close) close(); else setMsg('Saved. Add more, or go on.');
    } catch (e) { setPieces(left); setShots(rest); throw e; }
  });
  const patch = (n: number, p: Partial<Piece>) => setPieces(l => l.map(x => (x.n === n ? { ...x, ...p } : x)));

  const foot = review ? <><Button label="Back" size="lg" isDisabled={busy} onClick={() => { setReview(false); if (shots.length) setPieces([]); setMsg(''); }} /><Button label={shots.length ? 'Save outfits' : pieces.length === 1 ? 'Save 1 piece' : `Save ${pieces.length} pieces`} variant="primary" size="lg" width="100%" isLoading={busy} onClick={save} /></>
    : shots.length ? <><Button label="Start over" size="lg" isDisabled={busy} onClick={reset} /><Button label="Find the clothes" variant="primary" size="lg" width="100%" isLoading={busy} onClick={findAll} /></>
    : pieces.length ? <><Button label="Tag by hand" size="lg" isDisabled={busy} onClick={byHand} /><Button label="Tag with Claude" variant="primary" size="lg" width="100%" isLoading={busy} onClick={tagAll} /></> : null;
  return (
    <div className="adding">
      <div className="page">
        <header className="top"><h1>{review ? 'Check the tags' : shots.length ? 'Worn for' : pieces.length ? (pieces.length === 1 ? '1 piece found' : `${pieces.length} pieces found`) : 'Add clothes'}</h1>{close && <IconButton of={X} label="Close" onClick={close} />}</header>
        {idle && <>
          <SegmentedControl label="What is in your photos" layout="fill" value={mode} onChange={v => { setMode(v); setMsg(''); }}><SegmentedControlItem value="flat" label="Clothes laid out" /><SegmentedControlItem value="worn" label="Outfits you wore" /></SegmentedControl>
          <button type="button" className="drop" data-over={over} disabled={busy} onClick={() => file.current?.click()} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); void take([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); }}>
            {flat ? <Laid /> : <Mirror />}<b><Icon of={ImageUp} />Choose photos</b><small>{flat ? 'Several pieces in one photo, not touching. Getup cuts them apart.' : 'Mirror selfies and full-length photos. Claude finds each piece.'}</small>
          </button>
          <ol className="how">{(flat ? ['Put down a plain sheet near a window. White clothes need a darker sheet.', 'Lay out 4 to 6 pieces with a hand’s width between them.', 'Stand above them and take one photo.'] : ['Pick photos where most of the outfit shows, and crop out other people.', 'Say what each outfit was for.', 'Claude lists the pieces and checks which you already have.']).map(x => <li key={x}>{x}</li>)}</ol>
          <p className="soft">Pictures from a shop work too. Piles, folded stacks and videos do not. On a computer, export HEIC photos as JPEG first.</p>
        </>}
        <p role="status" className="status">{msg}</p>
        {!review && shots.length > 0 && <div className="shots">{shots.map(s => <div key={s.n}><Canvas c={s.canvas} /><Selector label="Occasion" isLabelHidden value={s.occ} options={[...occasions(), 'Trip']} onChange={(v: any) => setShots(l => l.map(x => (x === s ? { ...x, occ: v } : x)))} /></div>)}</div>}
        {!review && shots.length > 0 && <p className="soft">Claude looks at each photo once. The photos stay in your private Looks.</p>}
        {!review && !shots.length && pieces.length > 0 && <>
          <div className="tools"><p className="soft">{on.length ? `${on.length} selected` : 'Select two that belong together to join them'}</p><Button label="Join" isDisabled={!(sel.length > 1 && sel[0].photo?.cutter && sel.every(p => p.photo === sel[0].photo))} onClick={join} /><Button label="Remove" isDisabled={!sel.length} onClick={() => { setPieces(pieces.filter(p => !on.includes(p.n))); setOn([]); }} /><Button label="Start over" variant="ghost" onClick={reset} /></div>
          <div className="grid">{pieces.map((p, k) => <button type="button" className="piece" key={p.n} aria-label={`Piece ${k + 1}`} aria-pressed={on.includes(p.n)} onClick={() => setOn(on.includes(p.n) ? on.filter(x => x !== p.n) : [...on, p.n])}><Canvas c={p.canvas} /></button>)}</div>
        </>}
        {review && <><p className="soft">Outfit picks rely on these, so fix anything that is off</p><ul className="review">{pieces.map(p => { const same = items.find(i => i.id === p.match); return (
          <li key={p.n}><button type="button" className="row" onClick={() => setEdit(p.n)}><Canvas c={p.canvas} /><span><b>{same ? same.name : p.tags!.name}</b><small>{same ? 'Already in your closet' : [TYPES[p.tags!.type][0], p.tags!.color, p.tags!.uses.join(', ')].join(' · ')}</small></span></button><IconButton of={X} label="Leave this one out" onClick={() => { const l = pieces.filter(x => x !== p); setPieces(l); if (!l.length) reset(); }} /></li>); })}</ul></>}
      </div>
      {foot && <div className="actions">{foot}</div>}
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => { const l = [...(e.target.files || [])]; e.target.value = ''; if (l.length) void take(l); }} />
      <Sheet title="Edit tags" open={!!ed} close={() => setEdit(null)} act={<Button label="Done" variant="primary" onClick={() => setEdit(null)} />}>
        {ed?.tags && <>
          {ed.shot && <Selector label="Which piece is this" value={ed.match || 'new'} options={[{ value: 'new', label: 'A new piece' }, ...items.map(i => ({ value: i.id, label: i.name }))]} onChange={(v: any) => patch(ed.n, { match: v === 'new' ? '' : v })} />}
          {!ed.match && <PieceForm t={ed.tags} change={tags => patch(ed.n, { tags })} />}
        </>}
      </Sheet>
    </div>
  );
}

const Laid = () => <svg viewBox="0 0 220 96" aria-hidden><rect x="4" y="4" width="212" height="88" rx="4" /><path d="M34 26l14-7q9 7 18 0l14 7 7 16-11 5v32H38V47l-11-5zM112 19h30l5 60h-13l-7-44-7 44h-13zM168 42q8 2 13-5l9 9q8 2 10 9v5h-32zM172 66q8 2 13-5l9 9q8 2 10 9v5h-32z" /></svg>;
const Mirror = () => <svg viewBox="0 0 220 96" aria-hidden><rect x="78" y="4" width="64" height="88" rx="4" /><circle cx="110" cy="20" r="7" /><path d="M97 32h26l6 24-7 2-3-10v14l3 26h-9l-3-22-3 22h-9l3-26V48l-3 10-7-2zM122 40l8-8v-8" /></svg>;
