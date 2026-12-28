import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../src/masa/kapak.js';
import { kmasaOynat } from '../../src/masa/kmasa-mantik.js';
import { botHamle } from '../../src/masa/bot-zeka.js';

const kur = (ek = 2) => K.kapakKur({ ilk: 0, bahis: 100, ek, tohum: 'x' }); const yer = (s, l) => { for (const [i, x, y] of l) s.yer[i] = [x, y]; };
test('kapak: diziliş çakışmaz, yağ lekeleri eş', () => {
  const d = K.dizilis(); for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) assert.ok(Math.hypot(d[a][0] - d[b][0], d[a][1] - d[b][1]) > K.yaricap(a) + K.yaricap(b)); const [p, q] = K.lekeler('m'); assert.deepEqual([K.EN - p[0], K.BOY - p[1]], [q[0], q[1]]);
});
test('kapak: gol, kendi kalesine gol, hedefe ulaşınca biter', () => {
  const s = kur(); yer(s, [[8, 150, 40], [3, 150, 90], [4, 260, 60]]); K.kapakUygula(s, 0, 'f|3|0|-100'); assert.deepEqual(s.skor, [1, 0]); assert.equal(s.son.sonuc, 'gol'); assert.equal(s.sira, 1, 'golü yiyen başlar'); assert.deepEqual(s.yer, K.dizilis());
  s.sira = 1; yer(s, [[8, 150, 40], [7, 150, 90], [4, 260, 60]]); K.kapakUygula(s, 1, 'f|3|0|-100'); assert.deepEqual(s.skor, [2, 0]); assert.deepEqual(s.bitti, { pay: [200, 0], kazanan: [0], neden: 'gol' });
});
test('kapak: fiskeler birer birer atılır, misketi bulsa da sıra geçer', () => {
  const s = kur(12); assert.equal(s.hedef, 2); yer(s, [[8, 40, 220], [3, 40, 260]]); K.kapakUygula(s, 0, 'f|3|0|-15'); assert.equal(s.son.sonuc, 'buldu'); assert.equal(s.sira, 1); assert.throws(() => K.kapakUygula(s, 0, 'f|3|0|-15')); K.kapakUygula(s, 1, 'f|1|10|0'); assert.equal(s.son.sonuc, 'iska'); assert.equal(s.sira, 0);
  yer(s, [[8, 150, 40], [3, 150, 90], [4, 260, 60]]); K.kapakUygula(s, 0, 'f|3|0|-100'); assert.deepEqual(s.skor, [1, 0]); assert.equal(s.sira, 1, 'golü yiyen başlar');
});
test('kapak (eski masalar): misketi bulan devam eder (en çok 3), rakibe önce değen ve ıskalayan sırasını verir', () => {
  const s = kur(); yer(s, [[8, 40, 220], [3, 40, 260]]); K.kapakUygula(s, 0, 'f|3|0|-15'); assert.equal(s.son.sonuc, 'devam'); assert.equal(s.sira, 0); assert.equal(s.fiske, 2); s.fiske = 3; yer(s, [[8, 40, 220], [3, 40, 260]]); K.kapakUygula(s, 0, 'f|3|0|-15'); assert.equal(s.son.sonuc, 'hak'); assert.equal(s.sira, 1);
  const t = kur(); yer(t, [[3, 150, 300], [7, 150, 250], [8, 30, 30]]); K.kapakUygula(t, 0, 'f|3|0|-60'); assert.equal(t.son.sonuc, 'faul'); assert.equal(t.sira, 1); const u = kur(); K.kapakUygula(u, 0, 'f|1|-10|0'); assert.equal(u.son.sonuc, 'iska');
});
test('kapak: kural dışı fiskeler reddedilir', () => { for (const h of ['f|4|50|0', 'f|0|100|60', 'f|0|1|1', 'f|0|x|5', 'f|0|5.5|20', 'z|0|50|0', 'f|1']) assert.throws(() => K.kapakUygula(kur(), 0, h), undefined, h); assert.throws(() => K.kapakUygula(kur(), 1, 'f|0|50|0')); });
test('kapak: cisimler sahada ve ayrı kalır, her hareket durur, 60 fiskede maç biter', () => {
  let t = 5; const r = (n) => { t = (t * 7919 + 13) % 104729; return t % n; }; for (let m = 0; m < 25; m++) { const s = K.kapakKur({ ilk: m % 2, bahis: 50, ek: 5, tohum: `t${m}` }); while (!s.bitti) { const dx = r(141) - 70; const dy = r(141) - 70; if (dx * dx + dy * dy < 36) continue; K.kapakUygula(s, s.sira, `f|${r(4)}|${dx}|${dy}`); s.yer.forEach(([x, y], i) => assert.ok(x > 5 && x < K.EN - 5 && y > -5 && y < K.BOY + 5, `${i} ${x} ${y}`)); } assert.equal(s.bitti.pay[0] + s.bitti.pay[1], 100); assert.ok(s.atis <= K.EN_COK); }
});
test('kapak masası: kayıttan birebir aynı oynar, süre dolunca sıra geçer, 3 kez kaçıran kaybeder', () => {
  const m = { oyun: 'kapak', bahis: 100, ek: 3, sure: 60, basla: { z: 1000 }, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } } }; const ilk = kmasaOynat('q', m, []).s.sira; const u = ['a', 'b']; const h = [{ h: 'f|3|12|-70', u: u[ilk], z: 2000 }]; assert.deepEqual(kmasaOynat('q', m, h).s.yer, kmasaOynat('q', m, h).s.yer);
  assert.equal(kmasaOynat('q', m, [{ h: `o|${ilk}`, u: u[1 - ilk], z: 5000 }]).s.sira, ilk); let z = 1000; const l = []; for (let i = 0; i < 8; i++) { const s = kmasaOynat('q', m, l).s; if (s.bitti) break; l.push({ h: `o|${s.sira}`, u: u[1 - s.sira], z: (z += 61000) }); } const s = kmasaOynat('q', m, l).s; assert.equal(l.length, 5); assert.deepEqual(s.bitti.kazanan, [1 - ilk]);
});

