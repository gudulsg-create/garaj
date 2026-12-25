import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KADRO } from '../../src/platform/kadro.js';
import { kadroKur, oylamalar, oylamaDurumu, oyGecerli, onbirSonucu, YUVALAR } from '../../src/platform/onbir-mantik.js';

const K = kadroKur(); const maclar = JSON.parse(readFileSync(new URL('../../data/iddaa.json', import.meta.url), 'utf8')).maclar;
const kur = (kay = 0) => { const s = new Set(); return YUVALAR.map((h) => { const l = KADRO.filter((o) => o.m.includes(h) && !s.has(o.id)); const o = l[kay % l.length]; s.add(o.id); return o.id; }); };
test('kadro: kimlikler benzersiz, her hatta her takımdan yeterli oyuncu', () => {
  assert.equal(new Set(KADRO.map((o) => o.id)).size, KADRO.length); for (const o of KADRO) assert.match(o.id, /^(gs|fb|bjk)-[a-z-]+$/, o.ad);
  for (const t of ['gs', 'fb', 'bjk']) for (const [h, n] of [['K', 2], ['D', 8], ['O', 8], ['F', 4]]) assert.ok(KADRO.filter((o) => o.t === t && o.m.includes(h)).length >= n, `${t} ${h}`);
});
test('oylama son maçtan 2 saat sonra açılır, 24 saat sürer', () => {
  const [o] = oylamalar(maclar.filter((m) => m.hafta === 16)); assert.equal(new Date(o.bas).toISOString(), '2026-12-21T19:00:00.000Z'); assert.equal(o.bit - o.bas, 86400000); assert.deepEqual([o.bas - 1, o.bas, o.bit - 1, o.bit].map((t) => oylamaDurumu(o, t)), ['bekliyor', 'acik', 'acik', 'bitti']);
  assert.deepEqual(oylamalar([{ hafta: 17, tarih: null }]), []);
});
test('oy: 11 farklı oyuncu, doğru mevki', () => { const l = kur(); assert.ok(oyGecerli(l, K)); assert.ok(!oyGecerli(l.slice(1), K)); assert.ok(!oyGecerli([...l.slice(0, 10), l[9]], K)); assert.ok(!oyGecerli([l[10], ...l.slice(1, 10), l[0]], K)); assert.ok(!oyGecerli(['yok', ...l.slice(1)], K)); });
test('sonuç: en çok oy alanlar 4-4-2 dizilir, süre dışı oy sayılmaz, kimse iki kez girmez', () => {
  const o = { hafta: 16, bas: 100, bit: 200 }; const a = kur(); const b = kur(1); const s = onbirSonucu({ u1: { k: a.join(), z: 150 }, u2: { k: a.join(), z: 199 }, u3: { k: b.join(), z: 120 }, u4: { k: b.join(), z: 200 }, u5: { k: b.join(), z: 99 }, u6: { k: 'x', z: 150 } }, o, K);
  assert.equal(s.katilan, 3); assert.deepEqual(Object.values(s.hatlar).map((x) => x.length), [1, 4, 4, 2]); const hepsi = Object.values(s.hatlar).flat().map((x) => x.id); assert.equal(new Set(hepsi).size, 11); assert.equal(s.hatlar.K[0].id, a[0]);
});
test('yönetici kadrosu: ekleme ve çıkarma', () => { const k = kadroKur({ 'gs-yeni': { ad: 'Yeni', t: 'gs', m: 'F', no: 77 }, [KADRO[0].id]: { gizli: true } }); assert.equal(k.get('gs-yeni').no, 77); assert.ok(k.get(KADRO[0].id).gizli); });

test('devre arası: haftalık oylama bitince ilk yarının 11i açılır, lig yeniden başlayınca kapanır', () => {
  const m = (hafta, t) => ({ hafta, tarih: t }); const l = oylamalar([m(15, '2026-12-14T20:00:00+03:00'), m(16, '2026-12-18T20:00:00+03:00'), m(16, '2026-12-21T20:00:00+03:00'), m(17, '2027-01-15T20:00:00+03:00'), m(17, '2027-01-17T19:00:00+03:00')]);
  const d = l.find((o) => o.devre); assert.equal(d.anahtar, 'd16'); assert.equal(d.ad, 'İlk yarı'); assert.equal(d.bas, l.find((o) => o.anahtar === 'h16').bit); assert.equal(d.bit, Date.parse('2027-01-15T20:00:00+03:00'));
  assert.equal(oylamaDurumu(d, Date.parse('2026-12-25T17:00:00+03:00')), 'acik'); assert.equal(oylamaDurumu(d, Date.parse('2027-01-15T20:00:00+03:00')), 'bitti'); assert.equal(l.filter((o) => o.devre).length, 1);
  assert.deepEqual(l.map((o) => o.anahtar), ['h15', 'h16', 'd16', 'h17']);
});

test('sezon istatistiği: bütün haftalar toplanır, ortalama puan çıkar', async () => {
  const { sezonIstatistigi } = await import('../../src/platform/oyuncu-kart.js');
  const o = { ad: 'Barış Alper Yılmaz', no: 53, t: 'gs', m: 'OF' }; const h = (gol, dk, ek) => ({ gs: { rakip: 'X A.Ş.', evMi: true, at: 2, ye: 1, l: [{ no: 53, ad: 'BARIŞ ALPER YILMAZ', ilk: dk === 90, gol, kk: 0, sari: 0, kir: 0, dk }], ...(ek ? { ek: { 53: { as: 1 } } } : {}) } });
  const s = sezonIstatistigi(o, { 1: h(1, 90, true), 2: h(0, 30), 3: { gs: { rakip: 'Y', evMi: false, at: 0, ye: 0, l: [] } } });
  assert.equal(s.mac, 2); assert.equal(s.ilk, 1); assert.equal(s.dk, 120); assert.equal(s.gol, 1); assert.equal(s.as, 1); assert.deepEqual(s.maclar.map((x) => x.hafta), [1, 2]); assert.ok(s.puan > 60);
  assert.equal(sezonIstatistigi(o, {}), undefined); assert.equal(sezonIstatistigi(o, { 3: { gs: { l: [] } } }), null);
});

test('kim kime: yalnız oylama süresindeki geçerli oylar, ilk veren önce', async () => {
  const { kimKime } = await import('../../src/platform/onbir-mantik.js');
  const K = kadroKur({}); const iyi = YUVALAR.map((h) => [...K.values()].filter((o) => o.m.includes(h))); const sec = []; YUVALAR.forEach((h, i) => { sec.push(iyi[i].find((o) => !sec.includes(o.id)).id); });
  const o = { bas: 100, bit: 200 }; const l = kimKime({ b: { k: sec.join(), z: 150 }, a: { k: sec.join(), z: 120 }, c: { k: 'x', z: 130 }, d: { k: sec.join(), z: 250 } }, o, K);
  assert.deepEqual(l.map((x) => x.uye), ['a', 'b']); assert.equal(l[0].ids.length, 11);
});
