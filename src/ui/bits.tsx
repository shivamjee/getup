/** Small parts used on more than one screen. */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { BottomSheet } from '@astryxdesign/core/BottomSheet';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { X, type LucideIcon } from 'lucide-react';
import { blob, oops } from '../lib/store.ts';
import type { Item } from '../lib/tags.ts';

export type Tab = 'today' | 'closet' | 'looks' | 'trips' | 'you' | 'add';
type Nav = {
  go: (t: Tab) => void; occ: string; setOcc: (o: string) => void;
  /** Puts an outfit on today's stage. */ wearToday: (ids: string[], occ: string, title: string) => void;
  openPiece: (id: string) => void; flat: boolean; setFlat: (f: boolean) => void; showUse: (use: string, words: string) => void;
};
export const Ctx = createContext<Nav>(null!);
export const useNav = () => useContext(Ctx);

export const Icon = ({ of: I, size = 20 }: { of: LucideIcon; size?: number }) => <I size={size} strokeWidth={1.75} aria-hidden />;
export const IconButton = ({ of, label, onClick, pressed, className = '', disabled }: { of: LucideIcon; label: string; onClick?: () => void; pressed?: boolean; className?: string; disabled?: boolean }) =>
  <button type="button" className={'icon-btn ' + className} aria-label={label} title={label} aria-pressed={pressed} onClick={onClick} disabled={disabled}><Icon of={of} /></button>;

/** Text that arrives letter by letter. Motions adapted from kawai-text-animation: slideUp, slotDrop and trackingInContract. */
export function Letters({ text, mode = 'slide', className = '' }: { text: string; mode?: 'slide' | 'slot' | 'track'; className?: string }) {
  if (mode === 'track') return <span key={text} className={'letters-track ' + className}>{text}</span>;
  let n = 0;
  return (
    <span key={text} className={`letters letters-${mode} ${className}`}>
      <span className="sr">{text}</span>
      <span aria-hidden>{text.split(' ').map((w, i, all) => <span className="word" key={i}>{[...w].map((c, j) => <i key={j} style={{ animationDelay: Math.min(n++, 16) * 24 + 'ms' }}>{c}</i>)}{i < all.length - 1 && ' '}</span>)}</span>
    </span>
  );
}

/** A piece on the light backing every picture gets, in both themes, so black clothes never sink into a dark page. */
export const Thumb = ({ i, className = '' }: { i: Item; className?: string }) => <span className={`thumb ${i.crop ? 'photo' : ''} ${className}`}><img src={blob(i.img)} alt="" loading="lazy" draggable={false} /></span>;

/** `act` is for sheets with a field in them: a phone's keyboard covers the bottom of the page and the page is not told, so the button goes to the top. */
export function Sheet({ title, open, close, children, tall, act, foot }: { title: string; open: boolean; close: () => void; children: ReactNode; tall?: boolean; act?: ReactNode; foot?: ReactNode }) {
  return (
    <BottomSheet isOpen={open} onOpenChange={o => !o && close()} label={title} height={tall || act ? 'tall' : 'hug'} padding={0}>
      <div className="sheet"><header><h2>{title}</h2>{act}<IconButton of={X} label="Close" onClick={close} /></header>{children}{foot && <footer>{foot}</footer>}</div>
    </BottomSheet>
  );
}

/** As worn shows how pieces go together. Laid flat shows every piece whole. */
export function ViewSwitch() {
  const { flat, setFlat } = useNav();
  return <div className="view" role="group" aria-label="Show the outfit"><button type="button" aria-pressed={!flat} onClick={() => setFlat(false)}>As worn</button><button type="button" aria-pressed={flat} onClick={() => setFlat(true)}>Laid flat</button></div>;
}

/** Runs a save and says so when it fails. Returns whether it worked. */
export function useTry() {
  const toast = useToast();
  return async (f: () => Promise<unknown> | unknown, done?: string) => {
    try { await f(); if (done) toast({ body: done, type: 'info', uniqueID: 'say' }); return true; }
    catch (e) { toast({ body: oops(e), type: 'error', uniqueID: 'say' }); return false; }
  };
}

/** Asks once more before deleting. */
export function DeleteButton({ label = 'Delete', sure, onDelete }: { label?: string; sure: string; onDelete: () => Promise<unknown> }) {
  const [ask, setAsk] = useState(false), [busy, setBusy] = useState(false);
  return <Button label={ask ? sure : label} variant={ask ? 'destructive' : 'ghost'} isLoading={busy} onClick={async () => { if (!ask) return setAsk(true); setBusy(true); await onDelete(); setBusy(false); setAsk(false); }} />;
}

export const Chip = ({ on, onClick, children }: { on?: boolean; onClick: () => void; children: ReactNode }) => <button type="button" className="chip" aria-pressed={!!on} onClick={onClick}>{children}</button>;
export const Empty = ({ figure, title, text, children }: { figure?: ReactNode; title: string; text: string; children?: ReactNode }) => <div className="empty">{figure}<h2>{title}</h2><p>{text}</p>{children}</div>;
