import test from 'node:test';
import assert from 'node:assert/strict';
import { kosuKur } from '../../src/oyunlar/kosu/giris.js';

const dugum = () => ({ siniflar: new Set(), classList: { a: new Set(), add(x) { this.a.add(x); }, remove(x) { this.a.delete(x); }, toggle(x, v) { if (v) this.a.add(x); else this.a.delete(x); }, contains(x) { return this.a.has(x); } }, cocuk: [], insertBefore(y, o) { this.cocuk.splice(this.cocuk.indexOf(o), 0, y); y.remove = () => { this.cocuk = this.cocuk.filter((k) => k !== y); }; }, setAttribute() {} });
const alanKur = () => { const a = dugum(); const c = dugum(); a.cocuk.push(c); return [a, c]; };
const sahte = (ad, gunluk) => ({ ciz: (...x) => gunluk.push([ad, 'ciz', ...x]), kapat: () => gunluk.push([ad, 'kapat']) });
const bek = (ms) => new Promise((r) => { setTimeout(r, ms); });
globalThis.document ??= { createElement: dugum };

test('gerçekçi sokak hazır olunca onu çizer, eskisini hiç kurmaz', async () => {
  const g = []; const [a, c] = alanKur(); let eski = 0; const k = kosuKur(a, c, {}, { yeni: async () => sahte('yeni', g), eski: () => { eski++; return sahte('eski', g); } });
  assert.equal(k.hazirMi(), false); assert.equal(a.classList.contains('ks-yuk'), true); k.ciz(1, true); assert.equal(g.length, 0); await k.hazir; assert.equal(k.hazirMi(), true); assert.equal(a.classList.contains('ks-yuk'), false); k.ciz(1, false, 'ek'); assert.deepEqual(g, [['yeni', 'ciz', 1, false, 'ek']]); assert.equal(eski, 0); assert.equal(a.cocuk.length, 2); k.kapat(); assert.deepEqual(g.at(-1), ['yeni', 'kapat']); assert.equal(a.cocuk.length, 1);
});
test('dosyalar inmezse, hata olursa ya da çok uzarsa eski sahneyle açılır', async () => {
  for (const yeni of [async () => null, async () => { throw new Error('yok'); }, () => bek(80).then(() => sahte('geç', [])), () => { throw new Error('gl'); }]) {
    const g = []; const [a, c] = alanKur(); const k = kosuKur(a, c, { yuz: 7 }, { yeni, eski: (t, y) => { assert.equal(t, c); assert.equal(y, 7); return sahte('eski', g); }, sure: 20 }); await k.hazir; k.ciz(1, true); assert.equal(g[0][0], 'eski'); assert.equal(a.cocuk.length, 1); await bek(90); k.ciz(2, true); assert.equal(g[1][0], 'eski'); k.kapat();
  }
});
test('hiç 3B yoksa duz doğru olur; kapatılan oyun geç gelen sahneyi de kapatır', async () => {
  const [a, c] = alanKur(); const k = kosuKur(a, c, {}, { yeni: async () => null, eski: () => null }); await k.hazir; assert.equal(k.duz(), true); assert.equal(k.ciz(1, true), undefined);
  const g = []; const [a2, c2] = alanKur(); const k2 = kosuKur(a2, c2, {}, { yeni: () => bek(20).then(() => sahte('yeni', g)), eski: () => assert.fail('kurulmamalı') }); k2.kapat(); await bek(40); assert.deepEqual(g, [['yeni', 'kapat']]);
});
