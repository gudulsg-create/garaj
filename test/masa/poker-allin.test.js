import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pokerKur, pokerIlerle } from '../../src/masa/poker.js';

// Körler herkesi all-in yapınca el doğrudan "göster" aşamasına geçer. Kartlar açıkken motor elı bitirmeli;
// önceden dağıtımdan sonra durup bir hamle bekliyordu ve hamle olmadığı için masa sonsuza kadar takılı kalıyordu.
test('poker: körler herkesi all-in yapınca el kendiliğinden biter, masa takılmaz', () => {
  const s = pokerKur({ n: 2, ilk: 0, bahis: 100, ek: 5 });
  s.yigin = [s.sb, s.sb]; // ikisinin de fişi körleri koyunca biter: all-in
  const kart = { 'p-0': 0, 'p-1': 14, 'p-2': 28, 'p-3': 42, 'p-4': 5, '0-0': 1, '0-1': 2, '1-0': 3, '1-1': 4 };
  pokerIlerle(s, { deste: () => true, deger: (el, ref) => kart[ref] ?? null });
  assert.notEqual(s.faz, 'goster', `el göster aşamasında takıldı (el ${s.el})`);
  assert.ok(s.bitti || s.el === 2, 'el bitmeli: sonraki ele geçmeli ya da oyun bitmeli');
});
