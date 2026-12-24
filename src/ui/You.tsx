import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ChevronRight, Plus, X } from 'lucide-react';
import { fresh, learn } from '../lib/ask.ts';
import { ALWAYS, now, occasions, saveNotes, saveProfile, state, useStore, type Profile } from '../lib/store.ts';
import { COLORS } from '../lib/tags.ts';
import { Icon, IconButton, Letters, Sheet, useNav, useTry } from './bits.tsx';

type Field = 'city' | 'looks' | 'style' | 'days' | 'dress' | 'never';
const FIELDS: Record<Field, { name: string; hint: string; why: string; long?: boolean }> = {
  city: { name: 'City', hint: 'Seattle', why: 'Claude looks up its weather before picking an outfit' },
  looks: { name: 'Looks and build', hint: 'Olive skin, dark hair, 5 ft 6, slim', why: 'Helps Claude choose colors and lengths that suit you. Only Claude sees it, when it picks or packs.', long: true },
  style: { name: 'Style you like', hint: 'Relaxed fit, earth tones, silver jewelry', why: 'Fit, colors and anything you love wearing', long: true },
  days: { name: 'A normal week', hint: 'Office three days, walk to work, gym', why: 'Helps Claude guess how dressed up you need to be', long: true },
  dress: { name: 'Dress code at work', hint: 'Smart casual, no jeans on Mondays', why: 'Used for Office outfits' },
  never: { name: 'Never suggest', hint: 'Shorts, anything orange', why: 'Claude leaves these out every time', long: true },
};

/** The questions about someone and their days. Also the last step of setup. */
export function Answers() {
  const { prof } = useStore(), tryTo = useTry(), [edit, setEdit] = useState<Field | ''>(''), [shown, setShown] = useState<Field>('city'), [v, setV] = useState('');
  const save = (p: Partial<Profile>) => tryTo(() => saveProfile(p)), f = FIELDS[shown];
  const done = async () => { if (await save({ [shown]: v.trim() })) setEdit(''); };
  return (
    <>
      <div className="group">
        {(Object.keys(FIELDS) as Field[]).map(k => <button type="button" className="set" key={k} onClick={() => { setV(prof[k] || ''); setShown(k); setEdit(k); }}><span>{FIELDS[k].name}</span><em className={prof[k] ? '' : 'unset'}>{prof[k] || 'Add'}</em><Icon of={ChevronRight} /></button>)}
        <div className="set"><span>Temperature in</span><SegmentedControl label="Temperature in" value={prof.unit || 'F'} onChange={u => save({ unit: u })}><SegmentedControlItem value="F" label="°F" /><SegmentedControlItem value="C" label="°C" /></SegmentedControl></div>
        <div className="set feel"><span>You usually feel</span><SegmentedControl label="You usually feel" layout="fill" value={prof.temp || 'About average'} onChange={t => save({ temp: t })}><SegmentedControlItem value="Cold" label="Cold" /><SegmentedControlItem value="About average" label="Average" /><SegmentedControlItem value="Warm" label="Warm" /></SegmentedControl></div>
      </div>
      <Sheet title={f.name} open={!!edit} close={() => setEdit('')} act={<Button label="Save" variant="primary" onClick={done} />}>
        {f.long ? <TextArea label={f.name} isLabelHidden value={v} onChange={setV} placeholder={f.hint} htmlMaxLength={300} /> : <TextInput label={f.name} isLabelHidden size="lg" value={v} onChange={x => setV(x.slice(0, 200))} onEnter={done} placeholder={f.hint} />}
        <p className="soft">{f.why}</p>
      </Sheet>
    </>
  );
}

