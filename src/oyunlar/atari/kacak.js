// Garaj — Kaçak Lastik: garajdan kaçan lastik üç şeritli sanayi sokağında yuvarlanır. Uzunluklar metre, süreler saniye. Lastik hep z = 0'da, engeller d metre ileride.
export const SERIT = 2.15; // şeritler arası
export const GORUS = 92; // bu kadar ilerisi hazırlanır
const G = 25; const ZIPLA = 9; const YAT = 0.62; const BAS_HIZ = 12; const SON_HIZ = 27;
/** Engel türleri. b: önü-arkası uzunluğu, gec: nasıl geçilir (zipla | yat | kac). */
export const ENGEL = { koni: { b: 0.7, gec: 'zipla', boy: 0.62 }, varil: { b: 0.9, gec: 'zipla', boy: 0.78 }, bariyer: { b: 0.4, gec: 'yat' }, kamyonet: { b: 4.6, gec: 'kac' }, minibus: { b: 5, gec: 'kac' }, lastikler: { b: 1.5, gec: 'kac' } };
const KAC = ['kamyonet', 'minibus', 'lastikler']; const GECER = ['koni', 'varil', 'bariyer'];
export const GUC = { miknatis: 7, kalkan: 0 };

/** Yarışta: çarpan DUSME saniye yerde kalır; her DEPO somun TURBO saniye hızlandırır. */
export const DUSME = 1.05;
export const DEPO = 10;
export const TURBO = 2.6;
/** hedef: yarışın uzunluğu (metre); 0 ise tek kişilik, çarpınca biter. */
export function kacakKur(rast = Math.random, hedef = 0) {
  return { hedef, dustu: 0, kalk: 1, depo: 0, turbo: 0, vardi: false, rast, yol: 0, sure: 0, hiz: BAS_HIZ, serit: 1, x: 0, y: 0, vy: 0, yat: 0, somun: 0, miknatis: 0, kalkan: false, dokunmaz: 0, bitti: false, carpan: null, engel: [], esya: [], pat: [], sonId: 0, sira: 34, acik: 1, gucSira: 150 };
}
export const puani = (s) => Math.floor(s.yol) + s.somun * 5;
const seritX = (i) => (i - 1) * SERIT;

/** Bir sıra engel kurar. s.acik: bu sırada engelsiz ya da atlanabilir olan, önceki sıradan ulaşılabilen şerit. */
function siraKur(s) {
  const r = s.rast; const sec = (l) => l[Math.floor(r() * l.length)]; const zor = Math.min(1, s.sira / 1400); const eski = s.acik;
  const yeni = Math.max(0, Math.min(2, eski + Math.floor(r() * 3) - 1)); s.acik = yeni; const d = s.sira;
  const acikEngel = r() < 0.2 + zor * 0.4 ? sec(GECER) : null; let uzun = 0;
  for (let i = 0; i < 3; i++) {
    const t = i === yeni ? acikEngel : r() < 0.42 + zor * 0.33 ? (r() < 0.62 ? sec(KAC) : sec(GECER)) : null; if (!t) continue;
    s.engel.push({ id: ++s.sonId, t, serit: i, d, renk: Math.floor(r() * 4) }); uzun = Math.max(uzun, ENGEL[t].b);
  }
  if (d > s.gucSira) { s.esya.push({ id: ++s.sonId, t: r() < 0.55 ? 'miknatis' : 'kalkan', serit: yeni, d: d - 7, y: 0.9 }); s.gucSira = d + 190 + r() * 120; } else if (r() < 0.8) {
    const zip = acikEngel && ENGEL[acikEngel].gec === 'zipla'; for (let i = -3; i <= 3; i++) { const o = i * 1.35; s.esya.push({ id: ++s.sonId, t: 'somun', serit: yeni, d: d + ENGEL.koni.b / 2 + o, y: zip ? 0.75 + Math.max(0, 1.35 - (o * o) / 9) : 0.6 }); }
  }
  // Sonraki sıraya şerit değiştirip zıplayacak zaman kalır; hız arttıkça ara da açılır
  const h = hizi(d); s.sira = d + uzun + h * (1.22 - zor * 0.3) + r() * 7;
}
const hizi = (yol) => BAS_HIZ + (SON_HIZ - BAS_HIZ) * (1 - Math.exp(-yol / 900));

