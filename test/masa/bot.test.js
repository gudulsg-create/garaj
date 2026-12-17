import test from 'node:test';
import assert from 'node:assert/strict';
import { botAgaci, botIsi, botDurumu, agacYaz, agacOku, botSayilari, botOdemesi, botMu } from '../../src/masa/bot-masa.js';
import { KMASA, TOPLU } from '../../src/masa/kmasa-mantik.js';

/** Oyuncunun yerine de bir bot koyup masayı baştan sona oynatır. */
export function oynat(oyun, ek, bot, no, bahis = 50) {
  const id = `${oyun}${ek}${bot}${no}`; let t = 1797000000000 + no * 7919; const a = botAgaci(id, { oyun, bahis, ek, bot }, { id: 'bot9x', ad: 'x' }, t); const m = a.masa[id];
  const yok = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((n) => !JSON.stringify(m).includes(`"bot${n}"`)) ?? 0; a.ben.id = `bot${yok}`; if (m.oyuncu) m.oyuncu[0].u = `bot${yok}`; m.kurucu = `bot${yok}`;
  const yaz = (y, v) => agacYaz(a, y, v, t); let n = 0;
  for (; n < 6000; n++) { const is = botIsi(a, id, yaz, () => t); if (!is) break; t += Math.max(1, is.ms); is.yap?.(); if (TOPLU[oyun] && t > m.basla?.z + TOPLU[oyun] * 1000) break; }
  return { a, id, n, t, o: botDurumu(a, id) };
}
for (const oyun of [...Object.keys(KMASA), 'tavla', 'dama']) test(`botlar ${oyun} oyununu kural dışına çıkmadan bitirir`, () => {
  for (const [k, bot] of botSayilari(oyun).entries()) for (let no = 0; no < (['yuzbir', 'kapak'].includes(oyun) ? 3 : 1); no++) {
    const ek = KMASA[oyun]?.ek[(k + no) % KMASA[oyun].ek.length][0] ?? 1; const { o, n } = oynat(oyun, ek, bot, no); const ad = `${oyun} ek ${ek} bot ${bot} no ${no}`;
    assert.ok(o.s.bitti, `${ad} bitmedi (${n} adım)`); assert.deepEqual(o.uyari ?? [], [], ad); assert.notEqual(o.s.bitti.neden, 'gecersiz', ad);
    if (KMASA[oyun]) assert.equal(o.s.bitti.pay.reduce((x, y) => x + y, 0), (bot + 1) * 50, ad);
  }
});
test('satranç botu kurallı oynar ve bir hamlelik matı görür', async () => {
  const { satrancKur, satrancUygula } = await import('../../src/masa/satranc.js'); const { botHamle } = await import('../../src/masa/bot-zeka.js');
  let s = satrancKur(); for (let i = 0; i < 8 && !s.bitti; i++) s = satrancUygula(s, botHamle('satranc', s)); assert.equal(s.son.length, 2);
  s = satrancUygula(satrancKur('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -'), botHamle('satranc', satrancKur('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -'))); assert.equal(s.bitti?.neden, 'mat');
});
test('botlu masa: oyuncu kalkınca kalan oyun hızla biter, ödeme doğru, aynı numaraya iki hamle yazılmaz', () => {
  let t = 1797000000000; const a = botAgaci('x', { oyun: 'antep', bahis: 50, ek: 8, bot: 3 }, { id: 'ali', ad: 'Ali' }, t); const yaz = (y, v) => agacYaz(a, y, v, t); yaz('hamle/x/0', { h: 'q', u: 'ali', z: t }); assert.throws(() => yaz('hamle/x/0', 1));
  for (let i = 0; i < 2000; i++) { const is = botIsi(a, 'x', yaz, () => t); if (!is) break; assert.ok(is.ms <= 10); t += 10; is.yap(); } const s = botDurumu(a, 'x').s; assert.ok(s.bitti); assert.equal(botOdemesi(a, 'x'), null);
  yaz('masa/x/sonuc', { pay: { ali: 0, bot1: 200 } }); assert.equal(botOdemesi(a, 'x'), 0); assert.ok(botMu('bot3') && !botMu('botan')); assert.equal(agacOku(a, 'masa/x/sonuc/pay/bot1'), 200);
});
