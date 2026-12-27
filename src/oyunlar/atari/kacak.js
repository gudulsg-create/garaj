// Kaçak Puf. Uzunluklar metre, süreler saniye.
export const SERIT = 2.15; // şeritler arası
export const GORUS = 92; // bu kadar ilerisi hazırlanır
const G = 25; const ZIPLA = 9; const YAT = 0.62; const BAS_HIZ = 12; const SON_HIZ = 27;
/** Engel türleri. b: önü-arkası uzunluğu, gec: nasıl geçilir (zipla | yat | kac), tepe: üstüne çıkılınca basılan yükseklik. Adlar kayıtlarda geçtiği için eskisi gibi kalır: koni bakır kazan, varil sandık, bariyer kilim askısı, kamyonet çarşı tezgâhı, minibus örtülü araba, lastikler kasa yığını. */
export const ENGEL = { koni: { b: 0.7, gec: 'zipla', boy: 0.62 }, varil: { b: 0.9, gec: 'zipla', boy: 0.78 }, bariyer: { b: 0.4, gec: 'yat' }, kamyonet: { b: 4.6, gec: 'kac', tepe: 2.3 }, minibus: { b: 5, gec: 'kac', tepe: 1.5 }, lastikler: { b: 1.5, gec: 'kac', tepe: 1.95 } };
/** Örtülü arabanın sırtı: önden arkaya 0–1. Bagaj ve kaput alçak, tavan yüksektir. */
const SIRT = [[0, 0.9], [0.05, 1], [0.22, 1.44], [0.29, 1.5], [0.56, 1.5], [0.65, 1.24], [0.74, 1.02], [0.95, 0.88], [1, 0.8]];
/** Engelin üstünde, önünden u metre içerideki basma yüksekliği. */
export function ustu(t, u) { const e = ENGEL[t]; if (!e.tepe) return 0; if (t !== 'minibus') return e.tepe; const k = Math.max(0, Math.min(1, u / e.b)); const i = Math.max(1, SIRT.findIndex((n) => n[0] >= k)); const [a, b] = [SIRT[i - 1], SIRT[i]]; return a[1] + (b[1] - a[1]) * ((k - a[0]) / (b[0] - a[0])); }
const KAC = ['kamyonet', 'minibus', 'lastikler']; const GECER = ['koni', 'varil', 'bariyer'];
export const GUC = { miknatis: 7, kalkan: 0 };

/** Yarışta: çarpan DUSME saniye yerde kalır; her DEPO kapak TURBO saniye hızlandırır. */
export const DUSME = 1.05;
export const DEPO = 10;
export const TURBO = 2.6;
/** Tek kişilikte puf kovalanır: ARA metre önde başlar, YAKALA metreye inince yakalanır ve yeniden kaçar. */
export const ARA = 24;
const YAKALA = 1.7; const KACIS = 34; const YAKA_PUAN = 100;
/** Yandan sürtünen SENDELE saniye sendeler; SABIR saniye içinde ikincisi düşürür. */
export const SENDELE = 0.7;
const SABIR = 5;
/** hedef: yarışın uzunluğu (metre); 0 ise tek kişilik, çarpınca biter. */
export function kacakKur(rast = Math.random, hedef = 0) {
  return { hedef, dustu: 0, kalk: 1, depo: 0, turbo: 0, vardi: false, rast, yol: 0, sure: 0, hiz: BAS_HIZ, serit: 1, x: 0, y: 0, vy: 0, yat: 0, somun: 0, miknatis: 0, kalkan: false, dokunmaz: 0, bitti: false, carpan: null, engel: [], esya: [], pat: [], sonId: 0, sira: 34, acik: 1, gucSira: 150,
    vx: 0, donme: 0, donmeHizi: 0, ez: 0, ve: 0, ucan: [], bonus: 0, seri: 0, yer: 0, ustunde: 0, sendele: 0, sendeleme: 0, sonSendele: -99, ara: hedef ? null : ARA, yakalanan: 0, iz: [{ d: 0, uzun: 0, serit: 1, engel: null }] };
}
export const puani = (s) => Math.floor(s.yol) + s.somun * 5 + (s.bonus ?? 0);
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
  s.iz.push({ d, uzun, serit: yeni, engel: acikEngel });
  // Sonraki sıraya şerit değiştirip zıplayacak zaman kalır; hız arttıkça ara da açılır
  const h = hizi(d); s.sira = d + uzun + h * (1.22 - zor * 0.3) + r() * 7;
}
const hizi = (yol) => BAS_HIZ + (SON_HIZ - BAS_HIZ) * (1 - Math.exp(-yol / 900));

