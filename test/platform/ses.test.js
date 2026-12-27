import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { sesYeri, oturanlariBul, sesEsleri, doluMu, konusmaTakip, durumYazi, sonGorulenler, micHatasi, SES_EN_COK } from '../../src/platform/ses-mantik.js';
import { sesAgi } from '../../src/platform/ses-bag.js';

test('ses yalnız online oda ve masalarda olur', () => {
  assert.deepEqual(sesYeri('#oda/abcd'), { tur: 'oda', id: 'ABCD', yol: 'ses/oda/ABCD' });
  assert.deepEqual(sesYeri('#masa/-Ox1'), { tur: 'masa', id: '-Ox1', yol: 'ses/masa/-Ox1' });
  assert.deepEqual(sesYeri('#oyun/-Ox2'), { tur: 'kmasa', id: '-Ox2', yol: 'ses/kmasa/-Ox2' });
  for (const h of ['', '#', '#oda', '#masa/', '#bot/b1', '#misafir/x', '#lig', '#dovus', '#oda/a.b']) assert.equal(sesYeri(h), null, h);
});
test('masada oturanlar: kurucu ve rakip, kalabalık masada koltuklar, odada oyuncular (misafirler hariç)', () => {
  assert.deepEqual(oturanlariBul('masa', { kurucu: 'a', katilim: { uye: 'b' } }), ['a', 'b']); assert.deepEqual(oturanlariBul('masa', { kurucu: 'a' }), ['a']);
  assert.deepEqual(oturanlariBul('kmasa', { oyuncu: { 0: { u: 'a' }, 2: { u: 'c' } } }), ['a', 'c']);
  assert.deepEqual(oturanlariBul('oda', { kurucu: 'a', oyuncular: { a: { ad: 'A' }, b: { ad: 'B' }, m_x: { ad: 'Konuk' }, c: { cevrimici: false } }, atilan: { b: { ad: 'B' } } }), ['a']);
  for (const t of ['masa', 'kmasa', 'oda']) assert.deepEqual(oturanlariBul(t, null), []); assert.deepEqual(oturanlariBul('masa', { kurucu: 'a', katilim: { uye: 'b' }, iptal: 1 }), []);
});
test('bağlanılacaklar: seste olan ve masada oturan ötekiler; kalkan kişi düşer', () => {
  const k = { a: { o: '1' }, b: { o: '2', k: true }, c: { o: '3' }, d: {} };
  assert.deepEqual(sesEsleri(k, ['a', 'b', 'd'], 'a'), [{ id: 'b', o: '2', kapali: true }]); assert.deepEqual(sesEsleri(null, ['a'], 'a'), []);
});
test('ses en çok sekiz kişilik; içerideki kişi yeniden girebilir', () => {
  assert.equal(SES_EN_COK, 8); const k = Object.fromEntries('abcdefgh'.split('').map((x) => [x, { o: x }])); const o = 'abcdefghi'.split('');
  assert.equal(doluMu(k, o, 'i'), true); assert.equal(doluMu(k, o, 'a'), false); assert.equal(doluMu(k, o.slice(1), 'i'), false);
});
test('konuşma ışığı sesle yanar, kısa aralarda sönmez', () => {
  const t = konusmaTakip(); assert.equal(t('a', 0.001, 0), false); assert.equal(t('a', 0.2, 100), true); assert.equal(t('a', 0, 400), true); assert.equal(t('a', 0, 900), false); assert.equal(t('b', 0, 900), false);
});
test('bağlanamayan kişi açıkça yazılır', () => { assert.equal(durumYazi('baglaniyor', false), 'Bağlanıyor…'); assert.match(durumYazi('olmadi', false), /duyamıyorsunuz/); assert.equal(durumYazi('bagli', true), 'Mikrofonu kapalı'); assert.equal(durumYazi('bagli', false), ''); });

