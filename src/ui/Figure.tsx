/** A Hairline line figure that answers the pointer. The engine is src/figures/kernel.js, kept as it came.
 *  Engine and figures are plain scripts, so Hairline's own checks still run on them. vite.config.ts gives them their exports. */
import { useEffect, useRef } from 'react';
import HL from '../figures/kernel.js';
import rail from '../figures/rail.js';
import bag from '../figures/case.js';

type Def = { means: string; range: number[]; tour: ([number, number] | null)[]; mount: (at: { stage: HTMLElement; svg: SVGSVGElement; read: HTMLElement }, v: number) => { destroy: () => void } };
export function Figure({ name }: { name: 'rail' | 'case' }) {
  const box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), d: Def = name === 'rail' ? rail : bag;
  useEffect(() => {
    HL.inject(document);
    const f = d.mount({ stage: box.current!, svg: svg.current!, read: document.createElement('span') }, d.range[1]);
    const lap = setTimeout(() => (stop = HL.tour(box.current, d.tour)?.stop), 700); // one lap, so a still screen shows it can move
    let stop: (() => void) | undefined;
    return () => { clearTimeout(lap); stop?.(); f.destroy(); };
  }, [name]);
  return <div className="figure" ref={box} data-hairline role="img" aria-label={d.means}><svg ref={svg} viewBox="0 0 400 320" /></div>;
}