/** hareket: sol | sag | zipla | yat. Olduysa true. */
export function kacakHareket(s, h) {
  if (s.bitti || s.dustu > 0) return false;
  if (h === 'sol' || h === 'sag') { const n = s.serit + (h === 'sag' ? 1 : -1); if (n < 0 || n > 2) return false; s.serit = n; return true; }
  if (h === 'zipla') { if (s.y - s.yer > 0.05) { s.tampon = 0.14; return false; } s.vy = ZIPLA; s.y = s.yer + 0.051; s.yat = 0; s.ustunde = 0; return true; }
  if (h === 'yat') { if (s.y - s.yer > 0.05) s.vy = -16; s.yat = YAT; return true; } return false;
}
export function birak(s) {
  if (s.bitti || s.dustu || s.vy <= 0) return;
  s.vy = Math.min(s.vy, 6.6);
}

/** Pufun yeri: açık şeritten kaçar, önündeki alçak engelin üstünden seker. Yarışta puf yoktur. */
export function pufYeri(s, ara = s.ara) {
  if (ara === null) return null; const d = s.yol + ara; let i = s.iz.findIndex((n) => n.d > d); if (i < 0) i = s.iz.length; const a = s.iz[Math.max(0, i - 1)]; const b = s.iz[Math.min(i, s.iz.length - 1)];
  const bas = a.d + a.uzun + 0.5; const son = Math.max(bas + 0.1, b.d - 1); const k = Math.max(0, Math.min(1, (d - bas) / (son - bas))); const x = seritX(a.serit) + (seritX(b.serit) - seritX(a.serit)) * k * k * (3 - 2 * k); let y = 0;
  for (const n of [a, b]) if (n.engel && ENGEL[n.engel].gec === 'zipla') { const u = (d - n.d - ENGEL[n.engel].b / 2) / 2.6; if (Math.abs(u) < 1) y = 1.5 * (1 - u * u); }
  return { x, y, d };
}

/** Ayağın altındaki yükseklik: yol ya da üstüne çıkılan engel. */
function zeminBul(s) {
  s.yer = 0; let id = 0;
  for (const e of s.engel) {
    const tur = ENGEL[e.t]; const u = s.yol - e.d; if (!tur.tepe || u < -0.42 || u > tur.b + 0.2 || Math.abs(s.x - seritX(e.serit)) > 1.2) continue;
    const h = ustu(e.t, u); if (s.y < h - (s.ustunde === e.id ? 0.6 : 0.24)) continue; s.yer = h; id = e.id;
  }
  if (s.ustunde && s.ustunde === id) s.y = s.yer; else if (s.ustunde) { s.ustunde = 0; s.vy = Math.min(0, s.vy); }
}

function yuvarla(s, dt) {
  // Kritik sönümün sabit hedef için tam çözümü.
  const hedef = seritX(s.serit); const fark = s.x - hedef;
  const w = (24 + 0.55 * s.hiz) * (s.y > s.yer ? 0.74 : 1);
  const a = s.vx + w * fark; const k = Math.exp(-w * dt);
  s.x = hedef + (fark + a * dt) * k; s.vx = (s.vx - w * a * dt) * k;
  if (s.y <= s.yer) s.donmeHizi += (s.hiz / 0.62 - s.donmeHizi) * (1 - Math.exp(-18 * dt));
  s.donme += s.donmeHizi * dt;
  zeminBul(s);
  if (s.y > s.yer || (s.yer && !s.ustunde)) {
    s.y += (s.vy - G * dt / 2) * dt; s.vy -= G * dt;
    if (s.y <= s.yer) {
      const darbe = -s.vy; s.y = s.yer; s.vy = 0;
      if (s.yer) { const e = s.engel.find((n) => ENGEL[n.t].tepe && s.yol - n.d >= -0.42 && s.yol - n.d <= ENGEL[n.t].b + 0.2 && Math.abs(s.x - seritX(n.serit)) <= 1.2); s.ustunde = e?.id ?? 0; if (e && !e.binildi) { e.binildi = true; if (!s.hedef) { s.bonus += 10; s.pat.push({ t: 0, tur: 'bin', x: s.x, y: s.y, d: s.yol }); } } }
      if (darbe > 2) {
        s.ve = Math.min(36, darbe * 3.6); s.pat.push({ t: 0, tur: 'toz', x: s.x, y: s.yer, d: s.yol });
      }
      if (s.tampon > 0) { s.tampon = 0; kacakHareket(s, 'zipla'); }
      else if (darbe > 8 && !s.yat) { s.vy = darbe * 0.13; s.y = s.yer + 0.001; s.ustunde = 0; }
    }
  }
  s.ve -= (400 * s.ez + 22 * s.ve) * dt;
  s.ez = Math.max(0, Math.min(1, s.ez + s.ve * dt)); if (!s.ez) s.ve = 0;
}