test('sunucu bağlantısı kısa süre kopan kişinin sesi kesilmez, masadan kalkanınki hemen kesilir', () => {
  const g = sonGorulenler(); const b = { id: 'b', o: '2', kapali: false }; assert.deepEqual(g([b], ['a', 'b'], 0), [b]); assert.deepEqual(g([], ['a', 'b'], 9000), [b]); assert.deepEqual(g([], ['a'], 9100), []); assert.deepEqual(g([b], ['a', 'b'], 9200), [b]); assert.deepEqual(g([], ['a', 'b'], 20000), []);
  assert.deepEqual(g([{ ...b, o: '3' }], ['a', 'b'], 20100).map((x) => x.o), ['3']);
});
test('mikrofon açılamazsa nedeni yazılır', () => { assert.match(micHatasi({ name: 'NotAllowedError' }), /izin/); assert.match(micHatasi({ name: 'NotFoundError' }), /bulunamadı/); assert.match(micHatasi({ name: 'NotReadableError' }), /başka bir uygulama/); assert.match(micHatasi(null), /Safari ya da Chrome/); });

// ---------- Bağlantı: sahte telefonlar ve ortak sahte sunucu ----------
const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
function ortam() {
  const db = {}; const din = new Set(); const al = (p) => { const l = Object.entries(db).filter(([k]) => k.startsWith(`${p}/`)); return l.length ? Object.fromEntries(l.map(([k, v]) => [k.slice(p.length + 1), v])) : null; };
  const haber = (p) => { for (const d of din) if (p.startsWith(`${d.p}/`)) setTimeout(() => din.has(d) && d.f(al(d.p)), 1); }; const giden = [];
  const sunucu = { dinle: async (p, f) => { const d = { p, f }; din.add(d); setTimeout(() => f(al(p)), 1); return () => din.delete(d); }, yaz: async (p, v) => { giden.push([p, v]); db[p] = v; haber(p); }, sil: async (p) => { delete db[p]; haber(p); } };
  const hepsi = new Map(); let no = 0; let engel = false;
  class PC {
    constructor() { this.no = ++no; hepsi.set(this.no, this); this.connectionState = 'new'; this.iceGatheringState = 'complete'; this.izler = []; this.signalingState = 'stable'; }
    addEventListener() {} addTrack(t) { this.izler.push(t); } getSenders() { return this.izler.map((t, i) => ({ track: t, replaceTrack: async (y) => { this.izler[i] = y; } })); }
    getReceivers() { return []; }
    async createOffer() { return { type: 'offer', sdp: `sdp${this.no}` }; } async createAnswer() { return { type: 'answer', sdp: `sdp${this.no}` }; }
    async setLocalDescription(d) { this.localDescription = d; this.signalingState = d.type === 'offer' ? 'have-local-offer' : 'stable'; }
    async setRemoteDescription(d) { this.es = hepsi.get(Number(d.sdp.slice(3))); if (d.type === 'answer') { this.signalingState = 'stable'; setTimeout(() => { if (engel) return; for (const x of [this, this.es]) if (x.connectionState !== 'closed') { x.durum('connected'); x.ontrack?.({ streams: [`ses${x.es.no}`], track: {} }); } }, 2); } }
    durum(s) { this.connectionState = s; this.onconnectionstatechange?.(); }
    close() { this.connectionState = 'closed'; }
  }
  const telefon = (ben, oturum = `o-${ben}`) => { const caldi = []; const a = sesAgi({ yol: 'ses/oda/K', ben, oturum, akis: { getAudioTracks: () => [`mik-${ben}`] }, degisti: () => {}, sunucu, kur: () => new PC(), cal: (s) => { const c = { s, sus: false, bitti: false }; caldi.push(c); return { sustur: (x) => { c.sus = x; }, kapat: () => { c.bitti = true; } }; }, sure: { topla: 5, kopuk: 15, deneme: 60 } }); return { a, caldi, oturum }; };
  return { db, giden, sunucu, telefon, hepsi, engelle: (x) => { engel = x; } };
}
const es = (...l) => l.map(([id, t]) => ({ id, o: t.oturum }));

