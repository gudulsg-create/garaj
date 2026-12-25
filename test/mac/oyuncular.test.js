import { test } from 'node:test';
import assert from 'node:assert/strict';
import { macKadroOku } from '../../araclar/oyuncular.mjs';
import { haftaIstatistigi, kartPuani, kartTuru } from '../../src/platform/oyuncu-kart.js';

const N = 'ctl00_MPane_m_29_194_ctnr_m_29_194_grdTakim'; const L = (id, ad) => `href="Default.aspx?pageId=30&amp;kisiId=${id}">${ad}</a>`;
const kadro = (t, tur, i, no, id, ad) => `<span id="${N}${t}_rpt${tur}_ctl0${i}_formaNo">${no}.</span> <a id="${N}${t}_rpt${tur}_ctl0${i}_lnkOyuncu" ${L(id, ad)}`;
const degis = (t, tur, etiket, z, i, id, ad, dk) => `<a id="${N}${t}_rpt${tur}_ctl0${i}_${etiket}" ${L(id, ad)}&nbsp;<span id="${N}${t}_rpt${tur}_ctl0${i}_${z}">${dk}.dk</span>`;
const kart = (t, i, id, ad, dk, img, alt) => `<img id="${N}${t}_rptKartlar_ctl0${i}_k" src="x/${img}.gif" alt="${alt}" />&nbsp;<a id="${N}${t}_rptKartlar_ctl0${i}_lblKart" ${L(id, ad)} <span id="${N}${t}_rptKartlar_ctl0${i}_d">${dk}.dk</span>`;
const gol = (t, i, id, yazi) => `<a id="${N}${t}_rptGoller_ctl0${i}_lblGol" ${L(id, yazi)}`;
const SAYFA = [kadro(1, 'Kadrolar', 1, 1, 11, 'ALEXANDER NÜBEL'), kadro(1, 'Kadrolar', 2, 18, 12, 'VACLAV CERNY'), kadro(1, 'Kadrolar', 3, 53, 13, 'EMİRHAN TOPÇU'), kadro(1, 'Yedekler', 1, 9, 14, 'HYEONGYU OH'), kadro(1, 'Yedekler', 2, 50, 15, 'ÜMİT AKDAĞ'),
  gol(1, 1, 12, 'VACLAV CERNY,44.dk (F)'), gol(1, 2, 12, 'VACLAV CERNY,50.dk (P)'), gol(1, 3, 21, 'SAVUNMACI,60.dk (K)'), degis(1, 'Cikanlar', 'lblCikan', 'oc', 1, 12, 'VACLAV CERNY', '75'), degis(1, 'Girenler', 'lblGiren', 'og', 1, 14, 'HYEONGYU OH', '75'),
  kart(1, 1, 14, 'HYEONGYU OH', '80', 'icon.sarikart', 'Sarı Kart'), kart(1, 2, 13, 'EMİRHAN TOPÇU', '45+1', 'icon.kirmizikart', 'Kırmızı Kart'), kadro(2, 'Kadrolar', 1, 5, 21, 'SAVUNMACI')].join('\n');

test('TFF maç sayfası: süre, gol, kart ve değişiklikler okunur', () => {
  const k = macKadroOku(SAYFA); const b = (id) => k.ev.find((x) => x.ad === id);
  assert.deepEqual(b('VACLAV CERNY'), { no: 18, ad: 'VACLAV CERNY', ilk: true, gol: 2, kk: 0, kir: 0, dk: 75, sari: 0 }); assert.deepEqual([b('HYEONGYU OH').dk, b('HYEONGYU OH').sari, b('HYEONGYU OH').ilk], [15, 1, false]);
  assert.deepEqual([b('EMİRHAN TOPÇU').dk, b('EMİRHAN TOPÇU').kir], [45, 1]); assert.equal(b('ÜMİT AKDAĞ'), undefined, 'oyuna girmeyen yazılmaz'); assert.deepEqual([k.dep[0].kk, k.dep[0].gol], [1, 0]); assert.deepEqual(macKadroOku('<html></html>'), { ev: [], dep: [] });
});
test('istatistik kadrodaki oyuncuyla eşleşir', () => {
  const h = { bjk: { rakip: 'X', evMi: true, at: 3, ye: 0, l: macKadroOku(SAYFA).ev } }; const s = (no, ad, t = 'bjk') => haftaIstatistigi({ t, no, ad }, h);
  assert.equal(s(18, 'Václav Černý').gol, 2); assert.equal(s(9, 'Oh Hyeon-gyu').dk, 15); assert.equal(s(99, 'Emirhan Topçu').kir, 1, 'numara değişse de adından bulunur'); assert.equal(s(50, 'Ümit Akdağ'), null); assert.equal(s(18, 'Başka Biri'), null, 'numara tutsa da ad tutmalı'); assert.equal(s(1, 'Ederson', 'fb'), undefined);
});
test('kart puanı: gol ve gol yememe yükseltir, kart düşürür, sınırlar korunur', () => {
  const s = (e) => ({ dk: 90, gol: 0, kk: 0, sari: 0, kir: 0, at: 1, ye: 0, ...e }); assert.equal(kartPuani(s(), 'K'), 85); assert.ok(kartPuani(s({ gol: 1 }), 'F') > kartPuani(s(), 'F')); assert.ok(kartPuani(s({ ye: 3 }), 'D') < kartPuani(s(), 'D')); assert.ok(kartPuani(s({ kir: 1 }), 'O') < kartPuani(s({ sari: 1 }), 'O'));
  assert.equal(kartPuani(s({ gol: 9 }), 'F'), 99); assert.equal(kartPuani(null, 'F'), null); assert.equal(kartTuru(null), 'yok'); assert.equal(kartTuru(85), 'yildiz');
});
