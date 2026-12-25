import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Firebase olmadan asıl kodu çalıştırır: bölüm kaynak dosyadan alınır, bağlantı yerine sahtesi verilir.
const kaynak = readFileSync('src/platform/bulut.js', 'utf8').replace(/\r/g, ''); const bolum = kaynak.slice(kaynak.indexOf('let lobi = null;'), kaynak.indexOf('export async function cagriGonder')).replace(/^export /gm, '');
const tik = () => new Promise((r) => setTimeout(r, 5));
function kur() {
  let kayit = null; const yazilan = []; const dinle = new Set(); let saat = 1e6; const belge = { visibilityState: 'visible', o: {}, addEventListener(a, f) { this.o[a] = f; }, removeEventListener(a) { delete this.o[a]; } };
  const degis = (v) => { kayit = v; dinle.forEach((f) => f({ val: () => kayit })); };
  const f = { ref: (_, y) => y, onDisconnect: () => ({ remove: async () => {}, cancel: async () => {} }), set: async (_, v) => { yazilan.push(v); degis(v); }, remove: async () => degis(null), onValue: (r, g) => { if (r === '.info/connected') { g({ val: () => true }); return () => {}; } dinle.add(g); g({ val: () => kayit }); return () => dinle.delete(g); } };
  const api = new Function('bulut', 'document', 'window', 'Date', `${bolum}; return { lobiVarlik, lobiYer, lobiBirak, lobiDurum };`)(async () => ({ f, db: {} }), belge, { addEventListener() {}, removeEventListener() {} }, { now: () => saat });
  return { api, yazilan, belge, degis, dinle, ileri: (ms) => { saat += ms; }, simdiki: () => kayit };
}
test('nerede olduğum kayda geçer, değişmeyen yer yeniden yazılmaz', async () => {
  const k = kur(); k.api.lobiYer('tavla'); await k.api.lobiVarlik({ id: 'u1', ad: 'Ali' }); await tik(); assert.equal(k.simdiki().yer, 'tavla');
  const n = k.yazilan.length; k.api.lobiYer('tavla'); await tik(); assert.equal(k.yazilan.length, n); k.api.lobiYer(null); await tik(); assert.equal(k.simdiki().yer, null); assert.equal(k.simdiki().ad, 'Ali');
});
test('öteki telefon kaydı silince açık telefon geri yazar; hemen silinen ya da gizli kayıtta döngü olmaz', async () => {
  const k = kur(); await k.api.lobiVarlik({ id: 'u1', ad: 'Ali' }); await tik(); let n = k.yazilan.length;
  k.degis(null); await tik(); assert.equal(k.yazilan.length, n); k.ileri(6000); k.degis(null); await tik(); assert.equal(k.yazilan.length, n + 1); assert.ok(k.simdiki());
  k.ileri(6000); k.belge.visibilityState = 'hidden'; n = k.yazilan.length; k.belge.o.visibilitychange(); await tik(); assert.equal(k.simdiki(), null); assert.equal(k.yazilan.length, n);
  k.belge.visibilityState = 'visible'; k.ileri(6000); await k.api.lobiBirak(); await tik(); assert.equal(k.simdiki(), null); assert.equal(k.dinle.size, 0);
});
