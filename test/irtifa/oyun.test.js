import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinir, durum } from '../../src/oyunlar/irtifa/oyun.js';

test('Kalkış ve elle alma', () => {
  assert.equal(sinir(0),100);
  assert.equal(durum(0,110,0).puan,null);
  assert.equal(durum(1,180,0,true).puan,120);
});
test('Hedefle aynı anda biten uçuşta ve geç tıklamada puan yok', () => {
  assert.equal(durum(4,200,200).puan,0);
  assert.equal(durum(5,200,0,true).puan,0);
});
test('Geciken karede önce ulaşılan hedef kazanır', () => {
  assert.equal(durum(20,201,200).puan,200);
  assert.equal(durum(20,sinir(0.99),0).puan,1500);
});

import { ucusHesabi } from '../../src/oyunlar/irtifa/oyun.js';
import { kasaSonucu } from '../../src/masa/kasa-mantik.js';
import { defter, BASLANGIC } from '../../src/platform/coin-mantik.js';

const z = 1800000000000;
const k = { o: 'irtifa', z, b: 100, hedef: 200 };
test('Çarpan giriş dahil ödenir, uçuş önce sonlanırsa ödeme yok', () => {
  assert.equal(ucusHesabi(k, 0.9).odeme,200);
  assert.equal(ucusHesabi(k, 0.1).odeme,0);
  assert.equal(ucusHesabi({...k,al:z+2500},0.9).odeme,120);
  assert.equal(ucusHesabi({...k,al:z+9000},0.1).odeme,0);
  assert.equal(ucusHesabi({...k,b:10,al:z+2500},0.9).odeme,12);
});
test('Coin defteri yalnız geçerli girişleri düşer ve ödeme anında tek kez ekler', () => {
  for (let i=0; i<20; i++) {
    const id = String(i);
    const s = kasaSonucu('a',id,k);
    const hesap = simdi => defter({kasa:{a:{[id]:k}},simdi}).uye('a');
    assert.equal(hesap(z).bakiye,BASLANGIC-100);
    assert.equal(hesap(s.bitis-1).oyunda,100);
    assert.equal(hesap(s.bitis).bakiye,BASLANGIC-100+s.odeme);
    assert.equal(hesap(s.bitis+20000).oyunda,0);
  }
  assert.equal(kasaSonucu('a','1',{...k,b:51}),null);
  assert.equal(kasaSonucu('a','1',{...k,hedef:101}),null);
  const d=defter({kasa:{a:{a:{...k,b:500},b:{...k,b:500},c:k}},simdi:z});
  assert.equal(d.uye('a').bakiye,0);
  assert.equal(d.kasa.a.c,undefined);
});
