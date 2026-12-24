/** The outfit, as worn or laid flat. `Outfit` only shows it; `Mixer` lets a finger slide each garment out for the next one, `Strip` shows what comes before and after it. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { usePanGesture } from '@astryxdesign/core/hooks';
import { Ban, ChevronRight, Lock } from 'lucide-react';
import { FRAME, SLOTS, choices, hang, put, slotAt, spread, starter, type Hung } from '../lib/outfit.ts';
import { all, blob, get } from '../lib/store.ts';
import type { Cat, Item } from '../lib/tags.ts';
import { Thumb, useNav } from './bits.tsx';

const LAYER: Cat[] = ['bottom', 'shoes', 'dress', 'top', 'layer', 'outer', 'extra'];

function Garment({ p, at, cls = '' }: { p: Hung; at?: string; cls?: string }) {
  const { i, w, h, clip, open, boxed } = p, src = blob(i.img);
  const style: CSSProperties = { width: `calc(${w} * var(--u))`, height: `calc(${h} * var(--u))`, zIndex: LAYER.indexOf(i.cat), transform: `translate(calc(50cqw + ${p.x} * var(--u)${at ? ' + ' + at : ''}), calc((100cqh - ${FRAME.h} * var(--u)) / 2 + ${p.y - FRAME.y} * var(--u)))` };
  const half = (d: number): CSSProperties => ({ clipPath: `inset(0 ${(d < 0 ? 0.5 : clip) * 100}% 0 ${(d > 0 ? 0.5 : clip) * 100}%)`, transformOrigin: `50% ${(-p.y / h) * 100}%`, transform: `rotate(${-d * 5.7}deg)` });
  return (
    <span className={`garment ${boxed ? 'boxed' : ''} ${cls}`} style={style}>
      {open ? [-1, 1].map(d => <img key={d} src={src} alt="" style={half(d)} draggable={false} />) : <img src={src} alt="" style={clip ? { clipPath: `inset(0 ${clip * 100}%)` } : undefined} draggable={false} />}
    </span>
  );
}

export function Outfit({ ids, label }: { ids: string[]; label?: string }) {
  const l = all(ids), lay = useNav().flat ? spread : hang;
  return <div className="stage still" role="img" aria-label={label || l.map(i => i.name).join(', ')}>{lay(l).map(p => <Garment key={p.i.id} p={p} />)}</div>;
}

type Drag = { slot: Cat; to: Record<number, string[] | undefined>; settle?: boolean };

export function Mixer({ ids, items, occ, slot, setSlot, change }: { ids: string[]; items: Item[]; occ: string; slot: Cat; setSlot: (c: Cat) => void; change: (ids: string[]) => void }) {
  const box = useRef<HTMLDivElement>(null), from = useRef({ x: 0, y: 0 }), fresh = useRef(true);
  const [drag, setDrag] = useState<Drag | null>(null), [gone, setGone] = useState<{ hung: Hung[]; dir: number } | null>(null), lay = useNav().flat ? spread : hang;
  const spare = useMemo(() => all(starter(items, occ)), [items, occ]);
  const curOf = (c: Cat) => ids.find(id => get(id)?.cat === c) ?? null;
  const listOf = (c: Cat) => { const l = choices(items, c, occ, curOf(c)), now = curOf(c); return now && !l.includes(now) ? [...l, now] : l; };
  const nextOf = (c: Cat, d: number) => { const l = listOf(c), n = l[l.indexOf(curOf(c)) + d]; return n === undefined ? undefined : put(ids, c, n, get, spare); };
  const sides = (c: Cat): Drag => ({ slot: c, to: { [-1]: nextOf(c, -1), 1: nextOf(c, 1) } });
  const slide = (x: number) => box.current?.style.setProperty('--dx', x + 'px');

  const hung = useMemo(() => lay(all(ids)), [ids, items, lay]);
  const timer = useRef(0);
  const later = (f: () => void) => { clearTimeout(timer.current); timer.current = window.setTimeout(f, 320); };
  useEffect(() => () => clearTimeout(timer.current), []);

  function commit(d: number, to: string[]) {
    setGone({ hung: hung.filter(p => !to.includes(p.i.id)), dir: d }); setDrag(null); slide(0); change(to);
    later(() => setGone(null));
  }
  function step(d: number, c = slot) {
    const to = nextOf(c, d);
    if (!to) return;
    fresh.current = false; slide(0); setGone(null); setDrag(sides(c)); // the next piece waits off to the side for a frame, then slides in
    requestAnimationFrame(() => requestAnimationFrame(() => commit(d, to)));
  }

  usePanGesture(box, {
    axis: 'x', onPan: ({ state, translation: { x }, velocity }) => {
      const el = box.current!, w = el.clientWidth;
      if (state === 'began') {
        fresh.current = false;
        const r = el.getBoundingClientRect(), u = Math.min(r.width / FRAME.w, r.height / FRAME.h);
        const hit = slotAt(hung, (from.current.x - r.left - r.width / 2) / u, (from.current.y - r.top - (r.height - FRAME.h * u) / 2) / u + FRAME.y);
        const c = curOf(slot) && hit ? hit : slot; // an empty slot keeps the swipe, or there would be no way to fill it
        clearTimeout(timer.current); setGone(null); setSlot(c); setDrag(sides(c)); slide(0); return;
      }
      if (!drag) return;
      const d = x < 0 ? 1 : -1, to = drag.to[d];
      if (state === 'changed') return slide(to ? x : x * 0.2);
      if (state === 'ended' && to && (Math.abs(x) > w * 0.22 || velocity.x * -d > 350)) return commit(d, to);
      setDrag({ ...drag, settle: true }); slide(0); later(() => setDrag(null));
    },
  });

  // One entry per piece on stage, keyed and ordered by id, so a piece that lands keeps its element and its motion.
  const show = new Map<string, { p: Hung; at?: string; cls: string }>();
  for (const p of hung) { const moves = drag && Object.values(drag.to).some(t => t && !t.includes(p.i.id)) || (drag && p.i.cat === drag.slot); show.set(p.i.id, { p, at: moves ? 'var(--dx)' : undefined, cls: moves && !drag!.settle ? 'drag' : p.i.cat === slot && fresh.current ? 'tug' : '' }); }
  if (drag) for (const d of [-1, 1]) for (const p of lay(all(drag.to[d] || []))) if (!show.has(p.i.id)) show.set(p.i.id, { p, at: `${d * 100}cqw + var(--dx)`, cls: drag.settle ? '' : 'drag' });
  if (gone) for (const p of gone.hung) if (!show.has(p.i.id)) show.set(p.i.id, { p, at: `${-gone.dir * 100}cqw`, cls: '' });

  const slots = slotsOf(items);
  const key = (e: React.KeyboardEvent) => {
    const k = slots.findIndex(([c]) => c === slot), d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key], v = ({ ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[e.key];
    if (d) step(d); else if (v && slots[k + v]) setSlot(slots[k + v][0]); else return;
    e.preventDefault();
  };
  return (
    <div className="stage" ref={box} tabIndex={0} role="group" aria-label={`Outfit: ${all(ids).map(i => i.name).join(', ')}. Left and right change the ${slots.find(s => s[0] === slot)?.[1].toLowerCase()}, up and down choose what to change.`} onKeyDown={key}
      onPointerDown={e => { from.current = { x: e.clientX, y: e.clientY }; }}
      onClick={e => { const r = box.current!.getBoundingClientRect(), u = Math.min(r.width / FRAME.w, r.height / FRAME.h), c = slotAt(hung, (e.clientX - r.left - r.width / 2) / u, (e.clientY - r.top - (r.height - FRAME.h * u) / 2) / u + FRAME.y); if (c) { fresh.current = false; setSlot(c); } }}>
      {[...show].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, s]) => <Garment key={id} {...s} />)}
    </div>
  );
}

export const slotsOf = (items: Item[]) => SLOTS.filter(([c]) => items.some(i => i.cat === c));

const STEP = 72; // a 64px picture and the 8px beside it, as in app.css
/** Every piece for one slot in a row. The one in the middle is on the outfit, so scrolling the row tries them on. Pressing that one keeps it for Claude's next pick. */
export function Strip({ slot, name, ids, items, occ, change, keep, lock, showAll }: { slot: Cat; name: string; ids: string[]; items: Item[]; occ: string; change: (ids: string[]) => void; keep: string[]; lock: (id: string) => void; showAll: () => void }) {
  const row = useRef<HTMLDivElement>(null), mine = useRef(false), moved = useRef(0), cur = ids.find(id => get(id)?.cat === slot) ?? null;
  const spare = useMemo(() => all(starter(items, occ)), [items, occ]);
  // A top and a bottom are never left out, so "None" is not offered for them. In a dress neither is on, and nothing in their rows is marked.
  const list = useMemo(() => choices(items, slot, occ, cur).filter(id => id || (slot !== 'top' && slot !== 'bottom')), [items, slot, occ]), at = list.indexOf(cur), on = !!cur && keep.includes(cur);
  const wear = (id: string | null | undefined) => { if (id !== undefined && id !== cur) change(put(ids, slot, id, get, spare)); };
  const center = (behavior: ScrollBehavior) => { if (at < 0) return; mine.current = false; row.current!.scrollTo({ left: at * STEP, behavior }); };
  const latest = useRef(center); latest.current = center;
  // Follows a change made elsewhere, but never pulls the row back from under a finger.
  useEffect(() => { if (Date.now() - moved.current > 200 && Math.round(row.current!.scrollLeft / STEP) !== at) center(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'); }, [at, list]);
  useEffect(() => { const o = new ResizeObserver(() => latest.current('auto')); o.observe(row.current!); return () => o.disconnect(); }, []);
  const hold = () => { mine.current = true; };
  return (
    <div className="try">
      <button type="button" className="try-name" onClick={showAll} aria-label={`See all: ${name}`}>{name}<ChevronRight size={16} strokeWidth={1.75} aria-hidden /></button>
      <div className="strip" ref={row} role="group" aria-label={name} onTouchStart={hold} onPointerDown={hold} onWheel={hold}
        onScroll={e => { if (!mine.current) return; moved.current = Date.now(); wear(list[Math.round(e.currentTarget.scrollLeft / STEP)]); }}
        onKeyDown={e => { const d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key], to = at + d; if (!d || list[to] === undefined) return; e.preventDefault(); wear(list[to]); (e.currentTarget.children[to] as HTMLElement).focus({ preventScroll: true }); }}>
        {list.map((id, n) => { const worn = n === at, kept = worn && on; return (
          <button type="button" key={id || 'none'} aria-pressed={worn} data-kept={kept || undefined} aria-label={id ? get(id)?.name + (kept ? ', kept for the next pick' : '') : `No ${name.toLowerCase()}`} aria-description={worn && id ? (kept ? 'Press to stop keeping it' : 'Press to keep it in the next pick') : undefined} tabIndex={n === Math.max(at, 0) ? 0 : -1} onClick={() => { moved.current = 0; if (worn && id) lock(id); else wear(id); }}>
            {id && get(id) ? <Thumb i={get(id)!} /> : <span className="thumb"><Ban size={20} strokeWidth={1.75} aria-hidden /></span>}{kept && <span className="kept"><Lock size={12} strokeWidth={2.5} aria-hidden /></span>}
          </button>); })}
      </div>
    </div>
  );
}