function kir(s, e) {
  const x = seritX(e.serit); const yon = Math.sign(x - s.x) || Math.sign(s.vx) || (e.id % 2 ? 1 : -1);
  const vx = yon * s.hiz * 0.26 + s.vx * 0.22;
  s.ucan.push({ id: e.id, t: e.t, renk: e.renk, x, y: 0, d: e.d, vx, vy: 4 + s.hiz * 0.34, vd: s.hiz * 1.16,
    ax: 0, az: 0, vax: s.hiz * 0.32, vaz: -vx, t0: s.sure });
  e.kirik = true; s.seri = 0; s.bonus += 15;
}

function savrul(s, dt) {
  for (const u of s.ucan) {
    u.x += u.vx * dt; u.d += u.vd * dt; u.y += (u.vy - G * dt / 2) * dt; u.vy -= G * dt;
    u.ax += u.vax * dt; u.az += u.vaz * dt;
    if (u.y < 0) {
      u.y = 0; u.vy *= -0.38; u.vx *= 0.76; u.vd *= 0.76; u.vax *= 0.7; u.vaz *= 0.7;
    }
  }
  if (s.ucan.length) s.ucan = s.ucan.filter((u) => s.sure - u.t0 < 2.5);
}

/** Yandan sürtünme ya da ayak takılması: geldiği şeride döner, hızı düşer, puf uzaklaşır. Düşürürse true. */
function sendele(s, e) {
  const ikinci = !s.hedef && s.sure - s.sonSendele < SABIR; e.degdi = s.sure; s.seri = 0;
  if (ikinci && !s.kalkan) { s.bitti = true; s.carpan = e.t; return true; }
  if (ikinci) { s.kalkan = false; s.dokunmaz = 1.3; }
  const yon = Math.sign(s.x - seritX(e.serit)); if (Math.abs(s.x - seritX(e.serit)) > 0.6 && e.serit === s.serit) { s.serit = Math.max(0, Math.min(2, e.serit + yon)); s.vx = yon * 5; }
  s.sendele = SENDELE; s.pat.push({ t: 0, tur: 'tokez', x: s.x, y: s.y, d: s.yol }); s.sendeleme++; s.sonSendele = s.sure; s.yat = 0; if (s.ara !== null) s.ara = Math.min(42, s.ara + 5); return false;
}

/** Puf koştukça yaklaşır; turboda hızla yaklaşılır. */
function kovala(s, dt) {
  if (s.ara === null) return; s.ara -= dt * (s.turbo > 0 ? 5 : s.sendele > 0 ? 0 : 0.6);
  if (s.ara > YAKALA) return; s.ara = KACIS; s.yakalanan++; s.bonus += YAKA_PUAN; s.pat.push({ t: 0, tur: 'yaka', x: s.x, y: s.y + 0.6, d: s.yol });
}

function engeller(s, onceki) {
  for (const e of s.engel) {
    const tur = ENGEL[e.t];
    if (e.gecti || e.d - 0.42 > s.yol) continue;
    if (e.d + tur.b + 0.3 < onceki) {
      e.gecti = true;
      if (!s.hedef && !e.temas && e.yakin) {
        s.seri = Math.min(4, s.seri + 1); s.bonus += 3 * s.seri; s.ara -= 0.8;
        s.pat.push({ t: 0, tur: 'kil', x: s.x, y: s.y + 0.5, d: s.yol });
      } else if (!s.hedef && !s.engel.some((diger) => diger.d === e.d && (!diger.gecti || (diger.yakin && !diger.temas)))) s.seri = 0;
      continue;
    }
    const yan = Math.abs(s.x - seritX(e.serit)) - (tur.gec === 'kac' ? 1.32 : 1.2);
    if (tur.tepe && s.y >= ustu(e.t, s.yol - e.d) - 0.24) { e.yakin = false; e.temas = true; continue; }
    const ust = tur.gec === 'zipla' ? s.y - tur.boy + 0.14 : tur.gec === 'yat' && s.yat > 0 ? 0.35 - s.y : -1;
    if (yan > 0 || ust >= 0) {
      if (Math.hypot(Math.max(0, yan), Math.max(0, ust)) < 0.35) e.yakin = true;
      continue;
    }
    if (e.degdi && s.sure - e.degdi < 0.35) continue;
    e.temas = true;
    if (s.vardi || (s.dokunmaz && (s.hedef || !s.turbo))) continue;
    s.pat.push({ t: 0, tur: 'carp', x: s.x, y: s.y + 0.5, d: s.yol });
    if (!s.hedef && s.turbo) { kir(s, e); continue; }
    if (s.yol > e.d + 0.1 || (tur.gec === 'zipla' && ust > -0.2)) { if (sendele(s, e)) break; continue; }
    if (s.kalkan) { s.seri = 0; s.kalkan = false; s.dokunmaz = 1.3; break; }
    if (s.hedef) { s.dustu = DUSME; s.turbo = 0; s.carpma = (s.carpma ?? 0) + 1; break; }
    s.bitti = true; s.carpan = e.t; break;
  }
  s.engel = s.engel.filter((e) => !e.kirik && e.d + ENGEL[e.t].b > s.yol - 9);
}