/** hareket: sol | sag | zipla | yat. Olduysa true. */
export function kacakHareket(s, h) {
  if (s.bitti || s.dustu > 0) return false;
  if (h === 'sol' || h === 'sag') { const n = s.serit + (h === 'sag' ? 1 : -1); if (n < 0 || n > 2) return false; s.serit = n; return true; }
  if (h === 'zipla') { if (s.y > 0.05) { s.tampon = 0.14; return false; } s.vy = ZIPLA; s.y = 0.051; s.yat = 0; return true; }
  if (h === 'yat') { if (s.y > 0.05) s.vy = -16; s.yat = YAT; return true; } return false;
}
const degdi = (s, e, onceki) => {
  const T = ENGEL[e.t]; if (Math.abs(s.x - seritX(e.serit)) > (T.gec === 'kac' ? 1.32 : 1.2)) return false; if (e.d - 0.42 > s.yol || e.d + T.b + 0.3 < onceki) return false;
  return T.gec === 'zipla' ? s.y < T.boy - 0.14 : T.gec === 'yat' ? s.yat <= 0 || s.y > 0.35 : true;
};
export function kacakAdim(s, dt) {
  for (const p of s.pat) p.t += dt; s.pat = s.pat.filter((p) => p.t < 0.45); if (s.bitti) { s.sonra = (s.sonra ?? 0) + dt; return; }
  while (s.sira < s.yol + GORUS && !(s.hedef && s.sira > s.hedef - 14)) siraKur(s); const onceki = s.yol; s.sure += dt;
  if (s.dustu > 0) { s.dustu -= dt; s.hiz = 0; if (s.dustu > 0) return; s.dustu = 0; s.kalk = 0.4; s.dokunmaz = 1.7; s.y = 0; s.vy = 0; s.yat = 0; s.x = seritX(s.serit); }
  s.kalk = Math.min(1, s.kalk + dt * 0.7); s.turbo = Math.max(0, s.turbo - dt); s.hiz = s.vardi ? Math.max(3, s.hiz - 9 * dt) : hizi(s.yol) * s.kalk * (s.turbo > 0 ? 1.28 : 1); s.yol += s.hiz * dt;
  const hx = seritX(s.serit); const adim = (11 + s.hiz * 0.32) * dt; s.x += Math.max(-adim, Math.min(adim, hx - s.x));
  if (s.y > 0) { s.vy -= G * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.pat.push({ t: 0, tur: 'toz', x: s.x, y: 0, d: s.yol }); if (s.tampon > 0) kacakHareket(s, 'zipla'); } }
  s.tampon = Math.max(0, (s.tampon ?? 0) - dt); if (s.y <= 0.05) s.yat = Math.max(0, s.yat - dt); s.miknatis = Math.max(0, s.miknatis - dt); s.dokunmaz = Math.max(0, s.dokunmaz - dt);
  for (const e of s.esya) {
    e.x ??= seritX(e.serit); const u = e.d - s.yol; if (s.miknatis > 0 && e.t === 'somun' && u < 9 && u > -1) { const k = Math.min(1, dt * 11); e.x += (s.x - e.x) * k; e.y += (s.y + 0.6 - e.y) * k; e.d += (s.yol - e.d) * k * 0.4; }
    if (Math.abs(e.d - s.yol) > 0.75 || Math.abs(e.x - s.x) > 0.95 || Math.abs(e.y - (s.y + (s.yat > 0 ? 0.35 : 0.62))) > 0.95) continue;
    e.al = true; s.pat.push({ t: 0, tur: e.t, x: e.x, y: e.y, d: e.d }); if (e.t === 'somun') { s.somun++; if (s.hedef && !s.turbo && ++s.depo >= DEPO) { s.depo = 0; s.turbo = TURBO; } } else if (e.t === 'miknatis') s.miknatis = GUC.miknatis; else s.kalkan = true;
  }
  s.esya = s.esya.filter((e) => !e.al && e.d > s.yol - 6);
  if (s.hedef && !s.vardi && s.yol >= s.hedef) s.vardi = true;
  if (!s.dokunmaz && !s.vardi) for (const e of s.engel) if (degdi(s, e, onceki)) {
    s.pat.push({ t: 0, tur: 'carp', x: s.x, y: s.y + 0.5, d: s.yol }); if (s.kalkan) { s.kalkan = false; s.dokunmaz = 1.3; break; } if (s.hedef) { s.dustu = DUSME; s.turbo = 0; s.carpma = (s.carpma ?? 0) + 1; break; } s.bitti = true; s.carpan = e.t; break;
  }
  s.engel = s.engel.filter((e) => e.d + ENGEL[e.t].b > s.yol - 9);
}
