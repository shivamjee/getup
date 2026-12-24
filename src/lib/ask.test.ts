import test from 'node:test';
import assert from 'node:assert/strict';

let reply: any, asked = '';
Object.assign(globalThis, { addEventListener() {}, document: { addEventListener() {} } });
(globalThis as any).window = { claude: { use: async () => ({ json: async (p: string) => { asked = p; return reply; }, limits: async () => ({ webSearch: true }) }) } };
const { cold, feels, weather, windy, wtext } = await import('./ask.ts');
const look = (r: object) => { reply = { lo: 40, hi: 52, rain: false, text: 'Clear', url: 'https://x.test/', ...r }; return weather('Oslo', '2026-01-02'); };

test('wind makes a mild day count as cold', async () => {
  const w = await look({ feelLo: 30, feelHi: 44, wind: 28 });
  assert.deepEqual([w.feel, w.feelHi, w.wind, cold(w), windy(w), feels(w)], [30, 44, 28, true, true, 30]);
  assert.equal(wtext(w), '40 to 52°F, feels like 30 to 44°F, wind 28 mph, Clear');
});
test('without wind the same day is not cold', async () => { const w = await look({ feelLo: 39, feelHi: 52, wind: 3 }); assert.deepEqual([cold(w), windy(w), feels(w)], [false, false, null]); });
test('a hot day shows what the high feels like', async () => assert.equal(feels(await look({ lo: 75, hi: 90, feelLo: 76, feelHi: 101, wind: 2 })), 101));
test('missing or silly numbers are left out, not trusted', async () => {
  for (const bad of [{}, { feelLo: null, feelHi: null, wind: null }, { feelLo: -200, feelHi: '44', wind: 9999 }]) { const w = await look(bad); assert.deepEqual([w.feel, w.feelHi, w.wind, cold(w), windy(w)], [null, null, null, false, false]); }
});
test('weather saved before wind was looked up still works', () => { const old = { lo: 30, hi: 40, rain: true, text: '', url: '', unit: 'F', city: 'Oslo' }; assert.equal(cold(old), true); assert.equal(wtext(old), '30 to 40°F, rain'); });
test('the weather question holds only the place and date', async () => { await look({}); assert.match(asked, /^Search the web for the weather in Oslo today, 2026-01-02\. Reply/); });