test('üç telefon birbirine doğrudan bağlanır, herkes ötekileri duyar', async () => {
  const s = ortam(); const [a, b, c] = ['a', 'b', 'c'].map((x) => s.telefon(x)); a.a.esler(es(['b', b], ['c', c])); await uyu(8); b.a.esler(es(['a', a], ['c', c])); c.a.esler(es(['a', a], ['b', b])); await uyu(60);
  for (const [t, d] of [[a, ['b', 'c']], [b, ['a', 'c']], [c, ['a', 'b']]]) { assert.deepEqual(d.map((x) => t.a.durum(x)), ['bagli', 'bagli']); assert.equal(t.caldi.filter((x) => !x.bitti).length, 2); }
  assert.equal(s.giden.filter(([, v]) => v.t === 'o').length, 3, 'her çift için tek teklif'); assert.deepEqual(s.db, {}, 'bağlanınca adres bilgisi sunucudan silinir');
  assert.ok(s.giden.every(([p, v]) => p.startsWith('ses/oda/K/tanis/') && v.d !== undefined)); for (const t of [a, b, c]) t.a.kapat();
});
test('çıkan kişinin bağlantısı kapanır; yeniden gelince (yeni oturum) yeniden bağlanır', async () => {
  const s = ortam(); const a = s.telefon('a'); const b = s.telefon('b'); a.a.esler(es(['b', b])); b.a.esler(es(['a', a])); await uyu(40); assert.equal(a.a.durum('b'), 'bagli');
  b.a.kapat(); a.a.esler([]); assert.equal(a.a.durum('b'), null); assert.equal(a.caldi[0].bitti, true); assert.equal(b.caldi[0].bitti, true);
  const b2 = s.telefon('b', 'o-b2'); b2.a.esler(es(['a', a])); a.a.esler(es(['b', b2])); await uyu(40); assert.equal(a.a.durum('b'), 'bagli'); assert.equal(b2.a.durum('a'), 'bagli'); a.a.kapat(); b2.a.kapat();
});
test('eski oturumdan kalan teklif işlenmez', async () => {
  const s = ortam(); s.db['ses/oda/K/tanis/b/a'] = { t: 'o', n: 'x', b: 'eski', k: 'o-b', d: 'sdp1' }; const b = s.telefon('b'); b.a.esler([{ id: 'a', o: 'yeni' }]); await uyu(20); assert.equal(s.hepsi.size, 0); assert.equal(b.a.durum('a'), 'baglaniyor'); b.a.kapat();
});
test('kopan bağlantı kendiliğinden yeniden kurulur', async () => {
  const s = ortam(); const a = s.telefon('a'); const b = s.telefon('b'); a.a.esler(es(['b', b])); b.a.esler(es(['a', a])); await uyu(40); const ilk = s.hepsi.size;
  for (const p of [...s.hepsi.values()]) p.durum('disconnected'); await uyu(90); assert.ok(s.hepsi.size > ilk); assert.equal(a.a.durum('b'), 'bagli'); assert.equal(b.a.durum('a'), 'bagli'); a.a.kapat(); b.a.kapat();
});
test('hat izin vermezse iki taraf da üç denemede bırakır; yeniden dene her iki taraftan çalışır', async () => {
  const s = ortam(); s.engelle(true); const a = s.telefon('a'); const b = s.telefon('b'); a.a.esler(es(['b', b])); b.a.esler(es(['a', a])); await uyu(260);
  assert.equal(a.a.durum('b'), 'olmadi'); assert.equal(b.a.durum('a'), 'olmadi'); assert.equal(s.giden.filter(([, v]) => v.t === 'o').length, 3);
  s.engelle(false); b.a.yenile('a'); await uyu(60); assert.equal(a.a.durum('b'), 'bagli'); assert.equal(b.a.durum('a'), 'bagli'); a.a.kapat(); b.a.kapat();
});
test('bir kişi yalnız bende susar, yeniden bağlanınca da susuk kalır', async () => {
  const s = ortam(); const a = s.telefon('a'); const b = s.telefon('b'); a.a.esler(es(['b', b])); b.a.esler(es(['a', a])); await uyu(40); a.a.sustur('b', true); assert.equal(a.caldi[0].sus, true); assert.equal(b.caldi[0].sus, false); assert.equal(a.a.susukMu('b'), true);
  for (const p of [...s.hepsi.values()]) p.durum('failed'); await uyu(60); assert.equal(a.caldi.length, 2); assert.equal(a.caldi.at(-1).sus, true); a.a.sustur('b', false); assert.equal(a.caldi.at(-1).sus, false); a.a.kapat(); b.a.kapat();
});

