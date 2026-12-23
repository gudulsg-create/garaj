import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/oyunlar/gece/gece.js';

const DT = 1 / 60;
const kos = (s, sn, bas) => { for (let i = 0; i < Math.round(sn * 60) && s.durum !== 'dustu'; i++) G.geceAdim(s, DT, typeof bas === 'function' ? bas(s) : bas); };
/** Basit otomatik pilot: önündeki en yüksek binanın üstünde kalır, piste süzülür, son anda burnu toplar. */
export function pilot(s, istenen = 60) {
  if (s.durum === 'bekle') return s.hazir; if (s.durum === 'kos') return true; if (s.durum === 'inis') return false;
  const n = G.pistNo(s.x); const kalan = G.pisteKalan(s); const ustunde = G.pistte(s.x) && s.x - (s.kalkisX ?? -999) > G.PIST; if (ustunde && s.y < 25) return s.y < 5 && s.vy < -3; if (ustunde) return false;
  const on = [n, n + 1].flatMap((k) => G.bolge(s, k)?.bina ?? []).filter((b) => b.x < s.x + 95 && b.x + b.w > s.x - 8); const taban = Math.max(0, ...on.map((b) => b.h)) + 13;
  let h = Math.max(taban, Math.min(istenen, 6 + Math.max(0, kalan) * 0.22)); for (const z of G.bolge(s, n)?.zeplin ?? []) if (z.x > s.x - 25 && z.x - s.x < 170) h = Math.min(h, Math.max(taban, z.y - 32));
  return s.y + s.vy * 0.7 < h;
}

test('şehir: aynı tohum aynı şehir, binalar farklı boyda, pist yolu üstünde alçak', () => {
  assert.deepEqual(G.bolgeKur(7, 3), G.bolgeKur(7, 3)); assert.notDeepEqual(G.bolgeKur(7, 3), G.bolgeKur(8, 3));
  for (let n = 0; n < 12; n++) {
    const { bina, koli, zeplin } = G.bolgeKur(42, n); const bas = n * G.ARALIK + G.PIST; const son = (n + 1) * G.ARALIK; assert.ok(bina.length > 20); assert.ok(new Set(bina.map((b) => Math.round(b.h))).size > 8);
    bina.forEach((b, i) => { assert.ok(b.x >= bas && b.x + b.w <= son); if (i) assert.ok(b.x > bina[i - 1].x + bina[i - 1].w); if (Math.min(b.x - bas, son - b.x - b.w) < 40) assert.ok(b.h <= 5.01); });
    for (const k of koli) { const alt = Math.max(0, ...bina.filter((b) => b.x < k.x + 8 && b.x + b.w > k.x - 8).map((b) => b.h)); assert.ok(k.y > alt + 8 && k.y < G.TAVAN); } assert.equal(zeplin.length, n < 1 ? 0 : n < 4 ? 1 : 2);
  }
});
test('kalkış: basınca koşar, hızlanınca kalkar; hiç kaldırmazsan pist biter', () => {
  const s = G.geceKur(1); kos(s, 1, false); assert.equal(s.durum, 'bekle'); kos(s, 0.5, true); assert.equal(s.durum, 'kos'); assert.equal(s.y, 0); kos(s, 4, true); assert.equal(s.durum, 'ucus'); assert.ok(s.y > 5 && s.aci > 0.3);
  const d = G.geceKur(1); kos(d, 0.1, true); kos(d, 20, false); assert.equal(d.durum, 'dustu'); assert.equal(d.neden, 'pist');
});
test('puan: yükseldikçe kat artar, kargo inmeden kesinleşmez', () => {
  assert.equal(G.kat(0), 1); assert.equal(G.kat(80), 3); assert.equal(G.kat(500), 5);
  const s = G.geceKur(3); kos(s, 8, true); assert.ok(s.kargo > 0); assert.equal(s.toplam, 0); kos(s, 60, false); assert.equal(s.durum, 'dustu'); assert.equal(s.toplam, 0);
});
test('iniş: yumuşak iniş ek puan verir, sert iniş kazadır, yakıt dolar', () => {
  const kur = (aci, y) => { const s = G.geceKur(1); Object.assign(s, { durum: 'ucus', hazir: true, x: G.ARALIK + 40, y, v: 36, aci, vy: 36 * Math.sin(aci), kargo: 100, yakit: 9, kalkisX: 100 }); return s; };
  const a = kur(-0.05, 0.02); G.geceAdim(a, DT, false); assert.equal(a.durum, 'inis'); assert.equal(a.toplam, 125); assert.equal(a.teslim, 1); kos(a, 10, false); assert.equal(a.durum, 'bekle'); assert.equal(a.yakit, G.YAKIT); assert.ok(G.pistte(a.x));
  const b = kur(-0.13, 0.05); G.geceAdim(b, DT, false); assert.equal(b.toplam, 100); const c = kur(-0.34, 0.05); G.geceAdim(c, DT, false); assert.equal(c.neden, 'sert');
  const k = G.geceKur(1); kos(k, 2.6, true); kos(k, 5, false); assert.equal(k.toplam, 0, 'aynı piste geri konmak puan vermez');
});
test('yakıt biterse motor susar ama süzülüp inilebilir', () => { const s = G.geceKur(2); Object.assign(s, { durum: 'ucus', x: 700, y: 120, v: 36, yakit: 0.01, kalkisX: 100 }); kos(s, 2, true); assert.equal(s.yakit, 0); assert.ok(s.aci < 0); });
test('oyun kazanılabilir: otomatik pilot her tohumda en az 8 teslimat yapar', () => {
  for (let t = 1; t <= 40; t++) { const s = G.geceKur(t); for (let i = 0; i < 60 * 60 * 12 && s.durum !== 'dustu' && s.teslim < 8; i++) G.geceAdim(s, DT, pilot(s)); assert.equal(s.teslim, 8, `tohum ${t}: ${s.teslim} teslim, ${s.neden} x=${Math.round(s.x)} y=${s.y.toFixed(1)}`); assert.ok(s.toplam > 1500); }
});
test('basılı tutmak ya da hiç basmamak ilerletmez', () => { for (const b of [true, false]) { const s = G.geceKur(5); kos(s, 0.1, true); kos(s, 200, b); assert.equal(s.teslim, 0); } });

