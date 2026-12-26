import { test } from 'node:test';
import assert from 'node:assert/strict';
import { macOyna, VARSAYILAN, yerler } from '../../src/oyunlar/lig/motor.js';
import { kurgula } from '../../src/oyunlar/lig/uc/kurgu.js';

const taraf = (ek) => { const l = [...yerler('4-3-3'), 'K', 'D', 'O', 'F'].map((mv, i) => ({ o: { i, ad: `O${i}`, mv, guc: 76 + (i * 7 + ek) % 13 }, yer: mv, kond: 98, moral: 80 })); return { t: { ...VARSAYILAN, dizilis: '4-3-3' }, on: l.slice(0, 11), yedek: l.slice(11) }; };
const mac = (h) => { const T = [taraf(1), taraf(4)]; return { ...macOyna(...T, `kurgu-${h}`), h, e: 0, d: 1, t: T.map((x) => x.t), on: T.map((x) => x.on.map((y) => y.o.i)) }; };
/** Başka bir tarayıcının sıralaması: sonuç aynı, karşılaştırma sayısı farklı. */
function baskaSirala(f) {
  const asil = Array.prototype.sort;
  // eslint-disable-next-line no-extend-native
  Array.prototype.sort = function sirala(k = (a, b) => (String(a) < String(b) ? -1 : 1)) { for (let i = 1; i < this.length; i++) for (let j = this.length - 1; j >= i; j--) if (k(this[j - 1], this[j]) > 0) [this[j - 1], this[j]] = [this[j], this[j - 1]]; return this; };
  try { return f(); } finally { Array.prototype.sort = asil; } // eslint-disable-line no-extend-native
}
test('maçın canlandırması tarayıcının sıralama yöntemine bağlı değil: her telefonda aynı akış', () => {
  const oz = (m) => { const k = kurgula(m); return JSON.stringify([k.sure, k.sahne.map((q) => q.t), k.K.map((q) => [q.t, q.tk, q.s])]); };
  for (let h = 1; h <= 12; h++) { const m = mac(h); assert.equal(baskaSirala(() => oz(m)), oz(m), `${h}. maç`); }
});
