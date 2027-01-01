import { test } from 'node:test'; import assert from 'node:assert/strict';
import { komsuMaclar, canliSkor } from '../../src/oyunlar/lig/komsu.js'; import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, puanDurumu } from '../../src/oyunlar/lig/sezon.js';
const oyna = (k, n) => { const s = yeniSezon(k, 'kmş', 1); let m = null; while (s.sonuc.length < n) m = kupaSirasi(s) ? (kupaOyna(s), m) : haftaOyna(s); return [s, m]; };
test('puan durumunda bir üstteki ve bir alttaki takımın o haftaki maçı gelir; sıra maçtan önceki sıradır', () => {
  for (let k = 0; k < 18; k++) { const [s, m] = oyna(k, 4); const t = puanDurumu(s.sonuc.slice(0, 3)); const i = t.findIndex((x) => x.k === k); const r = m.e === k ? m.d : m.e; const l = komsuMaclar(s, m);
    assert.ok(l.length <= 2); for (const x of l) { assert.ok(!x.k.includes(k) && !x.k.includes(r)); assert.ok([x.e, x.d].includes(x.k[0])); assert.equal(x.sira[0], t.findIndex((y) => y.k === x.k[0]) + 1); }
    const bek = []; for (const y of [-1, 1]) { let j = i + y; if (t[j]?.k === r) j += y; if (t[j]) bek.push(t[j].k); } assert.deepEqual(l.flatMap((x) => x.k), bek);
  }
});
test('skor o dakikaya kadarki gollerle yazılır, maç sonunda gerçek sonuçla aynıdır', () => {
  let gollu = 0; for (let k = 0; k < 18; k += 3) { const [s, m] = oyna(k, 3); for (const x of komsuMaclar(s, m)) { assert.deepEqual(canliSkor(x, 0), [0, 0]); const g = s.sonuc[2].find((y) => y[0] === x.e); assert.deepEqual(canliSkor(x, 999), g.slice(2, 4)); const ilk = x.gol[0]; if (ilk) { gollu++; assert.deepEqual(canliSkor(x, ilk[0] - 1), [0, 0]); assert.equal(canliSkor(x, ilk[0])[ilk[1]] >= 1, true); } } } assert.ok(gollu > 0);
});
test('lider için yalnız alttaki, sonuncu için yalnız üstteki gösterilir', () => { const [s0] = oyna(0, 3); const t = puanDurumu(s0.sonuc.slice(0, 2)); for (const u of [t[0].k, t.at(-1).k]) { const [e, d] = s0.sonuc[2].find((x) => x[0] === u || x[1] === u); assert.equal(komsuMaclar({ ...s0, kulup: u }, { e, d, h: 2 }).flatMap((x) => x.k).length, 1); } });
test('kupa gecesinde yalnız o gece oynayan komşu gösterilir; kaydı eksik eski sezonda boş döner', () => {
  const s = yeniSezon(0, 'kmş', 1); let n = 0; for (let i = 0; i < 30; i++) { if (kupaSirasi(s)) { const m = kupaOyna(s); if (m) { n++; for (const x of komsuMaclar(s, m)) assert.ok(x.k.every((k) => [x.e, x.d].includes(k))); } } else haftaOyna(s); } assert.ok(n > 0); const m = s.sonMac; delete s.ozet; assert.deepEqual(komsuMaclar(s, m), []); assert.deepEqual(komsuMaclar(s, { ...m, h: undefined }), []);
});
