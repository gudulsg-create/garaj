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

import { turId, yolcular } from '../../src/oyunlar/irtifa/oyun.js';
test('Ortak uçuş aynı anda başlar, erken alan diğerinin uçuşunu durdurmaz', () => {
  const tur = 1800000000000, id = turId(tur);
  const a = {o:'ucus',tur,z:tur+1,b:10,hedef:150};
  const b = {...a,z:tur+9000,b:50,hedef:0,al:tur+18000};
  const kasa = { a:{[id]:a}, b:{[id]:b} };
  let stamp=tur+10000;
  while(stamp<tur+14000 && kasaSonucu('a',id,a,{[id]:stamp}).son<300)stamp++;
  const hesap=ms=>defter({kasa,ucuslar:{[id]:stamp},simdi:tur+ms});
  const liste=yolcular(hesap(17000),{a:{ad:'Ali'},b:{ad:'Can'}},id);
  assert.deepEqual(liste.map(x=>[x.ad,x.bahis,x.bitti]),[['Ali',10,true],['Can',50,false]]);
  assert.equal(liste[0].basla,liste[1].basla);
  assert.equal(liste[0].inis,liste[1].inis);
  assert.equal(liste[0].son,liste[1].son);
  assert.equal(liste[0].kat,150);
  assert.equal(hesap(17000).uye('a').bakiye,BASLANGIC+5);
  assert.equal(hesap(17000).uye('b').bakiye,BASLANGIC-50);
  assert.equal(hesap(19000).uye('b').bakiye,BASLANGIC-50+106);
  assert.equal(defter({kasa,simdi:tur+15000}).uye('a').bakiye,BASLANGIC);
  assert.equal(kasaSonucu('a',id,{...a,z:tur+10000}),null);
});