export function You() {
  const s = useStore(), tryTo = useTry(), { go } = useNav(), [occ, setOcc] = useState(''), [add, setAdd] = useState(false), [note, setNote] = useState(''), [shown, setShown] = useState('Everyday'), [text, setText] = useState(''), [busy, setBusy] = useState(false);
  const mine = s.items.filter(i => !i.sample), by = Object.entries(COLORS).map(([c, hex]) => ({ c, hex, n: mine.filter(i => i.color === c).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
  const month = now().slice(0, 7), days = new Set(s.looks.flatMap(l => l.worn).filter(d => d.startsWith(month))).size, news = fresh().length;
  const addOcc = async () => { const v = occ.trim().slice(0, 24); if (!v) return; if ([...occasions(), 'Trip'].some(o => o.toLowerCase() === v.toLowerCase())) return void tryTo(() => { throw { say: `${v} is already there` }; }); if (await tryTo(() => saveProfile({ occ: [...s.prof.occ, v] }))) { setOcc(''); setAdd(false); } };
  useEffect(() => { if (note) { setShown(note); setText(state().notes.text?.[note] || ''); } }, [note]);
  return (
    <div className="page about-you">
      <header className="top"><h1>You</h1></header>
      <section className="palette">
        {by.length ? <>
          <h2><Letters text={by.length > 1 ? `Mostly ${by[0].c.toLowerCase()} and ${by[1].c.toLowerCase()}` : `All ${by[0].c.toLowerCase()}`} /></h2>
          <div className="bolt" role="img" aria-label={by.map(x => `${x.n} ${x.c}`).join(', ')}>{by.map(x => <i key={x.c} className={x.c === 'Multicolor' ? 'multi' : ''} style={{ flexGrow: x.n, background: x.c === 'Multicolor' ? undefined : x.hex }} />)}</div>
          <p>{mine.length === 1 ? '1 piece' : `${mine.length} pieces`}{days ? `, outfits worn on ${days === 1 ? '1 day' : `${days} days`} this month` : ''}</p>
        </> : <><h2>Your colors show up here</h2><p>Add clothes to see what your closet is made of</p><Button label="Add clothes" onClick={() => go('add')} /></>}
      </section>

      <h2>About you</h2><Answers />

      <h2>Occasions</h2>
      <div className="group">
        <div className="set stack"><span>{ALWAYS.join(', ')}</span><em>Always there</em></div>
        {s.prof.occ.map(o => <div className="set" key={o}><span>{o}</span><IconButton of={X} label={`Remove ${o}`} onClick={() => tryTo(() => saveProfile({ occ: s.prof.occ.filter(x => x !== o) }))} /></div>)}
        <button type="button" className="set" onClick={() => setAdd(true)}><span>Add an occasion</span><Icon of={Plus} /></button>
      </div>

      <div className="split"><h2>What Claude has learned</h2><Button label="Update"  isDisabled={!news} isLoading={busy} onClick={async () => { setBusy(true); await tryTo(learn, 'Notes updated'); setBusy(false); }} /></div>
      <p className="soft">{news ? `${news === 1 ? '1 new outfit' : `${news} new outfits`} since the last update. ` : ''}Notes update after about five outfits you wear or like. You can change any of them.</p>
      <div className="group">{[...occasions(), 'Trip'].map(o => <button type="button" className="set stack" key={o} onClick={() => setNote(o)}><span>{o}</span><em className={s.notes.text?.[o] ? '' : 'unset'}>{s.notes.text?.[o] || 'Nothing yet'}</em></button>)}</div>

      <h2>Setup</h2>
      <div className="group"><button type="button" className="set" onClick={() => tryTo(() => saveProfile({ done: false, step: 0 }))}><span>Go through setup again</span><em></em><Icon of={ChevronRight} /></button></div>

      <Sheet title="Add an occasion" open={add} close={() => setAdd(false)} act={<Button label="Add" variant="primary" isDisabled={!occ.trim()} onClick={addOcc} />}><TextInput label="Occasion" isLabelHidden size="lg" value={occ} onChange={v => setOcc(v.slice(0, 24))} onEnter={addOcc} placeholder="Date night" /></Sheet>
      <Sheet title={`${shown} notes`} open={!!note} close={() => setNote('')} act={<Button label="Save" variant="primary" onClick={async () => { const n = state().notes; if (await tryTo(() => saveNotes({ ...n, at: n.at || 0, text: { ...n.text, [shown]: text.trim() }, edited: Date.now() }))) setNote(''); }} />}><TextArea label={`${shown} notes`} isLabelHidden rows={7} value={text} onChange={setText} htmlMaxLength={1200} placeholder="Prefers a jacket over a sweater" /></Sheet>
    </div>
  );
}