function adim(s, dt) {
  for (const p of s.pat) p.t += dt; s.pat = s.pat.filter((p) => p.t < 0.45); if (s.bitti) { s.sonra = (s.sonra ?? 0) + dt; return; }
  while (s.sira < s.yol + GORUS && !(s.hedef && s.sira > s.hedef - 14)) siraKur(s); const onceki = s.yol; s.sure += dt; savrul(s, dt);
  if (s.dustu > 0) { s.dustu -= dt; s.hiz = 0; if (s.dustu > 0) return; s.dustu = 0; s.kalk = 0.4; s.dokunmaz = 1.7; s.y = 0; s.vy = 0; s.yat = 0; s.x = seritX(s.serit); s.vx = 0; }
  s.kalk = Math.min(1, s.kalk + dt * 0.7); const turbo = s.turbo;
  s.turbo = turbo <= dt + 1e-10 ? 0 : turbo - dt;
  if (!s.hedef && turbo && !s.turbo) s.dokunmaz = Math.max(s.dokunmaz, 0.8 + dt);
  s.hiz = s.vardi ? Math.max(3, s.hiz - 9 * dt) : hizi(s.yol) * s.kalk * (turbo > 0 ? 1.28 : 1) * (1 - 0.4 * (s.sendele / SENDELE)); s.sendele = Math.max(0, s.sendele - dt); s.yol += s.hiz * dt;
  yuvarla(s, dt);
  s.tampon = Math.max(0, (s.tampon ?? 0) - dt); if (s.y - s.yer <= 0.05) s.yat = Math.max(0, s.yat - dt); s.miknatis = Math.max(0, s.miknatis - dt); s.dokunmaz = Math.max(0, s.dokunmaz - dt);
  for (const e of s.esya) {
    e.x ??= seritX(e.serit); const u = e.d - s.yol; if (s.miknatis > 0 && e.t === 'somun' && u < 9 && u > -1) { const k = Math.min(1, dt * 11); e.x += (s.x - e.x) * k; e.y += (s.y + 0.6 - e.y) * k; e.d += (s.yol - e.d) * k * 0.4; }
    if (Math.abs(e.d - s.yol) > 0.75 || Math.abs(e.x - s.x) > 0.95 || Math.abs(e.y - (s.y + (s.yat > 0 ? 0.35 : 0.62))) > 0.95) continue;
    e.al = true; s.pat.push({ t: 0, tur: e.t, x: e.x, y: e.y, d: e.d }); if (e.t === 'somun') { s.somun++; if (!s.hedef && s.somun % 20 === 0) s.turbo = 3; if (s.hedef && !s.turbo && ++s.depo >= DEPO) { s.depo = 0; s.turbo = TURBO; } } else if (e.t === 'miknatis') s.miknatis = GUC.miknatis; else s.kalkan = true;
  }
  s.esya = s.esya.filter((e) => !e.al && e.d > s.yol - 6);
  if (s.hedef && !s.vardi && s.yol >= s.hedef) s.vardi = true;
  engeller(s, onceki); if (!s.bitti) kovala(s, dt); while (s.iz.length > 2 && s.iz[1].d < s.yol - 8) s.iz.shift();
}

export function kacakAdim(s, dt) {
  const n = Math.ceil(dt * 120);
  for (let i = 0; i < n; i++) adim(s, dt / n);
}