test('mikrofon yenilenince (arka plandan dönüş) bağlantı bozulmadan yeni mikrofon kullanılır', async () => {
  const s = ortam(); const a = s.telefon('a'); const b = s.telefon('b'); a.a.esler(es(['b', b])); b.a.esler(es(['a', a])); await uyu(40); const n = s.hepsi.size; a.a.mikrofon({ getAudioTracks: () => ['yeni'] }); await uyu(5);
  assert.equal(s.hepsi.size, n); assert.ok([...s.hepsi.values()].some((p) => p.izler[0] === 'yeni')); assert.equal(a.a.durum('b'), 'bagli'); a.a.kapat(); b.a.kapat();
});

// ---------- Kural ----------
test('kural: yalnız o masada oturan üye sese girer; bağlantı bilgisini yalnız alıcısı okur', () => {
  const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const Z = { '.sv': 'timestamp' }; const ki = (o = 'abcdef12') => ({ o, z: Z });
  const yeni = () => new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, ece: { ad: 'Ece' } }, uidler: { ua: 'ali', uc: 'can', ue: 'ece' }, odalar: { KOD1: { kurucu: 'ali', misafir: true, oyuncular: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, m_ux: { ad: 'Konuk' } } } }, masalar: { m1: { kurucu: 'ali', katilim: { uye: 'can' } } }, kmasa: { k1: { kurucu: 'can', oyuncu: { 0: { u: 'can' }, 3: { u: 'ali' } } } } });
  for (const y of ['oda/KOD1', 'masa/m1', 'kmasa/k1']) {
    const s = yeni(); const kisi = `ses/${y}/kisi`; const tanis = `ses/${y}/tanis`; const sig = (ek) => ({ t: 'o', n: 'n1', b: 'abcdef12', k: 'abcdef34', d: 'v=0', z: Z, ...ek });
    assert.ok(s.yaz('ua', `${kisi}/ali`, ki()), y); assert.ok(s.yaz('ua', `${kisi}/ali`, { ...ki(), k: true })); assert.ok(!s.yaz('ua', `${kisi}/can`, ki()), 'başkası adına'); assert.ok(!s.yaz('ue', `${kisi}/ece`, ki()), 'masada değil'); assert.ok(!s.yaz('ux', `${kisi}/m_ux`, ki()), 'misafir'); assert.ok(!s.yaz(null, `${kisi}/ali`, null));
    assert.ok(!s.yaz('ua', `${kisi}/ali`, { ...ki(), x: 1 })); assert.ok(!s.yaz('ua', `${kisi}/ali`, { o: 'a'.repeat(40), z: Z })); assert.ok(!s.yaz('ua', `${kisi}/ali`, { o: 'abcdef12', z: 5 }));
    assert.ok(s.oku('uc', kisi)); assert.ok(!s.oku('ue', kisi)); assert.ok(!s.oku('ux', kisi)); assert.ok(!s.oku('ua', 'ses'));
    assert.ok(s.yaz('ua', `${tanis}/can/ali`, sig())); assert.ok(!s.yaz('uc', `${tanis}/ali/ali`, sig()), 'gönderen taklidi'); assert.ok(!s.yaz('ue', `${tanis}/can/ece`, sig())); assert.ok(!s.yaz('ua', `${tanis}/ece/ali`, sig()), 'alıcı masada değil'); assert.ok(!s.yaz('ua', `${tanis}/can/ali`, sig({ d: 'x'.repeat(20001) }))); assert.ok(!s.yaz('ua', `${tanis}/can/ali`, sig({ t: 'z' })));
    assert.ok(s.oku('uc', `${tanis}/can`)); assert.ok(!s.oku('ua', `${tanis}/can`), 'başkasının adres bilgisi okunmaz'); assert.ok(!s.oku('ue', `${tanis}/can`));
    assert.ok(!s.yaz('ue', `${tanis}/can`, null)); assert.ok(!s.yaz('uc', `${tanis}/can`, { ali: sig({ d: 'sahte' }) }), 'alıcı yalnız silebilir'); assert.ok(s.yaz('uc', `${tanis}/can`, null)); assert.ok(s.yaz('ua', `${tanis}/can/ali`, sig())); assert.ok(s.yaz('ua', `${tanis}/can/ali`, null)); assert.ok(!s.yaz('uc', `${kisi}/ali`, null)); assert.ok(s.yaz('ua', `${kisi}/ali`, null));
  }
});
test('kural: odadan çıkarılan ve masadan kalkan sese giremez, ama kendi kaydını silebilir', () => {
  const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const Z = { '.sv': 'timestamp' };
  const s = new Benzetim(K, { uidler: { uc: 'can' }, odalar: { KOD1: { kurucu: 'ali', oyuncular: { ali: { ad: 'Ali' }, can: { ad: 'Can' } }, atilan: { can: { ad: 'Can', z: 1 } } } }, ses: { oda: { KOD1: { kisi: { can: { o: 'abcdef12', z: 1 } } } } } });
  assert.ok(!s.yaz('uc', 'ses/oda/KOD1/kisi/can', { o: 'abcdef99', z: Z })); assert.ok(!s.oku('uc', 'ses/oda/KOD1/kisi')); assert.ok(s.yaz('uc', 'ses/oda/KOD1/kisi/can', null));
});

