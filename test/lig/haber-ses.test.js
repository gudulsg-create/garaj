// Haber spikerinin sesi: kadın ve doğal ses seçimi, okunacak metin, cümle cümle okuma.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { haberSesi, okunur, cumleler, sayiYaz, siraYaz } from '../../src/oyunlar/lig/haber-ses.js';
import { yeniSezon, haftaOyna } from '../../src/oyunlar/lig/sezon.js';
import { haberler } from '../../src/oyunlar/lig/haber.js';
import { yayinKur, sayfalar } from '../../src/oyunlar/lig/ui-bulten.js';
const s = (name, ek = {}) => ({ name, lang: 'tr-TR', voiceURI: name, localService: true, ...ek });

test('spiker kadındır: doğal kadın ses önde, erkek ses ancak başka yoksa', () => {
  const tolga = s('Microsoft Tolga - Turkish (Turkey)'); const ahmet = s('Microsoft Ahmet Online (Natural) - Turkish (Turkey)', { localService: false }); const emel = s('Microsoft Emel Online (Natural) - Turkish (Turkey)', { localService: false });
  assert.equal(haberSesi([tolga, ahmet, emel]), emel); assert.equal(haberSesi([s('Yelda'), s('Yelda (Enhanced)')]).name, 'Yelda (Enhanced)'); assert.equal(haberSesi([tolga, s('Google Türkçe')]).name, 'Google Türkçe'); assert.equal(haberSesi([tolga]), tolga); assert.equal(haberSesi([{ name: 'Jenny', lang: 'en-US' }]), null); assert.equal(haberSesi([]), undefined);
  assert.equal(haberSesi([tolga, emel], true), tolga, 'internet sesi gelmiyorsa cihazdaki');
});
test('sayılar ve sıralar yazıyla', () => { assert.deepEqual([0, 7, 10, 21, 90].map(sayiYaz), ['sıfır', 'yedi', 'on', 'yirmi bir', 'doksan']); assert.deepEqual([1, 2, 4, 12, 20, 33, 67].map(siraYaz), ['birinci', 'ikinci', 'dördüncü', 'on ikinci', 'yirminci', 'otuz üçüncü', 'altmış yedinci']); });
test('okunan metinde skor, hafta, dakika, para ve kısaltma doğru söylenir', () => {
  for (const [a, b] of [['Galatasaray 2-1 Göztepe', 'Galatasaray iki bir Göztepe'], ['12. hafta maçı', 'on ikinci hafta maçı'], ['Osimhen (12, 45), Sané (67 pen.).', 'Osimhen, on ikinci ve kırk beşinci dakikada, Sané, altmış yedinci dakikada penaltıdan.'], ['İcardi (90+3).', 'İcardi, doksan artı üçüncü dakikada.'], ['2,5 milyon €', '2,5 milyon avro'], ['1.500 coin', '1500 coin'], ['Gaziantep FK’yı yendi', 'Gaziantep Fe Ka’yı yendi'], ['A - B', 'A ile B'], ['Ali (2 maç)', 'Ali, 2 maç'], ['penaltılar 4-3', 'penaltılar dört üç']]) assert.equal(okunur(a), b);
});
test('bütün haberler cümlelere bölünür, sözcük kaybolmaz, uzun cümle kalmaz', () => {
  const S = yeniSezon(2, 'ses', 1); for (let i = 0; i < 8; i++) haftaOyna(S); for (const h of haberler(S)) for (const m of [h.baslik, h.ozet, ...h.govde]) { const o = okunur(m); const l = cumleler(o); assert.equal(l.join(' ').replace(/\s+/g, ' '), o); for (const c of l) assert.ok(c.length <= 160, c); assert.doesNotMatch(o, /[()€→]|\d-\d|\d\. [a-zçğıöşü]/, o); }
});
test('yayın cümle cümle okur: arada durur, son cümlede sayfa geçer, kesilince kalan okunmaz', () => {
  const soz = []; const bekle = []; const motor = { getVoices: () => [s('Yelda')], speak: (u) => soz.push(u), cancel() {} }; class Soz { constructor(x) { this.text = x; } } const S = yeniSezon(2, 'ses', 1); for (let i = 0; i < 3; i++) haftaOyna(S); const l = haberler(S);
  const y = yayinKur({ motor, Soz, sonra: (f, ms) => { bekle.push([f, ms]); return bekle.length; } }); y.kur(l); let t = 0; y.kare(t); y.sesDegis(); const tum = [okunur(`${l[0].baslik}.`), ...cumleler(okunur(sayfalar(l)[0].metin))]; assert.equal(soz[0].text, tum[0]); assert.equal(soz[0].voice.name, 'Yelda');
  for (let i = 1; i < tum.length; i++) { soz.at(-1).onstart(); soz.at(-1).onend(); const [f, ms] = bekle.pop(); assert.ok(ms >= 200 && ms <= 500); assert.equal(y.soyle(t).metin, '', 'arada ağız kapalı'); f(); assert.equal(soz.at(-1).text, tum[i]); } assert.ok(!y.kare(t += 250)); soz.at(-1).onend(); assert.ok(y.kare(t += 250)); assert.equal(y.durum().sayfa, 1);
  const n = soz.length; soz.at(-1).onstart(); soz.at(-1).onend(); const b = bekle.pop(); y.sesDegis(); b?.[0](); assert.equal(soz.length, n, 'ses kapanınca sıradaki cümle okunmaz');
});
test('internet sesi başlamazsa cihazdaki sese geçer', () => {
  const soz = []; const motor = { getVoices: () => [s('Microsoft Tolga'), s('Microsoft Emel Online (Natural)', { localService: false })], speak: (u) => soz.push(u), cancel() {} }; class Soz { constructor(x) { this.text = x; } } const S = yeniSezon(2, 'ses', 1); haftaOyna(S); const y = yayinKur({ motor, Soz, sonra: () => 0 }); y.kur(haberler(S)); let t = 0; y.kare(t); y.sesDegis(); assert.match(soz[0].voice.name, /Emel/); for (let i = 0; i < 24; i++) y.kare(t += 250); assert.match(soz.at(-1).voice.name, /Tolga/); assert.equal(soz.at(-1).text, soz[0].text);
});
test('tarayıcı izin vermediği için okuyamazsa ses değiştirilmez, sayfa ekranda kalır', () => {
  const soz = []; const motor = { getVoices: () => [s('Microsoft Tolga'), s('Microsoft Emel Online (Natural)', { localService: false })], speak: (u) => soz.push(u), cancel() {} }; class Soz { constructor(x) { this.text = x; } } const S = yeniSezon(2, 'ses', 1); haftaOyna(S); const y = yayinKur({ motor, Soz, sonra: () => 0 }); y.kur(haberler(S)); let t = 0; y.kare(t); y.sesDegis(); soz[0].onerror({ error: 'not-allowed' }); assert.equal(soz.length, 1); assert.ok(!y.kare(t += 250)); assert.equal(y.durum().sayfa, 0); y.git(1); assert.match(soz.at(-1).voice.name, /Emel/);
});
