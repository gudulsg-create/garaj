import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../../src/oyunlar/hain/hain.js';
import * as M from '../../src/oyunlar/hain/harita.js';
import { yonetici } from '../../src/oyunlar/hain/yonetici.js';
import { yerde } from '../../src/oyunlar/hain/bot.js';

const rast = (t) => () => { t = (t * 1664525 + 1013904223) % 4294967296; return t / 4294967296; };
const kisiler = (n, bot = false) => Array.from({ length: n }, (_, i) => ({ id: `o${i}`, ad: `Kişi${i}`, bot }));
/** Oyun fazına getirilmiş oyun ve herkesin yeri. */
function oyun(n = 6, ayar = {}, t = 5) { const d = H.kur(kisiler(n), ayar, 0, rast(t)); H.ilerlet(d, H.ROL_GOSTER); const yerler = Object.fromEntries(Object.keys(d.kisi).map((id) => [id, { x: 7, z: 12 }])); return { d, yer: (id) => yerler[id], yerler, hain: Object.keys(d.rol).find((x) => d.rol[x] === 'hain'), komsu: Object.keys(d.rol).filter((x) => d.rol[x] !== 'hain') }; }

test('hain: roller sayıya göre dağılır, komşular baştan çoğunluktadır', () => {
  for (let n = 4; n <= 15; n++) for (const h of [1, 2, 3]) { const d = H.kur(kisiler(n), { hain: h }, 0, rast(n * 7 + h)); const say = Object.values(d.rol).filter((x) => x === 'hain').length; assert.ok(say >= 1 && say * 2 < n && say <= h, `${n} kişi ${say} hain`); }
  assert.throws(() => H.kur(kisiler(3), {}, 0)); assert.throws(() => H.kur(kisiler(16), {}, 0));
});
test('hain: herkese farklı görevler düşer', () => { for (const g of [3, 5, 7]) { const d = H.kur(kisiler(8), { gorev: g }, 0, rast(g)); for (const l of Object.values(d.gorev)) { assert.equal(l.length, g); assert.equal(new Set(l).size, g); assert.ok(l.every(M.gorevBul)); } } });
test('hain: açık durum oyun bitene kadar rolleri sızdırmaz', () => {
  const { d, hain, komsu } = oyun(7, { hain: 2 }); const a = JSON.stringify(H.acik(d)); assert.ok(!/muhtar|kapici|"rol"|komsu/.test(a)); assert.equal(H.kisisel(d, komsu[0]).ortak.length, 0); assert.equal(H.kisisel(d, hain).ortak.length, 1);
  H.uygula(d, komsu[0], { t: 'zil' }, () => ({ x: 7, z: 12 }), 7000); H.uygula(d, komsu[0], { t: 'oy', v: hain }, () => null, 8000); const b = H.acik(d); assert.deepEqual(b.oyVeren, { [komsu[0]]: 1 }); assert.ok(!JSON.stringify(b).includes('"oy"'));
});
test('hain: bayıltma menzil, bekleme ve role bakar', () => {
  const { d, yer, yerler, hain, komsu } = oyun(); const z = 60000; const v = komsu[0]; assert.equal(H.uygula(d, komsu[1], { t: 'bayilt', v }, yer, z), false); assert.equal(H.uygula(d, hain, { t: 'bayilt', v }, yer, 7000), false); yerler[v] = { x: 40, z: 0 }; assert.equal(H.uygula(d, hain, { t: 'bayilt', v }, yer, z), false); yerler[v] = { x: 8, z: 12 };
  assert.ok(H.uygula(d, hain, { t: 'bayilt', v }, yer, z)); assert.equal(d.kisi[v].c, 0); assert.equal(d.ceset.length, 1); assert.equal(H.uygula(d, hain, { t: 'bayilt', v: komsu[1] }, yer, z + 1000), false); assert.equal(H.uygula(d, v, { t: 'bildir', v }, yer, z), false); assert.ok(H.uygula(d, komsu[1], { t: 'bildir', v }, yer, z)); assert.equal(d.faz, 'toplanti');
});
test('hain: oylama: muhtarın oyu iki sayılır, eşitlikte kimse gitmez', () => {
  const { d, yer, hain, komsu } = oyun(6); const muhtar = komsu.find((x) => d.rol[x] === 'muhtar'); const duz = komsu.filter((x) => x !== muhtar); H.uygula(d, muhtar, { t: 'zil' }, yer, 7000); assert.equal(H.uygula(d, muhtar, { t: 'zil' }, yer, 7001), false);
  H.uygula(d, muhtar, { t: 'oy', v: hain }, yer, 7100); H.uygula(d, duz[0], { t: 'oy', v: duz[1] }, yer, 7100); for (const x of [duz[1], duz[2], duz[3], hain]) H.uygula(d, x, { t: 'oy', v: 'pas' }, yer, 7100); assert.equal(H.uygula(d, hain, { t: 'oy', v: 'pas' }, yer, 7200), false); assert.ok(H.ilerlet(d, 11000)); assert.equal(d.sonuc.giden, null); assert.equal(d.faz, 'sonuc');
  H.ilerlet(d, 20000); assert.equal(d.faz, 'oyun'); H.uygula(d, duz[0], { t: 'zil' }, yer, 21000); for (const x of [muhtar, ...duz]) H.uygula(d, x, { t: 'oy', v: hain }, yer, 22000); H.uygula(d, hain, { t: 'oy', v: 'pas' }, yer, 22000); H.ilerlet(d, 25000); assert.equal(d.sonuc.giden, hain); assert.equal(d.sonuc.hain, true); H.ilerlet(d, 40000); assert.equal(d.faz, 'bitti'); assert.equal(d.kazanan, 'komsu'); assert.ok(H.acik(d).rol);
});
test('hain: bütün görevler bitince komşular kazanır; bayılan da görevini bitirebilir', () => {
  const { d, hain, komsu, yer } = oyun(5, { gorev: 3 }); assert.ok(H.uygula(d, hain, { t: 'bayilt', v: komsu[0] }, yer, 60000)); assert.equal(H.uygula(d, hain, { t: 'gorev', v: d.gorev[hain][0] }, () => M.gorevBul(d.gorev[hain][0]), 60000), false);
  for (const id of komsu) for (const g of d.gorev[id]) { assert.equal(H.uygula(d, id, { t: 'gorev', v: g }, () => ({ x: -70, z: 40 }), 61000), false); assert.ok(H.uygula(d, id, { t: 'gorev', v: g }, () => M.gorevBul(g), 61000)); } assert.equal(d.kazanan, 'komsu');
});
test('hain: su arızası giderilmezse hain kazanır, iki vana da açılırsa biter', () => {
  const a = oyun(); assert.equal(H.uygula(a.d, a.komsu[0], { t: 'ariza', v: 'su' }, a.yer, 60000), false); assert.ok(H.uygula(a.d, a.hain, { t: 'ariza', v: 'su' }, a.yer, 60000)); assert.equal(H.uygula(a.d, a.komsu[0], { t: 'zil' }, a.yer, 60001), false); H.ilerlet(a.d, 200000); assert.equal(a.d.kazanan, 'hain');
  const b = oyun(); H.uygula(b.d, b.hain, { t: 'ariza', v: 'su' }, b.yer, 60000); for (const p of M.ARIZA.su) assert.ok(H.uygula(b.d, b.komsu[0], { t: 'onar', v: p.id }, () => p, 61000)); assert.equal(b.d.ariza, null);
});
test('hain: sayı eşitlenince hain kazanır, ayrılan oyuncu sayılmaz', () => { const { d, komsu } = oyun(5); for (const id of komsu.slice(0, 2)) H.ayril(d, id, 9000); assert.equal(d.faz, 'oyun'); H.ayril(d, komsu[2], 9000); assert.equal(d.kazanan, 'hain'); const e = oyun(5); H.ayril(e.d, e.hain, 9000); assert.equal(e.d.kazanan, 'komsu'); });
test('hain: saklambaçta ebe bellidir, süre dolunca saklananlar kazanır', () => { const { d, hain, komsu, yer } = oyun(4, { mod: 'saklambac' }); assert.equal(H.acik(d).ebe, hain); assert.equal(H.uygula(d, hain, { t: 'bayilt', v: komsu[0] }, yer, 10000), false); assert.ok(H.uygula(d, hain, { t: 'bayilt', v: komsu[0] }, yer, 30000)); assert.equal(d.ceset.length, 0); assert.equal(d.faz, 'oyun'); H.ilerlet(d, d.bitis + 1); assert.equal(d.kazanan, 'komsu'); });
test('hain: durum JSON olarak saklanıp geri yüklenebilir', () => { const { d, hain, komsu, yer } = oyun(6); const e = JSON.parse(JSON.stringify(d)); assert.ok(H.uygula(e, hain, { t: 'bayilt', v: komsu[0] }, yer, 60000)); });