// ---------- Sesteyim kaydı (bulut.js) ----------
const kaynak = fs.readFileSync('src/platform/bulut.js', 'utf8').replace(/\r/g, '');
test('sesteyim kaydı: bağlantı gelince yazılır, kopunca sunucu siler, çıkınca yalnız kendi oturumunu siler', async () => {
  const i = kaynak.indexOf('export async function sesVarlik'); assert.ok(i > 0); const bolum = kaynak.slice(i, kaynak.indexOf('\n}\n', i) + 3).replace('export ', '');
  const db = {}; const kopunca = new Set(); let bag; const f = { ref: (_, y) => y, onDisconnect: (r) => ({ remove: async () => { kopunca.add(r); }, cancel: async () => { kopunca.delete(r); } }), set: async (r, v) => { db[r] = v; }, get: async (r) => ({ val: () => db[r] ?? null }), remove: async (r) => { delete db[r]; }, onValue: (r, g) => { bag = g; g({ val: () => true }); return () => { bag = null; }; } };
  const kur = new Function('bulut', `${bolum}; return sesVarlik;`)(async () => ({ f, db: 0 })); const K = 'ses/oda/K/kisi/a'; const v = await kur('ses/oda/K', 'a', 'o1'); await uyu(5);
  assert.equal(db[K].o, 'o1'); assert.ok(kopunca.has(K)); assert.ok(kopunca.has('ses/oda/K/tanis/a')); await v.kapali(true); assert.equal(db[K].k, true); delete db[K]; bag({ val: () => false }); bag({ val: () => true }); await uyu(5); assert.equal(db[K].o, 'o1'); assert.equal(db[K].k, true);
  await v.kapat(); assert.equal(db[K], undefined); assert.equal(kopunca.size, 0); const w = await kur('ses/oda/K', 'a', 'o1'); await uyu(5); db[K] = { o: 'baska' }; await w.kapat(); assert.equal(db[K].o, 'baska');
});
