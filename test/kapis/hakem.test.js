import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hakemIstemi, hakemCevabiniCoz, secenekIstemi, secenekCevabiniCoz } from '../../src/oyunlar/kapis/hakem.js';
import { yeniOyun, turBaslat, teklifVer, sat } from '../../src/oyunlar/kapis/oyun.js';

const oyun = () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], takimBoyu: 3 }), { kategori: 'Yırtıcı hayvanlar', secenekler: ['Aslan', 'Kaplan', 'Kurt', 'Ayı'] });
  o = sat(teklifVer(o, 'Ali', 6));
  o = sat(teklifVer(o, 'Ayşe', 4));
  return o;
};

const gecerli = {
  teams: [
    { player: 'Ali', score: 72, comments: [{ pick: 'Aslan', note: 'Kral.' }] },
    { player: 'Ayşe', score: 65, comments: [{ pick: 'Kaplan', note: 'Güçlü.' }] },
  ],
  winner: 'Ali',
  summary: 'Ali kazandı.',
};

test('hakemIstemi kategori, oyuncular, seçimler, fiyatlar ve eksik bilgisini içerir', () => {
  const s = hakemIstemi(oyun());
  for (const p of ['Yırtıcı hayvanlar', 'Ali', 'Ayşe', 'Aslan', 'Kaplan', '6 TL', '4 TL', 'JSON']) assert.ok(s.includes(p), p);
  assert.match(s, /eksik/i);
});

test('hakemCevabiniCoz çitli ve önü/arkası yazılı JSONu çözer', () => {
  const metin = 'İşte karar:\n```json\n' + JSON.stringify(gecerli) + '\n```\nİyi oyunlar!';
  const r = hakemCevabiniCoz(metin, ['Ali', 'Ayşe']);
  assert.equal(r.winner, 'Ali');
  assert.equal(r.teams.length, 2);
  assert.equal(r.teams[1].score, 65);
});

test('hakemCevabiniCoz geçersiz cevapları reddeder', () => {
  const ad = ['Ali', 'Ayşe'];
  const bozuk = (d) => () => hakemCevabiniCoz(JSON.stringify(d), ad);
  assert.throws(() => hakemCevabiniCoz('bu json değil', ad), /Hakem cevabı okunamadı/);
  assert.throws(bozuk({ ...gecerli, teams: [gecerli.teams[0]] }), /Hakem cevabı okunamadı/);
  assert.throws(bozuk({ ...gecerli, teams: [gecerli.teams[0], { ...gecerli.teams[1], score: 120 }] }), /Hakem cevabı okunamadı/);
  assert.throws(bozuk({ ...gecerli, teams: [gecerli.teams[0], { ...gecerli.teams[1], score: 50.5 }] }), /Hakem cevabı okunamadı/);
  assert.throws(bozuk({ ...gecerli, winner: 'Mehmet' }), /Hakem cevabı okunamadı/);
  assert.throws(bozuk({ ...gecerli, teams: [gecerli.teams[0], gecerli.teams[0]] }), /Hakem cevabı okunamadı/);
});

test('hakemCevabiniCoz eksik comments/summary alanlarını boş kabul eder', () => {
  const d = { teams: [{ player: 'Ali', score: 50 }, { player: 'Ayşe', score: 40 }], winner: 'Ali' };
  const r = hakemCevabiniCoz(JSON.stringify(d), ['Ali', 'Ayşe']);
  assert.deepEqual(r.teams[0].comments, []);
  assert.equal(r.summary, '');
});

test('secenekIstemi kategoriyi, adedi ve güncellik isteğini içerir', () => {
  const s = secenekIstemi('Türk rapçiler', 15);
  assert.ok(s.includes('Türk rapçiler'));
  assert.ok(s.includes('15'));
  assert.match(s, /güncel/i);
});

test('secenekCevabiniCoz tekrarları atar, azsa hata verir', () => {
  const liste = ['A', 'B', 'a', 'C', 'D', 'E', 'F', 'G', 'H', ' I '];
  assert.deepEqual(secenekCevabiniCoz('```json\n' + JSON.stringify(liste) + '\n```'), ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']);
  assert.throws(() => secenekCevabiniCoz(JSON.stringify(['A', 'B', 'C', 'D', 'E'])));
  assert.throws(() => secenekCevabiniCoz('liste yok'));
});

test('ekSecenekIstemi mevcutları dışlar ve adedi söyler', async () => {
  const { ekSecenekIstemi } = await import('../../src/oyunlar/kapis/hakem.js');
  const s = ekSecenekIstemi('Tatlılar', ['Baklava', 'Künefe'], 6);
  for (const p of ['Tatlılar', 'Baklava', 'Künefe', '6']) assert.ok(s.includes(p), p);
});

test('secenekCevabiniCoz en az parametresi', () => {
  assert.deepEqual(secenekCevabiniCoz('["A","B","C"]', 3), ['A', 'B', 'C']);
  assert.throws(() => secenekCevabiniCoz('["A","B"]', 3));
});