test('kapak: santradan gol fauldür, sayılmaz ve sıra geçer; misket oynadıktan sonraki gol sayılır', () => {
  const golBul = (s) => { for (let k = 1; k < 4; k++) for (let dx = -40; dx <= 40; dx++) { const h = K.hareket(s.yer, s.yag, s.sira * 4 + k, dx, s.sira ? 90 : -90); h.p[4][0] = 270; while (!h.dur) h.adimla(); if (h.gol === s.sira) return `f|${k}|${dx}|${s.sira ? 90 : -90}`; } return null; };
  const s = kur(17); assert.equal(s.hedef, 3); assert.ok(K.santrada(s)); yer(s, [[4, 270, 60], [7, 30, 170], [5, 30, 120], [6, 270, 120]]); const h = golBul(s); assert.ok(h);
  K.kapakUygula(s, 0, h); assert.deepEqual(s.skor, [0, 0]); assert.equal(s.son.sonuc, 'santra'); assert.equal(s.sira, 1); assert.deepEqual(s.yer, K.dizilis()); assert.ok(K.santrada(s));
  const e = kur(13); yer(e, [[4, 270, 60], [7, 30, 170], [5, 30, 120], [6, 270, 120]]); K.kapakUygula(e, 0, h); assert.deepEqual(e.skor, [1, 0], 'eski masalar eski kuralla biter');
  s.sira = 0; yer(s, [[8, 150, 40], [3, 150, 90], [4, 260, 60]]); K.kapakUygula(s, 0, 'f|3|0|-100'); assert.deepEqual(s.skor, [1, 0]); assert.deepEqual([12, 13, 15, 16, 17, 19, 3].map(K.hedefi), [2, 3, 5, 2, 3, 5, 3]);
});

test('kapak: yeni masada fiske sınırı yok, maç 2 golle biter', () => {
  const s = kur(16); for (let k = 0; k < 130; k++) { const o = s.sira; s.yer = K.dizilis(); K.kapakUygula(s, o, 'f|1|-10|0'); assert.equal(s.sira, 1 - o); } assert.equal(s.atis, 130); assert.equal(s.bitti, null);
  for (let k = 0; k < 2; k++) { s.sira = 0; yer(s, [[8, 150, 40], [3, 150, 90], [4, 260, 60]]); K.kapakUygula(s, 0, 'f|3|0|-100'); } assert.deepEqual(s.bitti.kazanan, [0]);
});

