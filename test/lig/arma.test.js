import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ARMA, armaSvg, gercekArma, armaResmi, armaYedek } from '../../src/oyunlar/lig/arma.js';
import { armaAdresi } from '../../src/platform/arma.js';
import { KULUPLER, SERBEST } from '../../src/oyunlar/lig/kadro.js';

test('her kulübün kendi çizimimiz olan bir arması var', () => {
  KULUPLER.forEach((k, i) => { if (i === SERBEST) return; assert.match(ARMA[k.id], /^data:image\/svg\+xml,/); const s = armaSvg(k); assert.ok(s.includes(k.kisa) && s.includes(k.renk[0]), k.id); });
});
test('lig kaynağında gömülü kulüp logosu yok', () => {
  const d = new URL('../../src/oyunlar/lig/', import.meta.url);
  for (const f of readdirSync(d).filter((x) => x.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(f, d), 'utf8'), /data:image\/(webp|png|jpeg);base64/, f);
});
test('Süper Lig kulüpleri gerçek logosunu TFF sitesinden alır, ötekiler bizim çizimde kalır', () => {
  const l = KULUPLER.slice(0, 18).map((k) => gercekArma(k)); assert.equal(new Set(l).size, 18); for (const u of l) assert.match(u, /^https:\/\/fys\.tff\.org\/TFFUploadFolder\/KulupLogolari\/\d{6}_120x120\.png$/);
  assert.equal(gercekArma(KULUPLER.find((k) => k.id === 'bjk')), armaAdresi({ id: 3590 })); assert.equal(gercekArma(KULUPLER.find((k) => k.id === 'amed')), armaAdresi({ id: 3678 }));
  KULUPLER.slice(18).forEach((k) => assert.equal(gercekArma(k), null, k.id));
});
test('logo açılmazsa bizim çizim gelir ve o kulüp için bir daha denenmez', () => {
  const bjk = KULUPLER.find((k) => k.id === 'bjk'); assert.ok(armaResmi(bjk).includes(gercekArma(bjk))); const r = { src: gercekArma(bjk), dataset: { arma: 'bjk' } };
  armaYedek({ target: r }); assert.equal(r.src, ARMA.bjk); assert.ok(armaResmi(bjk).includes(ARMA.bjk) && !armaResmi(bjk).includes('tff.org')); armaYedek({ target: r }); armaYedek({ target: { dataset: {} } }); assert.equal(r.src, ARMA.bjk);
});
