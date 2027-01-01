// Masa her açılışta hamleleri baştan oynatır. Kurallı hamlede yedek alınmaz; bozuk ya da kartı eksik hamlede durum bozulmadan geri dönülür.
import test from 'node:test';
import assert from 'node:assert/strict';
import { kmasaOynat } from '../../src/masa/kmasa-mantik.js';
import { botAgaci, botIsi, agacYaz } from '../../src/masa/bot-masa.js';

/** Botların oynadığı bir masa: oyuncu yerine de bot oturur. */
function masa(oyun, ek, kac) {
  let t = 1797000000000; const id = `hiz-${oyun}`; const a = botAgaci(id, { oyun, bahis: 0, ek, bot: 3 }, { id: 'bot9x', ad: 'x' }, t); const m = a.masa[id];
  const yok = [1, 2, 3, 4, 5, 6].find((n) => !JSON.stringify(m).includes(`"bot${n}"`)); a.ben.id = `bot${yok}`; m.oyuncu[0].u = m.kurucu = a.ben.id; const yaz = (y, v) => agacYaz(a, y, v, t);
  for (let i = 0; i < 4000 && Object.keys(a.hamle[id] ?? {}).length < kac; i++) { const is = botIsi(a, id, yaz, () => t); if (!is) break; t += Math.max(1, is.ms); is.yap?.(); }
  const deste = Object.fromEntries(Object.entries(a.kart[id] ?? {}).map(([el, k]) => [el, k.z])); return { id, m, hamle: a.hamle[id], acik: a.acik[id] ?? {}, deste };
}
const oku = ({ id, m, hamle, acik, deste }, yedekli) => { const { deger, ...x } = kmasaOynat(id, m, hamle, acik, deste, { yedekli }); return structuredClone(x); };
const klonSay = (f) => { const g = globalThis.structuredClone; let n = 0; globalThis.structuredClone = (x) => { n++; return g(x); }; try { f(); } finally { globalThis.structuredClone = g; } return n; };

for (const [oyun, ek] of [['batak', 3], ['yuzbir', 1], ['pisti', 5]]) test(`${oyun}: kurallı oyunda masa yedek almadan okunur, sonuç aynıdır`, () => {
  let x; for (let i = 0; i < 12 && !(Object.keys(x?.hamle ?? {}).length >= 40); i++) x = masa(oyun, ek, 60); /* kartlar rastgele: el erken biterse yenisi dağıtılır */ assert.ok(Object.keys(x.hamle).length >= 40); assert.equal(klonSay(() => kmasaOynat(x.id, x.m, x.hamle, x.acik, x.deste)), 0); assert.deepEqual(oku(x), oku(x, true));
});
test('kural dışı hamle gönderen düşer, kartı daha gelmemiş hamle beklenir; ikisi de durumu bozmaz', () => {
  for (const [oyun, ek] of [['batak', 3], ['yuzbir', 1], ['pisti', 5]]) for (const kac of [9, 23, 41]) {
    const x = masa(oyun, ek, kac); const n = Object.keys(x.hamle).length; const once = oku(x); const sirada = once.bekleyen[0] ?? 0; const u = Object.values(x.m.oyuncu)[sirada].u; const son = x.hamle[n - 1].z;
    const bozuk = { ...x, hamle: { ...x.hamle, [n]: { h: 'o|p-99', u, z: son + 10 }, [n + 1]: { h: 'saçma', u: Object.values(x.m.oyuncu)[(sirada + 1) % 4].u, z: son + 20 } } }; const b = oku(bozuk); assert.deepEqual(b, oku(bozuk, true)); if (once.bekleyen.length) assert.ok(b.uyari.length > 0 || b.eksik, `${oyun} ${kac}`); // el o hamlede bittiyse sırada kimse yoktur
    const el = Object.keys(x.acik).at(-1); const eksik = { ...x, acik: { ...x.acik, [el]: { p: {}, e: {} } } }; const e = oku(eksik); assert.deepEqual(e, oku(eksik, true)); 
  }
});
