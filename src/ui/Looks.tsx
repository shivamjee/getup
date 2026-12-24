import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { all, blob, dropLook, get, nice, useStore, type Look } from '../lib/store.ts';
import { Chip, DeleteButton, Empty, Sheet, Thumb, ViewSwitch, useNav, useTry } from './bits.tsx';
import { Figure } from './Figure.tsx';
import { Outfit } from './Stage.tsx';

const last = (l: Look) => [...l.worn].sort().at(-1) || '';
const sub = (l: Look) => [l.occ, last(l) ? 'worn ' + nice(last(l)) : 'saved'].filter(Boolean).join(', ');
const Pic = ({ l }: { l: Look }) => (l.img && blob(l.img) ? <img className="shot" src={blob(l.img)} alt="Your photo of this outfit" loading="lazy" /> : <Outfit ids={l.ids} />);

export function Looks() {
  const { looks } = useStore(), { go, wearToday, openPiece } = useNav(), tryTo = useTry(), [occ, setOcc] = useState(''), [open, setOpen] = useState(''), [seen, setSeen] = useState<Look>();
  const mine = looks.filter(l => (l.liked || l.worn.length) && (l.img || l.ids.some(get))).sort((a, b) => last(b).localeCompare(last(a)) || b.at - a.at), occs = [...new Set(mine.map(l => l.occ))], at = occs.includes(occ) ? occ : '';
  const l = looks.find(x => x.id === open) || seen, have = l ? all(l.ids) : [];
  return (
    <div className="page">
      <header className="top"><h1>Looks</h1><span className="count">{mine.length || ''}</span></header>
      {!mine.length ? <Empty figure={<Figure name="rail" />} title="No looks yet" text="Outfits you wear, like or photograph are kept here to wear again"><Button label="Put one together" variant="primary" onClick={() => go('today')} /></Empty> : <>
        {occs.length > 1 && <div className="chips scroll" role="group" aria-label="Occasion"><Chip on={!at} onClick={() => setOcc('')}>All</Chip>{occs.map(o => <Chip key={o} on={at === o} onClick={() => setOcc(o)}>{o}</Chip>)}</div>}
        <div className="look-grid">{mine.filter(x => !at || x.occ === at).map(x => <button type="button" key={x.id} onClick={() => { setSeen(x); setOpen(x.id); }}><Pic l={x} /><b>{x.title}</b><small>{sub(x)}</small></button>)}</div>
      </>}
      {l && <Sheet title={l.title} open={!!open && looks.some(x => x.id === open)} close={() => setOpen('')} tall foot={<><DeleteButton sure="Delete for good" onDelete={() => tryTo(() => dropLook(l))} /><Button label="Wear today" variant="primary" size="lg" width="100%" isDisabled={!have.length} onClick={() => { wearToday(l.ids.filter(get), l.occ, l.title); setOpen(''); }} /></>}>
        {!l.img && <ViewSwitch />}<Pic l={l} /><p className="soft">{sub(l)}{l.worn.length > 1 ? `, ${l.worn.length} times` : ''}</p>{l.note && <p>{l.note}</p>}
        <ul className="worn-list">{have.map(i => <li key={i.id}><button type="button" className="row" onClick={() => { setOpen(''); openPiece(i.id); }}><Thumb i={i} /><span><b>{i.name}</b><small>{i.uses.join(', ')}</small></span></button></li>)}</ul>
        {!have.length && <p className="soft">These pieces are no longer in your closet.</p>}
      </Sheet>}
    </div>
  );
}
