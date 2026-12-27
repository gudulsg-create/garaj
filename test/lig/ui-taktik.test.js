import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dizilisSec, taktikSekme, tarzSec, savunmaSec, tempoSec, yedekSerit } from '../../src/oyunlar/lig/ui-taktik.js';
import { DIZILIS, TARZ, CIZGI, MARKAJ, SERTLIK, VARSAYILAN } from '../../src/oyunlar/lig/motor.js';
import { OTO_ILK } from '../../src/oyunlar/lig/oto.js';

const S = (ek = {}) => ({ oto: OTO_ILK, elle: '', neden: {}, taktik: { ...VARSAYILAN }, ...ek });
test('diziliş şeridi yedi dizilişi 11 noktalı küçük sahayla gösterir, seçili olan işaretlidir', () => {
  const h = dizilisSec('4-3-3'); for (const d of Object.keys(DIZILIS)) assert.ok(h.includes(`data-dizilis="${d}"`)); assert.equal(h.match(/<circle/g).length, 77); assert.equal(h.match(/aria-pressed="true"/g).length, 1); assert.match(h, /data-dizilis="4-3-3"[^>]*aria-pressed="true"/);
});
test('sekmeler dört kararı ve hangilerinin otoda olduğunu söyler', () => {
  const h = taktikSekme(S({ elle: 't' }), 'savunma'); for (const x of ['kadro', 'tarz', 'tempo', 'savunma']) assert.ok(h.includes(`data-tp="${x}"`)); assert.match(h, /data-tp="savunma"[^>]*aria-selected="true"/); assert.equal(h.match(/class="oto-n"/g).length, 3); assert.doesNotMatch(h.split('data-tp="tarz"')[1].split('</button>')[0], /oto-n/);
});
test('oyun planının bütün seçenekleri düğme olarak durur, seçilinin anlamı yazılır', () => {
  const s = S(); const t = tarzSec(s); for (const k of Object.keys(TARZ)) assert.ok(t.includes(`data-t="tarz" data-v="${k}"`)); assert.ok(t.includes(TARZ.pas.not)); const h = savunmaSec(s); for (const [a, l] of [['cizgi', CIZGI], ['markaj', MARKAJ], ['sertlik', SERTLIK]]) for (const k of Object.keys(l)) assert.ok(h.includes(`data-t="${a}" data-v="${k}"`));
  const m = tempoSec(s); assert.match(m, /id="baski"[^>]*value="50"/); assert.match(m, /id="tempo"[^>]*value="50"/);
});
test('yedek şeridi: oynayamayan kapalı ve nedeni yazılı, seçili işaretli', () => {
  const h = yedekSerit([{ i: 4, no: 9, ad: 'Ali', mevki: 'Forvet', guc: 81, kond: 92, neden: '', kotu: false }, { i: 7, no: 3, ad: 'Can', mevki: 'Defans', guc: 70, kond: 60, neden: 'Sakat, 2 maç', kotu: true }], 4);
  assert.match(h, /data-oyuncu="4"[^>]*aria-pressed="true"/); assert.match(h, /data-oyuncu="7"[^>]*disabled/); assert.match(h, /Sakat, 2 maç/); assert.match(yedekSerit([], null), /yedek oyuncun yok/i);
});