test('harita: bütün noktalar boş yerde ve başlangıçtan yürünerek ulaşılır', () => {
  for (const p of [...M.GOREVLER, ...M.GECITLER, ...M.ARIZA.elektrik, ...M.ARIZA.su]) { assert.ok(M.bosMu(p.x, p.z), `${p.id} engelin içinde`); const y = M.yolBul(7, 12, p.x, p.z); assert.ok(y.length, `${p.id} yolu yok`); assert.ok(Math.hypot(y.at(-1)[0] - p.x, y.at(-1)[1] - p.z) < 1.5); }
  for (let n = 4; n <= 15; n++) for (let i = 0; i < n; i++) { const b = H.basYeri(i, n); assert.ok(M.bosMu(b.x, b.z), `başlangıç ${i}/${n}`); }
});
test('harita: istenen bütün yerler var, duvardan geçilmez, duvarın ardı görünmez', () => {
  for (const [ad, x, z] of [['Garaj', 7, 3], ['Arka Bakkal', 38.6, 22], ['A101', 47, 34], ['Cami', -52, -43], ['Üçgen Park', -40, -13], ['Şelale Park', -14, -64], ['Çıksorut', 53, -58], ['Muhtarlık', 22, -62], ['Zom Döner', 49, -81]]) assert.equal(M.yerAdi(x, z), ad); assert.equal(M.BLOKLAR.map((b) => b.harf).join(''), 'ABCDEFGH'); for (const b of M.BLOKLAR) assert.equal(M.yerAdi(b.x, b.z), `${b.harf} Blok`);
  let [x, z] = [7, -8]; for (let i = 0; i < 300; i++) [x, z] = M.yuru(x, z, 0, 0.2); assert.ok(z < -1.4, `garajın arka duvarından geçti: ${z}`); assert.equal(M.gorur(7, -6, 7, 2), false); assert.equal(M.gorur(7, 12, 7, 2), true); [x, z] = M.yuru(-73, 0, -20, 0); assert.ok(x >= M.SINIR.x0);
});
test('hain: yer adları doğru ek alır', () => { assert.equal(yerde('Garaj'), "Garaj'da"); assert.equal(yerde('Arka Bakkal'), "Arka Bakkal'da"); assert.equal(yerde('Cami'), "Cami'de"); assert.equal(yerde('Üçgen Park'), "Üçgen Park'ta"); assert.equal(yerde('Çıksorut'), "Çıksorut'ta"); assert.equal(yerde('Muhtarlık'), "Muhtarlık'ta"); assert.equal(yerde('Site içi'), 'Site içinde'); assert.equal(yerde('Durak yolu'), 'Durak yolunda'); assert.equal(yerde('Aşağı yol'), 'Aşağı yolda'); assert.equal(yerde('A Blok'), "A Blok'ta"); });

test('hain: botlar oyunu baştan sona oynar, iki taraf da kazanabilir', () => {
  const kazanan = { komsu: 0, hain: 0 }; for (let t = 1; t <= 8; t++) { let z = 0; const r = rast(t * 977); const d = H.kur(kisiler(8, true), { hain: 1, gorev: 5 }, 0, r); const y = yonetici(d, { r }); let n = 0; while (d.faz !== 'bitti' && n++ < 20000) { z += 80; y.adim(0.08, z); } assert.equal(d.faz, 'bitti', `oyun ${t} bitmedi: ${JSON.stringify(H.ilerleme(d))}`); kazanan[d.kazanan]++; } assert.ok(kazanan.komsu + kazanan.hain === 8); if (process.env.GOSTER) console.log(kazanan);
});
test('hain: botlar saklambacı da bitirir', () => { let z = 0; const r = rast(31); const d = H.kur(kisiler(6, true), { mod: 'saklambac' }, 0, r); const y = yonetici(d, { r }); let n = 0; while (d.faz !== 'bitti' && n++ < 6000) { z += 80; y.adim(0.08, z); } assert.equal(d.faz, 'bitti'); if (process.env.GOSTER) console.log(d.kazanan, z / 1000); });
