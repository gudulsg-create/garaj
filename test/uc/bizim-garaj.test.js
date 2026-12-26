import test from 'node:test';
import assert from 'node:assert/strict';
import { ESYALAR, bizimKanepe, plastikKoltuk, parkeZemin, pervane, poset } from '../../src/uc/bizim-garaj.js';

const kutusu = (v) => { const a = [1e9, 1e9, 1e9]; const b = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 10) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], v[i + j]); b[j] = Math.max(b[j], v[i + j]); } return { a, b }; };
test('fotoğraftaki eşyalar zemine basar, sayıları geçerlidir ve sahneyi ağırlaştırmaz', () => {
  assert.deepEqual(Object.keys(ESYALAR), ['masa', 'isitici', 'motor', 'koliler', 'vantilatorler', 'gazoz']);
  for (const [ad, f] of Object.entries(ESYALAR)) { const v = f(); assert.equal(v.length % 30, 0, ad); assert.ok(v.length > 300 && v.length < 400_000, `${ad} ${v.length}`); assert.ok(v.every(Number.isFinite), ad); const { a, b } = kutusu(v); assert.ok(Math.abs(a[1]) < 0.03, `${ad} tabanı ${a[1]}`); assert.ok(b[1] > 0.3 && b[1] < 3, `${ad} boyu ${b[1]}`); }
});
test('kanepe istenen genişliğe uyar, plastik koltuk istenen renkte olur', () => {
  const en = (x) => { const { a, b } = kutusu(bizimKanepe(x)); return b[0] - a[0]; }; assert.ok(en(3) >= 3 && en(3) < 4); assert.ok(Math.abs(en(5) - en(3) - 2) < 0.05);
  const v = plastikKoltuk(0x00ff00); let yesil = 0; for (let i = 0; i < v.length; i += 10) if (v[i + 7] > 0.9 && v[i + 6] < 0.1) yesil++; assert.ok(yesil > (v.length / 10) * 0.9); const { a, b } = kutusu(v); assert.ok(b[1] < 1.4 && b[0] - a[0] < 1.3);
});
test('masanın üstünde dizüstünün ekranı ışır, yeşil soda şişesi ve karton bardak vardır', () => {
  const v = ESYALAR.masa(); let isik = 0; let soda = 0; let kahve = 0; for (let i = 0; i < v.length; i += 10) { if (v[i + 1] < 0.86) continue; if (v[i + 9] > 0.3) isik++; if (v[i + 7] > v[i + 6] * 1.8 && v[i + 7] > v[i + 8] * 1.3) soda++; if (v[i + 6] > v[i + 8] * 1.7 && v[i + 6] < 0.6) kahve++; } assert.ok(isik > 5 && soda > 100 && kahve > 100, `${isik} ${soda} ${kahve}`);
});
test('parke zeminin üstü düzdür, eşyalar batmaz', () => { const { b } = kutusu(parkeZemin(6, 5)); assert.ok(Math.abs(b[1]) < 0.012); });
test('pervane poşetin içinde kalır; poşet pervaneden ayrı ve buruşuktur', () => {
  const kutu = (v) => { const a = [Infinity, Infinity, Infinity]; const b = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < v.length; i += 10) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], v[i + k]); b[k] = Math.max(b[k], v[i + k]); } return [a, b]; };
  const [pa, pb] = kutu(pervane(1.3, 0.36)); const [sa, sb] = kutu(poset(1.3, 0.36)); assert.ok(sb[0] > pb[0] && sa[0] < pa[0] && sb[1] > pb[1] && sb[2] > pb[2] - 0.02); assert.ok(sa[1] > 0.4, 'ayağı açıkta');
  const n = new Set(); const v = poset(1.3, 0.36); for (let i = 0; i < v.length; i += 10) n.add(`${v[i + 3].toFixed(1)},${v[i + 4].toFixed(1)}`); assert.ok(n.size > 150, 'buruşuk yüzeyde yön sık değişir');
});
