import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kutulariOku, avrupaKur, sezonAdi, okumaZamani } from '../../araclar/avrupa.mjs';
import { liginMaclari } from '../../araclar/ligler.mjs';
import { listeKur } from '../../araclar/avrupa.mjs';
import { maclariHazirla, haftaMaclari, kuponSonucu, haftalari, aktifHafta, haftaBitti } from '../../src/platform/iddaa-mantik.js';

const kutu = (t, saat, ev, dep, skor, ek = '') => `{{#invoke:Football box|main
|date       = {{Start date|${t}|df=y}}
|time       = ${saat}
|team1      = ${ev} {{fbaicon|TUR}}
|score      = ${skor}
|team2      = {{fbaicon|NED}} ${dep}${ek}
|stadium    = [[Rams Park]], [[Istanbul]]
|report     = Report<ref>{{cite web |url=https://www.uefa.com/x/ |title=A vs. B |date=1 January 2026}}</ref>
}}
----
`;
const GS = '[[Galatasaray S.K. (football)|Galatasaray]]'; const FEY = '[[Feyenoord]]';
const T = (s) => Date.parse(s);

test('Vikipedi kutusu: takım, saat, skor', () => {
  const l = kutulariOku(`==Matches==\n${kutu('2027|1|19', '18:45&nbsp;{{small|(20:45 [[UTC+03:00|UTC+3]])}}', GS, FEY, '')}${kutu('2026|9|10', '21:00', '[[Fenerbahçe S.K. (football)|Fenerbahçe]]', '[[AS Roma|Roma]]', '1–1')}${kutu('2027|1|20', '21:00', 'Lens', 'FK Bodø/Glimt', 'v')}`, 'sl', 'lig');
  assert.equal(l.length, 3);
  assert.deepEqual([l[0].ev.ad, l[0].dep.ad, l[0].tarih, l[0].skor, l[0].macId], ['Galatasaray', 'Feyenoord', '2027-01-19T17:45:00.000Z', null, 'sl-l-galatasaray-feyenoord']);
  assert.equal(l[1].tarih, '2026-09-10T19:00:00.000Z'); assert.deepEqual(l[1].skor, { ev: 1, dep: 1 }); assert.equal(l[2].skor, null); assert.match(l[2].macId, /^[a-z0-9-]+$/);
});

test('uzatmada atılan goller 90 dakika skoruna girmez', () => {
  const g = (a, b) => `\n|aet = yes\n|goals1 =\n${a}\n|goals2 =\n${b}`;
  const [m] = kutulariOku(kutu('2026|2|25', '21:00', 'Juventus', 'Galatasaray', '3–2', g('*[[X|Locatelli]] {{goal|37|pen.}}\n*Gatti {{goal|70}}\n*McKennie {{goal|90+4}}', '*Osimhen {{goal|105+1}}\n*Yılmaz {{goal|119}}')), 'sl', 'eleme');
  assert.deepEqual(m.skor, { ev: 3, dep: 0 });
  const [e] = kutulariOku(kutu('2026|2|25', '21:00', 'A', 'B', '3–2', g('*X {{goal|37}}', '')), 'sl', 'eleme'); assert.equal(e.skor, null); assert.equal(e.elle, true);
});

test('sıradaki maç haftası yayınlanır, skor iki kez görülünce yazılır, saat geri açılmaz', () => {
  const l = (skor, gun = 19) => kutulariOku(kutu('2026|9|8', '21:00', FEY, GS, '1–2') + kutu(`2027|1|${gun}`, '18:45', GS, FEY, skor) + kutu('2027|1|27', '21:00', 'PSG', GS, ''), 'sl', 'lig');
  const bir = avrupaKur(l(''), [], T('2026-12-17T16:00:00Z')); assert.equal(bir.length, 1); assert.ok(bir[0].oran.MS1 > 1);
  const oyunda = avrupaKur(l('1–0', 21), bir, T('2027-01-19T18:30:00Z')); assert.equal(oyunda[0].tarih, bir[0].tarih); assert.equal(oyunda[0].skor, null);
  const iki = avrupaKur(l('3–1'), oyunda, T('2027-01-19T20:00:00Z')); assert.equal(iki.find((m) => m.macId === bir[0].macId).skor, null);
  const yanlis = avrupaKur(l('9–1'), iki, T('2027-01-19T20:30:00Z')); assert.equal(yanlis.find((m) => m.macId === bir[0].macId).skor, null);
  const uc = avrupaKur(l('9–1'), yanlis, T('2027-01-19T21:00:00Z')); assert.deepEqual(uc.find((m) => m.macId === bir[0].macId).skor, { ev: 9, dep: 1 }); assert.ok(uc.some((m) => m.macId.startsWith('sl-l-psg')));
  assert.equal(avrupaKur(l(''), bir, T('2027-01-24T20:00:00Z')).find((m) => m.macId === bir[0].macId).iade, true);
});

