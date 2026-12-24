/** Drawn clothes for local work, served at /_blob/<shape>-<rrggbb>. Never part of the built app. */
import type { IncomingMessage, ServerResponse } from 'node:http';

const mix = (h: string, t: number) => '#' + [0, 2, 4].map(k => { const v = parseInt(h.slice(k, k + 2), 16); return Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t).toString(16).padStart(2, '0'); }).join('');
const LONG = 'M66 14Q100 26 134 14L160 26Q176 36 180 60L194 168L172 174L152 88L154 196H46L48 88L28 174L6 168L20 60Q24 36 40 26Z';
const SHORT = 'M66 14Q100 28 134 14L162 26Q172 32 176 44L192 88L160 100L152 78L153 190H47L48 78L40 100L8 88L24 44Q28 32 38 26Z';
const COLLAR = 'M66 14L100 40L134 14L142 24L118 56L100 40L82 56L58 24Z';
type S = { w: number; h: number; d: string; more: (l: string, d: string, dd: string) => string };
const line = (d: string, c: string, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const buttons = (n: number, y: number, s: number, c: string, x = 100) => Array.from({ length: n }, (_, i) => `<circle cx="${x}" cy="${y + i * s}" r="1.7" fill="${c}"/>`).join('');
const folds = (d: string) => line('M48 90Q54 130 47 190M152 90Q146 130 153 190M70 150Q84 170 78 194M128 140Q118 168 124 194', d, 5).replace('<path', '<path opacity=".28" filter="url(#b)"');
const LEGS = 'M44 6H136L148 250L102 252L91 84L80 252L32 250Z';
const SHAPES: Record<string, S> = {
  tee: { w: 200, h: 204, d: SHORT, more: (l, d) => folds(d) + line('M72 17Q100 40 128 17', d, 2) + line('M66 14Q100 50 134 14', d) + line('M47 183H153M12 82L42 94M188 82L158 94', d, 1) },
  polo: { w: 200, h: 204, d: SHORT, more: (l, d, dd) => folds(d) + `<path d="${COLLAR}" fill="${l}" stroke="${d}"/>` + line('M100 40V84M92 46V84H108V46', d) + buttons(2, 56, 16, dd) },
  shirt: { w: 200, h: 210, d: LONG, more: (l, d, dd) => folds(d) + `<path d="${COLLAR}" fill="${l}" stroke="${d}"/>` + line('M94 48V196M106 48V196M114 82H138V108L126 114L114 108Z', d, 1) + buttons(6, 62, 24, dd) },
  sweater: { w: 200, h: 210, d: LONG, more: (l, d) => folds(d) + line('M66 14Q100 50 134 14M72 16Q100 42 128 16', d, 2) + line('M46 180H154M8 156L30 162M192 156L170 162', d, 1.6) + line(Array.from({ length: 26 }, (_, i) => `M${49 + i * 4.1} 182V195`).join(''), d, 0.8) + line('M54 104H146M54 120H146M54 136H146', d, 0.5) },
  hoodie: { w: 200, h: 210, d: LONG, more: (l, d, dd) => folds(d) + `<path d="M62 16Q64 4 100 4T138 16Q132 48 100 60Q68 48 62 16Z" fill="${l}" stroke="${d}"/><path d="M76 16Q100 6 124 16Q120 40 100 48Q80 40 76 16Z" fill="${dd}"/>` + line('M92 52V92M108 52V88', '#eee', 2) + line('M66 134H134L144 176H56ZM46 184H154M8 156L30 162M192 156L170 162', d, 1.4) },
  jacket: { w: 200, h: 210, d: LONG, more: (l, d, dd) => folds(d) + line('M66 14Q100 56 134 14M74 16Q100 44 126 16', d, 2) + line('M100 44V196', dd, 2.6) + line('M66 120L74 152M134 120L126 152', dd, 1.6) + line('M46 180H154M8 156L30 162M192 156L170 162', d, 1.6) + line(Array.from({ length: 26 }, (_, i) => `M${49 + i * 4.1} 182V195`).join(''), d, 0.8) },
  blazer: { w: 200, h: 214, d: LONG, more: (l, d, dd) => folds(d) + `<path d="M66 14L100 112L78 70L66 66L72 56L52 20ZM134 14L100 112L122 70L134 66L128 56L148 20Z" fill="${l}" stroke="${d}"/><path d="M72 17L100 104L128 17Q100 30 72 17Z" fill="${dd}"/>` + line('M100 112V196M58 142H84V150H58M142 142H116V150H142M120 90H138', d, 1.4) + buttons(2, 126, 22, dd, 103) },
  jeans: { w: 180, h: 258, d: LEGS, more: (l, d) => line('M43 18H137M90 18V58Q84 66 76 62M48 20Q50 40 70 42M132 20Q130 40 110 42', d, 1.6) + `<ellipse cx="62" cy="104" rx="11" ry="36" fill="${l}" opacity=".5" filter="url(#b)"/><ellipse cx="120" cy="104" rx="11" ry="36" fill="${l}" opacity=".5" filter="url(#b)"/>` + line('M33 240H80M102 242H147', d, 1) },
  chinos: { w: 180, h: 258, d: LEGS, more: (l, d) => line('M43 17H137M90 17V56M51 20L45 48M129 20L135 48', d, 1.4) + line('M64 60L57 246M116 60L124 246', d, 1) + line('M80 120Q72 150 78 190M104 120Q110 150 104 190', d, 6).replace('<path', '<path opacity=".25" filter="url(#b)"') },
  shorts: { w: 180, h: 142, d: 'M46 6H134L154 128L98 134L90 74L82 134L26 128Z', more: (l, d) => line('M45 20H135M90 20V60M30 118L83 124M150 118L97 124', d, 1.4) + line('M84 20V44M96 20V40', '#eee', 2) },
  dress: { w: 180, h: 300, d: 'M62 8L70 8L74 44Q90 58 106 44L110 8L118 8L124 60Q120 92 122 108L154 288Q90 300 26 288L58 108Q60 92 56 60Z', more: (l, d) => line('M58 108Q90 116 122 108', d, 1.6) + line('M70 116L52 288M90 118V292M110 116L128 288', d, 6).replace('<path', '<path opacity=".3" filter="url(#b)"') },
  skirt: { w: 180, h: 190, d: 'M58 6H122L150 180Q90 190 30 180Z', more: (l, d) => line('M56 20H124M74 24L60 182M90 24V186M106 24L120 182', d, 1.4) },
  shoe: { w: 200, h: 104, d: 'M12 40Q34 42 48 22L62 14L82 30Q106 46 132 50Q146 54 146 68V74H8Q4 56 12 40ZM60 62Q82 64 96 44L110 36L130 52Q154 68 180 72Q194 76 194 90V96H56Q52 78 60 62Z', more: (l, d, dd) => `<path d="M8 66H146V76Q146 80 140 80H12Q8 80 8 74ZM56 88H194V96Q194 102 188 102H60Q56 102 56 96Z" fill="${l}" stroke="${d}"/>` + line('M58 26L70 36M66 20L78 32M106 48L118 58M114 42L126 54', dd, 2) },
  loafer: { w: 200, h: 104, d: 'M12 34Q30 44 52 30Q78 26 104 44Q138 48 146 66V74H8Q4 54 12 34ZM60 56Q78 66 100 52Q126 48 152 66Q186 70 194 88V96H56Q52 76 60 56Z', more: (l, d, dd) => `<path d="M8 72H146V78H8ZM56 94H194V101H56Z" fill="${dd}"/>` + line('M52 30Q66 50 96 42M100 52Q114 72 144 64', d, 2) },
  bag: { w: 160, h: 180, d: 'M18 70H142L150 172H10Z', more: (l, d) => line('M48 70Q50 10 80 10T112 70', d, 6) + line('M16 92H144', d, 1.4) },
  scarf: { w: 120, h: 180, d: 'M20 10Q60 34 100 10L108 34Q82 54 74 58L80 168H44L50 62Q28 50 12 34Z', more: (l, d) => line('M46 142H78M46 130H78M46 154H78M50 62Q60 66 74 58', d, 2) },
};

function draw(id: string) {
  const [shape, hex] = id.split('-'), s = Object.hasOwn(SHAPES, shape) && /^[0-9a-f]{6}$/.test(hex || '') && SHAPES[shape];
  if (!s) return null;
  const light = mix(hex, 0.16), dark = mix(hex, -0.38), darker = mix(hex, -0.6);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.w * 4}" height="${s.h * 4 * (s.w === 200 && s.h > 200 ? 0.84 : 1)}" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="none"><defs><linearGradient id="g"><stop offset="0" stop-color="${mix(hex, -0.16)}"/><stop offset=".3" stop-color="${mix(hex, 0.05)}"/><stop offset=".62" stop-color="#${hex}"/><stop offset="1" stop-color="${mix(hex, -0.2)}"/></linearGradient><filter id="b" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="c"><path d="${s.d}"/></clipPath></defs><path d="${s.d}" fill="url(#g)" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/>${/bag|hoodie|shoe|loafer/.test(shape) ? s.more(light, dark, darker) : `<g clip-path="url(#c)">${s.more(light, dark, darker)}</g>`}</svg>`;
}

const added = new Map<string, Buffer>();
/** GET serves a drawing or an upload, POST keeps an upload in memory until the server stops. */
export function samplePhotos(q: IncomingMessage, r: ServerResponse) {
  if (q.method === 'POST') { const part: Buffer[] = []; q.on('data', d => part.push(d)).on('end', () => { const id = 'up_' + added.size + '_' + Date.now(); added.set(id, Buffer.concat(part)); r.end(id); }); return; }
  const id = (q.url || '').slice(1), svg = draw(id), up = added.get(id);
  if (svg) r.setHeader('content-type', 'image/svg+xml').end(svg);
  else if (up) r.setHeader('content-type', 'image/webp').end(up);
  else { r.statusCode = 404; r.end(); }
}
