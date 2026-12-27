import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agKur, izleyiciKur, ozetle, ac, sikistir, galipKimi, GECIKME, EN_COK } from '../../src/oyunlar/dovus/ag.js';
import { botKur, botTus } from '../../src/oyunlar/dovus/bot.js';
import { macKur, adim } from '../../src/oyunlar/dovus/dovus.js';

const TIP = ['penalti', 'duses']; const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
/** İki telefonu gecikmeli, kayıplı bir hatta oynatır. */
function hat({ kare = 9000, gecikme = 6, oynama = 4, kayip = 0.1, tohum = 5, ara } = {}) {
  const r = rast(tohum); const A = [agKur(TIP, 0), agKur(TIP, 1)]; const bot = [botKur('zor', 3), botKur('zor', 8)]; const yol = []; const iz = izleyiciKur(TIP); const kesin = [[], []]; let durdu = 0;
  for (let t = 0; t < kare; t++) {
    ara?.(t, A);
    for (let i = yol.length - 1; i >= 0; i--) if (yol[i].t <= t) { const m = yol.splice(i, 1)[0]; A[m.kime].al(JSON.parse(m.p)); }
    A.forEach((a, i) => { if (a.beklesinMi()) return; if (!a.ilerlet(botTus(bot[i], a.s, i))) durdu++; kesin[i].push(...a.kesinler()); if (r() > kayip) yol.push({ t: t + gecikme + Math.floor(r() * oynama), kime: 1 - i, p: JSON.stringify(a.paket()) }); });
    iz.ekle(A[0].kayitAl());
  }
  for (let t = 0; t < 30; t++) A.forEach((a, i) => { A[1 - i].al(a.paket()); }); A.forEach((a) => a.ilerlet(0)); return { A, iz, kesin, durdu };
}
const esit = (A) => { const [a, b] = A.map((x) => x.onayli); assert.ok(!A[0].ayristi && !A[1].ayristi); return [a, b]; };

test('dövüş ağı: gecikme ve kayıpla iki telefon aynı maçı görür, aynı sonuca varır', () => {
  for (const [gecikme, oynama, kayip] of [[1, 1, 0], [6, 4, 0.1], [12, 5, 0.3]]) { const { A, kesin } = hat({ gecikme, oynama, kayip }); esit(A); const son = kesin.map((l) => l.filter((o) => o.ad === 'macbitti').map((o) => o.kazanan)); assert.equal(son[0].length, 1); assert.deepEqual(son[0], son[1]); assert.ok(kesin[0].filter((o) => o.ad === 'vurdu').length > 10); }
});
test('dövüş ağı: hat susunca oyun bekler, tahmin sınırı aşılmaz', () => { const a = agKur(TIP, 0); let n = 0; while (a.ilerlet(0)) n++; assert.equal(n, EN_COK + GECIKME); });
test('dövüş ağı: sayfasını yenileyen kaldığı yerden sürer', () => {
  let yeniden = 0; const { A, kesin } = hat({ ara: (t, l) => { if (t === 1500) { const d = JSON.parse(JSON.stringify(l[0].durum())); l[1] = agKur(TIP, 1); assert.ok(l[1].yukle(d)); yeniden = d.k; } } }); assert.ok(yeniden > 1000); esit(A); assert.equal(kesin[1].filter((o) => o.ad === 'macbitti').length, 1); assert.ok(!agKur(TIP, 0).yukle({ k: 'x' }));
});
test('dövüş ağı: farklı kural ayrışma olarak görülür', () => { const { A } = { A: [agKur(TIP, 0), agKur(['koz', 'koz'], 1)] }; for (let t = 0; t < 700; t++) { A.forEach((a) => a.ilerlet(64)); if (t === 300) A[1].onayli.s.o[0].can -= 5; A[0].al(A[1].paket()); A[1].al(A[0].paket()); } assert.ok(A[0].ayristi || A[1].ayristi); });
test('dövüş ağı: seyirci aynı dövüşü izler', () => { const { A, iz } = hat({ gecikme: 4 }); iz.ekle(A[0].kayitAl(1)); while (iz.kalan) iz.ilerle(); const s = macKur(TIP); assert.equal(iz.gelen, A[0].onayli.k); assert.equal(ozetle(iz.s), ozetle(A[0].onayli.s)); assert.notEqual(ozetle(iz.s), ozetle(adim(s, 0, 0))); });
test('dövüş ağı: tuş sıkıştırma', () => { const l = [[0, 0], [0, 0], [16, 1], [16, 1], [0, 2]]; assert.deepEqual(ac(sikistir(l)), l); assert.deepEqual(ac('x;1,2;3,4,-1'), []); });
test('dövüş ağı: berabere biten maçı iki telefon ve seyirci aynı görür, odaya "berabere" yazılır', () => {
  const A = [agKur(TIP, 0), agKur(TIP, 1)]; const iz = izleyiciKur(TIP); const kesin = [[], []];
  for (let t = 0; t < 40000 && A.some((a) => a.onayli.s.faz !== 'mac'); t++) { A.forEach((a, i) => { a.ilerlet(0); kesin[i].push(...a.kesinler()); }); A[0].al(A[1].paket()); A[1].al(A[0].paket()); iz.ekle(A[0].kayitAl()); }
  iz.ekle(A[0].kayitAl(1)); while (iz.kalan) iz.ilerle(); esit(A);
  for (const s of [A[0].onayli.s, A[1].onayli.s, iz.s]) { assert.equal(s.faz, 'mac'); assert.equal(s.raund, 3); assert.equal(s.kazanan, -1); }
  for (const l of kesin) assert.deepEqual(l.filter((o) => o.ad === 'macbitti').map((o) => galipKimi(['u1', 'u2'], o.kazanan)), ['berabere']);
  assert.deepEqual([0, 1].map((i) => galipKimi(['u1', 'u2'], i)), ['u1', 'u2']);
});