test('sezon adı ve okuma sıklığı', () => {
  assert.equal(sezonAdi(T('2026-12-17T00:00:00Z')), '2026–27'); assert.equal(sezonAdi(T('2027-05-01T00:00:00Z')), '2026–27');
  const m = { tarih: '2027-01-19T17:45:00Z', skor: null }; const son = '2027-01-19T17:00:00Z';
  assert.equal(okumaZamani([m], son, T('2027-01-19T18:00:00Z')), false); assert.equal(okumaZamani([m], son, T('2027-01-19T20:00:00Z')), true); assert.equal(okumaZamani([], null, 0), true);
});

test('oranlar yüzde 10 fazla, girilen iddaa oranı da öyle; Süper Lig ile Avrupa aynı kuponda', () => {
  const ham = [{ macId: 'a', hafta: 16, tarih: '2026-12-18T17:00:00Z', skor: { ev: 1, dep: 0 }, oran: { MS1: 2, MSX: 3, MS2: 4, CS1X: 1.2, CS12: null } }, { macId: 'sl-l-x-y', lig: 'sl', tarih: '2027-01-19T17:45:00Z', skor: { ev: 0, dep: 2 }, oran: { MS1: 2, MSX: 3, MS2: 4 } }];
  const l = maclariHazirla(ham, { 'sl-l-x-y': { oran: { MS1: 1.5, MSX: 3.5, MS2: 5 } } });
  assert.deepEqual([l[0].oran.MS1, l[0].oran.MSX, l[0].oran.CS1X, l[0].oran.CS12], [2.2, 3.3, 1.32, null]); assert.deepEqual([l[1].oran.MS1, l[1].oran.MS2, l[1].kaynak], [1.65, 5.5, 'iddaa']);
  const k = kuponSonucu({ yatir: 100, zaman: T('2026-12-17T16:00:00Z'), sec: { a: { s: 'MS1', o: 2.2 }, 'sl-l-x-y': { s: 'MS2', o: 5.5 } } }, haftaMaclari(l, 16)); assert.equal(k.durum, 'tuttu'); assert.equal(k.kazanc, 1210);
  assert.deepEqual(haftalari(l), [16]); assert.equal(aktifHafta(l), 16); assert.equal(haftaBitti(l, 16), true);
});

test('büyük ligler: saati kesin maç yayınlanır, biten skor hemen yazılır, ertelenen iade olur', () => {
  const m = (id, status, utcDate, home = null, away = null) => ({ id, status, utcDate, homeTeam: { id: 1, name: 'Arsenal FC', shortName: 'Arsenal' }, awayTeam: { id: 2, name: 'Manchester City FC', shortName: 'Man City' }, score: { fullTime: { home, away } } });
  const kur = (l, eski, t) => listeKur(liginMaclari({ matches: l }, 'pl'), eski, T(t), ['pl']);
  const bir = kur([m(1, 'FINISHED', '2026-12-12T15:00:00Z', 2, 1), m(2, 'TIMED', '2026-12-19T15:00:00Z'), m(3, 'SCHEDULED', '2026-12-20T00:00:00Z'), m(4, 'TIMED', '2026-12-27T15:00:00Z'), m(5, 'TIMED', '2026-12-20T15:00:00Z')], [], '2026-12-17T16:00:00Z');
  assert.deepEqual(bir.map((x) => x.macId), ['pl-2', 'pl-5']); assert.equal(bir[0].dep.kisa, 'Man. City'); assert.equal(bir[0].kesin, undefined);
  const iki = kur([m(2, 'IN_PLAY', '2026-12-19T15:00:00Z', 1, 0), m(5, 'POSTPONED', '2026-12-20T15:00:00Z')], bir, '2026-12-19T16:00:00Z'); assert.equal(iki[0].skor, null); assert.equal(iki[1].iade, true);
  assert.deepEqual(kur([m(2, 'FINISHED', '2026-12-19T15:00:00Z', 1, 3)], iki, '2026-12-19T17:00:00Z')[0].skor, { ev: 1, dep: 3 });
});
