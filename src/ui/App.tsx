import { useEffect, useMemo, useRef, useState } from 'react';
import { CloudOff, Images, Luggage, Shirt, UserRound, type LucideIcon } from 'lucide-react';
import { useToast } from '@astryxdesign/core/Toast';
import { ALWAYS, get, occasions, onSaveError, oops, savePick, todayOnly, useStore } from '../lib/store.ts';
import { tidy } from '../lib/outfit.ts';
import { useOf } from '../lib/tags.ts';
import { Ctx, Empty, Icon, Letters, type Tab } from './bits.tsx';
import { Add } from './Add.tsx';
import { Closet, PieceSheet } from './Closet.tsx';
import { Figure } from './Figure.tsx';
import { Looks } from './Looks.tsx';
import { Today } from './Today.tsx';
import { Trips } from './Trips.tsx';
import { Welcome } from './Welcome.tsx';
import { You } from './You.tsx';

/** The rail from the logo, as an icon beside the lucide set. */
const Rail = (({ size = 24, strokeWidth = 2 }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9.6 6.2A2.4 2.4 0 1 1 12 8.600V10.600L2.900 16.400A1.300 1.300 0 0 0 3.600 18.800H20.400A1.300 1.300 0 0 0 21.100 16.400L12 10.600" /></svg>) as unknown as LucideIcon;
const TABS: [Tab, string, LucideIcon][] = [['today', 'Today', Shirt], ['closet', 'Closet', Rail], ['looks', 'Looks', Images], ['trips', 'Trips', Luggage], ['you', 'You', UserRound]];
const OLD: Record<string, Tab> = { build: 'today', style: 'you', profile: 'you', trip: 'trips' }; // addresses from the first version
const read = (): Tab => { const h = location.hash.slice(1); return OLD[h] || (h === 'add' || TABS.some(t => t[0] === h) ? (h as Tab) : 'today'); };

const kept = () => { try { return localStorage.getItem('view') === 'flat'; } catch { return false; } };

/** On some phones the frame Claude gives the page runs past the bottom of the screen. This finds out how much of it can be seen, and the layout stops there. */
export function Seen() {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(l => { const { intersectionRect: r, boundingClientRect: b } = l.at(-1)!; if (r.height > 200) document.documentElement.style.setProperty('--hid', Math.max(0, Math.round(b.bottom - r.bottom)) + 'px'); }, { threshold: Array.from({ length: 101 }, (_, n) => n / 100) });
    io.observe(el.current!); return () => io.disconnect();
  }, []);
  return <i ref={el} className="seen" aria-hidden />;
}

export function App() {
  const s = useStore(), toast = useToast();
  const [tab, setTab] = useState<Tab>(read), [chosen, setOcc] = useState('Everyday'), [piece, setPiece] = useState(''), [flat, putFlat] = useState(kept), [filter, setFilter] = useState({ use: '', words: '', n: 0 });
  useEffect(() => { const f = () => setTab(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => onSaveError(e => toast({ body: oops(e), type: 'error', uniqueID: 'say' })), [toast]);
  const occ = [...occasions(), ...todayOnly()].includes(chosen) ? chosen : ALWAYS[0];
  const nav = useMemo(() => {
    const go = (t: Tab) => { location.hash = t; setTab(t); };
    return {
      go, occ, setOcc, openPiece: setPiece, flat, setFlat: (f: boolean) => { putFlat(f); try { localStorage.setItem('view', f ? 'flat' : 'worn'); } catch { /* only a convenience */ } },
      wearToday: (ids: string[], o: string, title: string) => { const at = o === 'Trip' || !o ? ALWAYS[0] : o; savePick(at, { ids: tidy(ids, get), title, why: {} }); setOcc(at); go('today'); },
      showUse: (use: string, words: string) => { setFilter(f => ({ use, words, n: f.n + 1 })); go('closet'); },
    };
  }, [occ, flat]);

  if (s.status !== 'ready') return s.status === 'failed'
    ? <main className="wait"><Empty figure={<Icon of={CloudOff} />} title="Your closet cannot be opened here" text="Open this page on claude.ai while signed in" /></main>
    : <main className="wait"><Figure name="rail" /><h1 className="mark"><Letters text="Getup" mode="track" /></h1><p role="status">{s.status === 'slow' ? 'Your closet is taking a while to open. Check your connection.' : 'Opening your closet'}</p></main>;
  if (!s.prof.done) return <Ctx.Provider value={nav}><Welcome /></Ctx.Provider>;

  // Every tab stays mounted and only hides, so each one keeps its place when you come back to it.
  const pane = (t: Tab, el: React.ReactNode) => <section className={'pane ' + t} data-on={tab === t} inert={tab !== t} aria-label={t === 'add' ? 'Add clothes' : TABS.find(x => x[0] === t)![1]}>{el}</section>;
  return (
    <Ctx.Provider value={nav}>
      <div className="app">
        <main>{pane('today', <Today />)}{pane('closet', <Closet key={filter.n} start={filter} />)}{pane('looks', <Looks />)}{pane('trips', <Trips />)}{pane('you', <You />)}{pane('add', <Add close={() => nav.go('closet')} />)}</main>
        <nav aria-label="Main">
          {TABS.map(([t, name, icon]) => <button type="button" key={t} aria-current={tab === t || (t === 'closet' && tab === 'add') ? 'page' : undefined} onClick={() => nav.go(t)}><Icon of={icon} /><span>{name}</span></button>)}
        </nav>
      </div>
      <PieceSheet id={piece} close={() => setPiece('')} />
    </Ctx.Provider>
  );
}
