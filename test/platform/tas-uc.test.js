import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TAS_TURU, cevirme, odaYeri, kis, tasKlavye } from '../../src/parti/tas-uc.js';
import { HARFLER } from '../../src/masa/kelime-ortak.js';
import { HARFLER as PP_HARF, SORULAR } from '../../src/oyunlar/pasaparolla/sorular.js';
import { sade } from '../../src/oyunlar/pasaparolla/oyun.js';

test('taş yarı yolda yeni yüzünü gösterir, sonunda düz durur', () => {
  assert.deepEqual(cevirme(-1), { aci: 0, yeni: false }); assert.equal(cevirme(0.4).yeni, false); assert.equal(cevirme(0.6).yeni, true);
  assert.ok(Math.abs(cevirme(1).aci) < 1e-9 && cevirme(5).yeni);
});
test('ekranlarda kullanılan bütün taş türleri tanımlı', () => {
  for (const y of ['src/platform/kelime-ekran.js', 'src/oyunlar/pasaparolla/ui.js', 'src/parti/tas-uc.js']) for (const [, t] of readFileSync(y, 'utf8').matchAll(/data-t3="([a-z]+)"/g)) assert.ok(TAS_TURU[t], `${y}: ${t}`);
});
test('klavyede Türkçe harflerin hepsi birer kez var ve Pasaparolla cevapları onunla yazılabiliyor', () => {
  const k = [...tasKlavye().matchAll(/data-harf="(.)"/g)].map((x) => x[1]); assert.equal(new Set(k).size, k.length); assert.deepEqual([...k].sort(), [...HARFLER].sort());
  for (const h of PP_HARF) for (const x of SORULAR[h]) for (const c of x.c) for (const b of sade(c)) assert.ok(k.includes(b), `${c}: ${b}`);
});
test('Pasaparolla klavyesi tam Türkçe Q klavyedir', () => {
  const satir = tasKlavye(undefined, { tam: true }).split('</div>').map((x) => [...x.matchAll(/data-harf="(.)"/g)].map((y) => y[1]).join('')).filter(Boolean); assert.deepEqual(satir, ['qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç']);
  const alt = tasKlavye(undefined, { tam: true }).split('</div>')[2]; assert.ok(alt.indexOf('>Gir<') >= 0 && alt.indexOf('>Gir<') < alt.indexOf('>Sil<'), 'Gir solda, Sil sağda');
  assert.match(readFileSync('src/oyunlar/pasaparolla/ui.js', 'utf8'), /tasKlavye\(undefined, \{ tam: true \}\)/);
});
test('arka plan dikey ve yatay ekranı doldurur, rengi kısılır', () => {
  for (const [w, h] of [[375, 812], [360, 640], [740, 360]]) { const o = odaYeri(w, h); assert.ok(o.s * 9 >= w * 1.5 && o.s * 12.6 >= h * 1.5); }
  assert.equal(kis(0xffffff, 0.5), 0x808080);
});
