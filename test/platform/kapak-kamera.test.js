import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kapakKamera, CERCEVE } from '../../src/platform/kapak-kamera.js';
import { kenarlar, kapakModeli, sahneEsyasi } from '../../src/platform/kapak-uc.js';
import { EN, BOY } from '../../src/masa/kapak.js';

const EKRAN = [[375, 812, 78, 84], [320, 568, 70, 60], [430, 932, 110, 90], [768, 1024, 80, 80], [1280, 720, 80, 70], [812, 375, 8, 8], [343, 540, 0, 0]];
test('kapak kamerası: sahanın dört kenarı, çerçevesi ve kaleler her ekranda tam görünür', () => {
  for (const [en, boy, ust, alt] of EKRAN) {
    const k = kapakKamera({ en, boy, ust, alt }); let sol = 1e9; let sag = -1e9; let y0 = 1e9; let y1 = -1e9;
    for (const p of CERCEVE) { const [x, y] = k.ekran(p); sol = Math.min(sol, x); sag = Math.max(sag, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    assert.ok(sol >= 0 && sag <= en, `${en}×${boy}: yanlar ${sol} – ${sag}`); assert.ok(y0 >= ust - 0.01 && y1 <= boy - alt + 0.01, `${en}×${boy}: üst alt ${y0} – ${y1}`);
    const dolu = Math.max((sag - sol) / en, (y1 - y0) / (boy - ust - alt)); assert.ok(dolu > 0.95, `${en}×${boy}: ekranın ${dolu} kadarı dolu`); // boşa küçülmez
  }
});
test('kapak kamerası: dokunulan yer sahadaki yere denk gelir', () => {
  for (const [en, boy, ust, alt] of EKRAN) { const k = kapakKamera({ en, boy, ust, alt }); for (const [x, y] of [[0, 0], [EN, BOY], [150, 220], [40, 400], [150, BOY + 60]]) { const [a, b] = k.ekran([x, -y, 0]); const [p, q] = k.saha(a, b); assert.ok(Math.hypot(p - x, q - y) < 0.2, `${x},${y} → ${p},${q}`); } }
});
test('kapak modelleri sağlam; çerçeve oyun alanına taşmaz', () => {
  for (const [ad, v] of Object.entries({ kenar: kenarlar(), kapak: kapakModeli(), ...sahneEsyasi() })) { assert.ok(v.length > 300 && v.length % 30 === 0, ad); assert.ok(v.every(Number.isFinite), ad); }
  const v = kenarlar(); const [x0, x1, y0, y1] = [6, EN - 6, 6, BOY - 6]; for (let i = 0; i < v.length; i += 10) assert.ok(!(v[i] > x0 && v[i] < x1 && -v[i + 1] > y0 && -v[i + 1] < y1), `saha içinde parça: ${v[i]}, ${-v[i + 1]}`);
});