test('şehir kutuları: uçulan sıradaki binalar çarpışma kutularıyla bire bir, arka sıralar kesilmez', async () => {
  const { sehirKur, KUTU, NOKTA } = await import('../../src/oyunlar/gece/sehir.js');
  for (const n of [0, 1, 6]) {
    const b = G.bolgeKur(11, n); const v = sehirKur(b, n, 11); assert.equal(v.kutu.length % KUTU, 0); assert.equal(v.nokta.length % NOKTA, 0); assert.ok(v.kutu.every(Number.isFinite) && v.nokta.every(Number.isFinite));
    const k = Array.from({ length: v.kutu.length / KUTU }, (_, i) => v.kutu.slice(i * KUTU, i * KUTU + KUTU)); const sira = k.filter((q) => q[9] === 0 && q[2] === 0); assert.equal(sira.length, b.bina.length);
    b.bina.forEach((q, i) => { assert.ok(Math.abs(sira[i][0] + n * G.ARALIK - q.x - q.w / 2) < 0.01 && Math.abs(sira[i][4] - q.h) < 0.01 && Math.abs(sira[i][3] - q.w) < 0.01); });
    for (const z of [-64, -150, -300]) { const s = k.filter((q) => q[9] === 0 && q[1] === 0 && Math.abs(q[2] - z) < 3.1).sort((a, c) => a[0] - c[0]); assert.ok(s.length > 15); assert.ok(new Set(s.map((q) => Math.round(q[4]))).size > 8); s.forEach((q, i) => i && assert.ok(q[0] - q[3] / 2 - (s[i - 1][0] + s[i - 1][3] / 2) < 9)); }
  }
});
test('modeller: sonlu köşeler, tekerler yerde, pervane burunda', async () => {
  const M = await import('../../src/oyunlar/gece/model.js'); const u = M.ucakModeli(); assert.equal(u.length % (M.KOSE * 3), 0); assert.ok(u.every(Number.isFinite)); let alt = 9; let on = -9; for (let i = 0; i < u.length; i += M.KOSE) { alt = Math.min(alt, u[i + 1]); on = Math.max(on, u[i]); } assert.ok(Math.abs(alt) < 0.06, String(alt)); assert.ok(on > 3.8 && on < 4.5);
  for (const f of [M.pervaneModeli, M.zeplinModeli, M.koliModeli, M.agacModeli, () => M.bulutModeli(() => 0.5)]) { const v = f(); assert.ok(v.length > 100 && v.length % (M.KOSE * 3) === 0 && v.every(Number.isFinite)); }
});
