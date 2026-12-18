import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, BASLANGIC, ayrilan } from '../../src/platform/coin-mantik.js';
import { kasaSonucu } from '../../src/masa/kasa-mantik.js';

test('Geçmiş kazanç korunur, yeni hafta ödül ya da rozet doğurmaz', () => {
  const T = Date.parse('2026-12-17T12:00:00Z');
  const masalar = { m: { oyun:'dama',kurucu:'a',bahis:100,sure:600,katilim:{uye:'b',zaman:T},sonuc:{kazanan:'a',zaman:T+10000} } };
  const d = defter({masalar,simdi:T+40*86400000});
  assert.equal(d.uye('a').bakiye,BASLANGIC+100);
  assert.equal(d.uye('b').bakiye,BASLANGIC-100);
  assert.equal(d.kupa,undefined);
  assert.equal(d.kumarbaz,undefined);
});
test('Kapanmış masalar bakiye ayırmaz, açık Pişti masası ayırır', () => {
  const m = oyun => ({oyun,bahis:50,oyuncu:{0:{u:'a',z:2}}});
  assert.equal(ayrilan({},'a',{p:m('poker'),z:m('zar'),i:m('pisti')}),50);
});
test('Bitmeyen blackjack elinin giriş tutarı iade edilir', () => {
  const k = {o:'bj',b:100,z:1797500000000};
  let id = 0;
  while (kasaSonucu('a',String(id),k).bitis !== null) id++;
  const d = defter({kasa:{a:{[id]:k}},simdi:1800000000000});
  assert.equal(d.uye('a').bakiye,BASLANGIC);
  assert.equal(d.uye('a').oyunda,0);
  assert.equal(d.kasa.a[id].odeme,100);
});