const oynat = (l, i, dx, dy, ic = true) => { const h = K.hareket(l, [], i, dx, dy, ic); while (!h.dur) h.adimla(); return h; };
const bos = (ek) => { const l = K.dizilis().map((x) => x); [[0, 40, 200], [1, 40, 250], [2, 260, 200], [3, 260, 250], [4, 40, 60], [5, 40, 110], [6, 260, 60], [7, 260, 110]].forEach(([i, x, y]) => { l[i] = [x, y]; }); for (const [i, x, y] of ek) l[i] = [x, y]; return l; };
test('kapak: yeni masada kapak kalenin içine girer, filede durur; eski masada çizgide kalır', () => {
  assert.equal(K.hedefi(K.KALE_ICI), 2); assert.ok(kur(K.KALE_ICI).kaleIci); assert.ok(!kur(16).kaleIci); const l = bos([[1, 150, 60], [8, 40, 400]]);
  for (const [i, yon] of [[1, -1], [0, -1]]) { const b = bos([[i, 150, 60], [8, 40, 400]]); const h = oynat(b, i, 0, yon * 100); assert.ok(h.p[i][1] < -8, `${i}: ${h.p[i][1]}`); assert.ok(h.p[i][1] >= -K.DERIN + K.yaricap(i) - 0.01); assert.ok(h.p[i][0] > K.KALE[0] + K.yaricap(i) && h.p[i][0] < K.KALE[1] - K.yaricap(i)); }
  assert.ok(oynat(l, 1, 0, -100, false).p[1][1] >= 17); const kose = oynat(bos([[1, 60, 60], [8, 40, 400]]), 1, 0, -100); assert.ok(kose.p[1][1] >= 17, 'kale dışında çizgiyi geçemez');
});
test('kapak: misketin tamamı çizgiyi geçmeden gol olmaz, çizgideki misket kalenin içinden çıkarılır', () => {
  const l = bos([[5, 150, -29], [8, 150, -1]]); const h = oynat(l, 5, 0, 60); assert.equal(h.gol, null); assert.ok(h.p[8][1] > 40, `misket ${h.p[8][1]}`);
  const yan = oynat(bos([[5, 128, -14], [8, 156, -4]]), 5, 60, 25); assert.equal(yan.gol, null); assert.ok(yan.p[8][1] > 10, `yandan ${yan.p[8][1]}`);
  assert.equal(oynat(bos([[1, 150, 60], [8, 150, 12]]), 1, 0, -100).gol, 0); assert.equal(oynat(bos([[1, 150, 60], [8, 150, 12]]), 1, 0, -100, false).gol, 0);
  const cizgi = kur(K.KALE_ICI); cizgi.yer = bos([[1, 200, 60], [8, 150, -9]]); K.kapakUygula(cizgi, 0, 'f|3|0|10'); assert.deepEqual(cizgi.skor, [0, 0], 'çizgide duran misket gol değil');
});
test('kapak: yeni kuralda cisimler sahada ya da kalenin içinde kalır, iki yarı eştir, her hareket durur', () => {
  let t = 11; const r = (n) => { t = (t * 7919 + 13) % 104729; return t % n; }; for (let m = 0; m < 40; m++) { const s = K.kapakKur({ ilk: m % 2, bahis: 50, ek: K.KALE_ICI, tohum: `k${m}` }); for (let q = 0; q < 60 && !s.bitti; q++) { const o = s.sira; const i = r(4); let dx = r(141) - 70; let dy = r(141) - 70; if (q % 2) { const [x, y] = s.yer[o * 4 + i]; const u = 150 - x; const v = (r(2) ? K.BOY + 30 : -30) - y; const b = Math.hypot(u, v); dx = Math.trunc((u / b) * 98); dy = Math.trunc((v / b) * 98); } if (dx * dx + dy * dy < 36) continue; K.kapakUygula(s, o, `f|${i}|${dx}|${dy}`);
    s.yer.forEach(([x, y], j) => { const ic = x > K.KALE[0] && x < K.KALE[1]; const a = K.yaricap(j); assert.ok(x > 5 && x < K.EN - 5 && y > (ic ? -K.DERIN + a - 6 : a - 12) && y < (ic ? K.BOY + K.DERIN - a + 6 : K.BOY - a + 12), `${m}/${q} cisim ${j}: ${x} ${y}`); }); } }
  const l = bos([[1, 170, 90], [8, 158, 30]]); const a = oynat(l, 1, -20, -90); const ters = l.map(([x, y]) => [K.EN - x, K.BOY - y]); const b = oynat(ters, 1, 20, 90); a.p.forEach(([x, y], j) => assert.ok(Math.hypot(K.EN - x - b.p[j][0], K.BOY - y - b.p[j][1]) < 1e-6)); assert.equal(a.gol === null ? null : 1 - a.gol, b.gol);
});
test('kapak botu: misket kendi çizgisindeyken onu kaleye itmez', () => {
  for (const o of [0, 1]) for (const mx of [130, 150, 170]) { const s = kur(K.KALE_ICI); s.sira = o; s.atis = 1; const y = (v) => (o ? v : K.BOY - v); s.yer[8] = [mx, y(-3)]; s.yer[o * 4] = [mx > 150 ? 125 : 175, y(40)]; K.kapakUygula(s, o, botHamle('kapak', s, o, null, () => 0.5)); assert.notEqual(s.son.gol, 1 - o, `${o}/${mx}`); }
});
test('kapak: yarısından fazlası kaleye giren kapak kendi yarı sahasına döner; eski masada kalede kalır', () => {
  assert.equal(K.hedefi(K.YUVA), 2); assert.ok(kur(K.YUVA).kaleIci); assert.ok(kur(K.YUVA).santra); assert.ok(K.YUVA <= 20, 'canlı kural en çok 20 kabul eder');
  for (const [o, i, ucu] of [[0, 1, -1], [0, 0, -1], [0, 1, 1], [1, 5, -1], [1, 4, 1]]) { // iki takım, iki kale
    const y0 = ucu < 0 ? 60 : K.BOY - 60; const l = bos([[7, 260, 160], [i, 150, y0], [8, 40, 180]]); const s = kur(K.YUVA); s.sira = o; s.atis = 1; s.yer = l; const e = kur(K.KALE_ICI); e.sira = o; e.atis = 1; e.yer = l.map((x) => [...x]); const h = `f|${i % 4}|0|${ucu * 100}`;
    K.kapakUygula(e, o, h); assert.ok(ucu < 0 ? e.yer[i][1] < 0 : e.yer[i][1] > K.BOY); assert.equal(e.son.donus, undefined);
    K.kapakUygula(s, o, h); assert.deepEqual(s.yer[i], K.dizilis()[i], 'kendi yeri boşsa oraya'); assert.deepEqual(s.son.donus, [[i, ...s.yer[i]]]); assert.ok(o ? s.yer[i][1] < K.BOY / 2 : s.yer[i][1] > K.BOY / 2); assert.equal(s.sira, 1 - o);
  }
});
test('kapak: çizgide yarısından azı içeride olan kapak ve misket yerinde kalır; dolu yere konmaz', () => {
  const s = kur(K.YUVA); s.atis = 1; s.yer = bos([[1, 150, 3], [8, 40, 180]]); K.kapakUygula(s, 0, 'f|3|0|10'); assert.deepEqual(s.yer[1], [150, 3]); assert.equal(s.son.donus, undefined);
  const d = kur(K.YUVA); d.atis = 1; d.yer = bos([[1, 150, -20], [2, 75, 325], [8, 40, 180]]); K.kapakUygula(d, 0, 'f|3|0|6'); const [x, y] = d.yer[1]; assert.ok(y > K.BOY / 2 + K.yaricap(1)); d.yer.forEach(([a, b], j) => j !== 1 && assert.ok(Math.hypot(a - x, b - y) >= K.yaricap(j) + K.yaricap(1), `cisim ${j}`));
});
test('kapak: yeni masada hiçbir kapak fiskeden sonra kalede kalmaz ve dönen kapak kimseye değmez', () => {
  let t = 5; const r = (n) => { t = (t * 7919 + 13) % 104729; return t % n; }; let donen = 0; for (let m = 0; m < 30; m++) { const s = K.kapakKur({ ilk: m % 2, bahis: 50, ek: K.YUVA, tohum: `y${m}` }); for (let q = 0; q < 60 && !s.bitti; q++) { const o = s.sira; const i = r(4); const [x, y] = s.yer[o * 4 + i]; const u = 120 + r(60) - x; const v = (r(2) ? K.BOY + 30 : -30) - y; const b = Math.hypot(u, v); K.kapakUygula(s, o, `f|${i}|${Math.trunc((u / b) * 98)}|${Math.trunc((v / b) * 98)}`);
    s.yer.forEach(([, c], j) => j < 8 && assert.ok(c >= 0 && c <= K.BOY, `${m}/${q} kapak ${j}: ${c}`)); for (const [j, a, c] of s.son.donus ?? []) { donen++; assert.ok(j < 4 ? c > K.BOY / 2 : c < K.BOY / 2); s.yer.forEach(([p, w], n) => n !== j && assert.ok(Math.hypot(p - a, w - c) >= K.yaricap(n) + K.yaricap(j), `${m}/${q} ${j}-${n}`)); } } } assert.ok(donen > 20, `${donen} dönüş`);
});
