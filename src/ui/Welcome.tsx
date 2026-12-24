import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { saveProfile, useStore } from '../lib/store.ts';
import { Letters, useTry } from './bits.tsx';
import { Add } from './Add.tsx';
import { Figure } from './Figure.tsx';
import { Answers } from './You.tsx';

export function Welcome() {
  const { prof, items } = useStore(), tryTo = useTry(), [busy, setBusy] = useState(false), step = Math.min(2, Math.max(0, +(prof.step || 0)));
  const go = (n: number) => tryTo(async () => { await saveProfile(n > 2 ? { done: true, step: 2 } : { step: n }); if (n > 2) location.hash = 'today'; });
  return (
    <main className="welcome">
      {step === 0 ? <div className="hello"><Figure name="rail" /><h1 className="mark"><Letters text="Getup" mode="track" /></h1><p>Your own clothes on one rail. Swipe an outfit together, or let Claude pick one for the weather and your day.</p></div>
        : step === 1 ? <Add onBusy={setBusy} /> : <div className="page"><header className="top"><h1>Your days</h1></header><p className="soft">All optional. Claude reads this every time it picks an outfit.</p><Answers /></div>}
      {!(step === 1 && busy) && <footer className="actions">{step > 0 && <Button label="Back" size="lg" onClick={() => go(step - 1)} />}<Button label={step === 0 ? 'Get started' : step === 2 ? 'Open my closet' : items.some(i => !i.sample) ? 'Next' : 'Skip for now'} variant="primary" size="lg" width="100%" onClick={() => go(step + 1)} /></footer>}
    </main>
  );
}
