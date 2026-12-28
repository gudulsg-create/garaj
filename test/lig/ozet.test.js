import { test } from 'node:test'; import assert from 'node:assert/strict';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA, ozetAdi } from '../../src/oyunlar/lig/sezon.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { takvim } from '../../src/oyunlar/lig/takvim.js';
import { haftaEkrani, fiksturEkrani } from '../../src/oyunlar/lig/ui-fikstur.js';

const y = { arma: () => '', esc: (x) => x, tarih: (g) => `gün ${g}`, menAd: () => '', stat3: () => '', statSatir: () => '', oranli: (ad, a, b) => `<p>${ad} ${a} ${b}</p>` };
test('oynanan her maçın özeti saklanır, golleri skorla aynıdır', () => {
  const s = yeniSezon(-1, 'oz', 1); while (s.hafta < HAFTA) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } let n = 0;
  for (let k = 0; k < LIG_N; k++) for (const m of takvim(s, k)) { const o = s.ozet[ozetAdi(m)]; assert.ok(o, JSON.stringify(m)); const gol = [0, 1].map((t) => o.o.filter((x) => x[1] === t && ['gol', 'penalti'].includes(x[2])).length); assert.deepEqual(gol, m.skor); for (const [dk, t, , i] of o.o) { assert.ok(dk > 0 && KULUPLER[[m.e, m.d][t]].oyuncular[i]); } n++; } assert.ok(n > 600);
  assert.ok(JSON.stringify(s.ozet).length < 160_000);
});
test('fikstürde oynanan maça basınca golleri, kartları ve istatistikleri açılır; oynanmayan maçta düğme yoktur', () => {
  const s = yeniSezon(0, 'oz', 1); assert.doesNotMatch(haftaEkrani(s, 0, y), /data-fxm/); haftaOyna(s); const kapali = haftaEkrani(s, 0, y); assert.equal(kapali.match(/data-fxm=/g).length, 9); assert.doesNotMatch(kapali, /class="mo"/);
  const [e, d] = s.sonuc[0].find((m) => m[2] + m[3] > 1); const ad = ozetAdi({ hafta: 0, e }); const h = haftaEkrani(s, 0, { ...y, acik: ad }); assert.equal(h.match(/class="mo"/g).length, 1); assert.match(h, new RegExp(`data-fxm="${ad}"[^>]*aria-expanded="true"`));
  for (const [, t, tur, i] of s.ozet[ad].o) if (['gol', 'sari', 'kirmizi'].includes(tur)) assert.ok(h.includes(KULUPLER[[e, d][t]].oyuncular[i].ad)); assert.match(h, /Topa sahip olma/); assert.doesNotMatch(h, /undefined|NaN|null/);
  const f = fiksturEkrani(s, e, { ...y, acik: ad }); assert.equal(f.match(/data-fxm=/g).length, 1); assert.equal(f.match(/class="mo"/g).length, 1);
});
test('özeti olmayan eski kayıtta maç düğme olmaz', () => { const s = yeniSezon(0, 'oz', 1); haftaOyna(s); delete s.ozet; const h = haftaEkrani(s, 0, y); assert.doesNotMatch(h, /data-fxm/); assert.match(h, /class="skor-k"/); });
