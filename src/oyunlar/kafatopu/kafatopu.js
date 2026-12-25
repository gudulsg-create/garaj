// Garaj — Kafa Topu: saf fizik. Aynı durum ve aynı tuşlar her telefonda aynı sonucu verir (rastgele sayı yok).
// Saha soldan sağa W, y aşağı doğrudur. Oyuncu 0 solda durur ve sağdaki kaleye atar.
export const W = 620;
export const H = 350;
export const ZEMIN = 314;
export const TOP_R = 13;
export const KAFA_R = 34;
export const KALE = { en: 42, ust: 220 };
export const ADIM = 1 / 60;
export const TUSLAR = { sol: 1, sag: 2, zipla: 4, vur: 8, guc: 16 };
const YERCEKIMI = 1350; const TOP_YER = 820; const HIZ = 250; const ZIPLA = 535; const BOY = 12; // BOY: kafanın altıyla zemin arası (ayakkabı)
const EN_HIZLI = 540; const TURBO_HIZ = 900; const VURUS = 0.24; const KAP = (x, a, b) => Math.max(a, Math.min(b, x));

/** Üyelerin özel güçleri. sure: etkinin saniyesi. */
export const GUCLER = {
  turbo: { ad: 'Turbo Şut', ne: 'İlk dokunuşun topu alev gibi yollar.', sure: 5 },
  dev: { ad: 'Şişme Kafa', ne: 'Kafan 5 saniye kocaman olur.', sure: 5 },
  yag: { ad: 'Çay Döktü', ne: 'Rakibin ayağı 5 saniye kayar.', sure: 5 },
  fren: { ad: 'Dondur', ne: 'Rakibin 1,3 saniye yerinde kalır.', sure: 1.3 },
  ters: { ad: 'Ters Kumanda', ne: 'Rakibin 3,5 saniye sağa basınca sola gider.', sure: 3.5 },
  cuce: { ad: 'Cüce Rakip', ne: 'Rakibin kafası 5 saniye ufalır.', sure: 5 },
  kepenk: { ad: 'Kepenk', ne: 'Kalen 2 saniye kepenkle kapanır.', sure: 2 },
  miknatis: { ad: 'Mıknatıs', ne: 'Top 3 saniye ayağına çekilir.', sure: 3 },
  nitro: { ad: 'Enerji Dolu', ne: '5 saniye çok hızlı koşar, sert vurursun.', sure: 5 },
  korna: { ad: 'Bas Patlaması', ne: 'Rakibi de topu da öteye savurur.', sure: 0.45 },
};
/** Özel yetenekler maç boyu kendiliğinden çalışır. */
export const YETENEKLER = {
  ruzgar: { ad: 'Rüzgâr', ne: 'Herkesten hızlı koşar.' },
  yayli: { ad: 'Yaylı', ne: 'Daha yükseğe zıplar.' },
  demir: { ad: 'Demir Ayak', ne: 'Topa daha sert vurur.' },
  koca: { ad: 'Koca Kafa', ne: 'Kafası doğuştan büyüktür.' },
  sarj: { ad: 'Hızlı Şarj', ne: 'Gücü daha çabuk dolar.' },
  kaya: { ad: 'Kaya Gibi', ne: 'Rakibin güçleri onda yarı süre sürer.' },
};
const GUC_SIRA = Object.keys(GUCLER);
/** Her üyenin gücü kimliğinden çıkar: herkeste aynı, hiç değişmez. */
const ozet = (id) => { let h = 7; for (const c of String(id ?? '')) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };
export const gucBul = (id) => GUC_SIRA[ozet(id) % GUC_SIRA.length];
const YET_SIRA = Object.keys(YETENEKLER);
export const yetenekBul = (id) => YET_SIRA[Math.floor(ozet(id) / GUC_SIRA.length) % YET_SIRA.length];
/** macKur'a verilen ikili: [güç, yetenek]. */
export const donanim = (id) => [gucBul(id), yetenekBul(id)];
const boyu = (p) => (p.yet === 'koca' ? KAFA_R * 1.07 : KAFA_R);

const oyuncuKur = (i, guc, yet) => { const r = boyu({ yet }); return { x: i ? W - 150 : 150, y: ZEMIN - BOY - r, vx: 0, vy: 0, r, vur: 0, once: 0, guc, yet, dolu: 0.25, etki: 0, yag: 0, don: 0, ters: 0, cuce: 0 }; };
/** guc: iki oyuncunun gücü ya da [güç, yetenek] ikilisi (yetenek yoksa ''); sure: maç saniyesi. */
export function macKur(guc = ['turbo', 'dev'], sure = 90) {
  return { t: 0, kalan: sure, faz: 'hazir', bekle: 3, skor: [0, 0], golcu: -1, altin: false, bitti: false, sikis: 0, dokunan: -1, alev: 0, alevci: -1, sonGuc: -1, top: { x: W / 2, y: 90, vx: 0, vy: 0, a: 0 }, o: [0, 1].map((i) => { const [g, y = ''] = [guc[i]].flat(); return oyuncuKur(i, g, y); }), say: { vurus: 0, sekme: 0, direk: 0, zipla: 0, guc: 0, gol: 0 } };
}
const ALTIN_SURE = 45;
export const yon = (i) => (i ? -1 : 1);
/** Ayağın yeri: durunca kafanın altında, vuruşta öne ve yukarı savrulur. */
export function ayak(p, i) { const k = p.vur > 0 ? Math.sin(Math.PI * Math.min(1, (VURUS - p.vur) / (VURUS * 0.8))) : 0; return { x: p.x + yon(i) * (8 + k * (p.r + 6)), y: p.y + p.r + 2 - k * 20, k }; }

function yerlesim(s, yiyen) {
  s.o = s.o.map((p, i) => ({ ...oyuncuKur(i, p.guc, p.yet), dolu: p.dolu, once: p.once }));
  s.top = { x: W / 2, y: 90, vx: yiyen < 0 ? 0 : -yon(yiyen) * 70, vy: 0, a: 0 }; s.alev = 0; s.dokunan = -1; s.sikis = 0; // top golü yiyene doğru düşer
}
function hizSinir(s) { const v = Math.hypot(s.top.vx, s.top.vy); const e = s.alev > 0 ? TURBO_HIZ : EN_HIZLI; if (v > e) { s.top.vx *= e / v; s.top.vy *= e / v; } }

function oyuncuAdim(s, i, tus, dt) {
  const p = s.o[i]; const yeni = tus & ~p.once; p.once = tus; const yer = ZEMIN - BOY - p.r; const oynar = s.faz === 'oyun' || s.faz === 'gol'; const donuk = p.don > 0 || !oynar;
  p.don = Math.max(0, p.don - dt); p.yag = Math.max(0, p.yag - dt); p.vur = Math.max(0, p.vur - dt); p.etki = Math.max(0, p.etki - dt); p.ters = Math.max(0, p.ters - dt); p.cuce = Math.max(0, p.cuce - dt); const nitro = p.guc === 'nitro' && p.etki > 0;
  const hedefR = boyu(p) * (p.guc === 'dev' && p.etki > 0 ? 1.45 : 1) * (p.cuce > 0 ? 0.62 : 1); const eskiR = p.r; p.r += KAP(hedefR - p.r, -60 * dt, 90 * dt); p.y -= p.r - eskiR;
  const istek = donuk ? 0 : ((tus & 2 ? 1 : 0) - (tus & 1 ? 1 : 0)) * HIZ * (p.ters > 0 ? -1 : 1) * (p.yet === 'ruzgar' ? 1.12 : 1) * (nitro ? 1.4 : 1); const tutus = p.yag > 0 ? 1.6 : p.don > 0 ? 9 : 14; p.vx += (istek - p.vx) * Math.min(1, tutus * dt);
  if (!donuk && tus & 4 && p.y >= yer - 0.5) { p.vy = -ZIPLA * (p.yet === 'yayli' ? 1.13 : 1) * (nitro ? 1.08 : 1); s.say.zipla++; }
  if (!donuk && yeni & 8 && p.vur <= 0) p.vur = VURUS;
  if (s.faz === 'oyun') {
    p.dolu = Math.min(1, p.dolu + dt / (p.yet === 'sarj' ? 12.5 : 17));
    if (!donuk && yeni & 16 && p.dolu >= 1) gucAc(s, i);
  }
  p.vy += YERCEKIMI * (p.yet === 'yayli' ? 1.13 : 1) * dt; /* yaylı: daha yüksek, aynı sürede */ p.x = KAP(p.x + p.vx * dt, p.r * 0.8, W - p.r * 0.8); p.y = Math.min(p.y + p.vy * dt, ZEMIN - BOY - p.r); if (p.y >= ZEMIN - BOY - p.r) p.vy = Math.min(0, p.vy);
  // üst direk kafayı da durdurur
  if ((p.x < KALE.en || p.x > W - KALE.en) && p.vy < 0 && p.y - p.r < KALE.ust && p.y > KALE.ust) { p.y = KALE.ust + p.r; p.vy = 0; }
}
const RAKIBE = { yag: 'yag', fren: 'don', ters: 'ters', cuce: 'cuce' }; // gücün rakipte işlettiği sayaç
function gucAc(s, i) {
  const p = s.o[i]; const r = s.o[1 - i]; const { sure } = GUCLER[p.guc]; p.dolu = 0; s.say.guc++; s.sonGuc = i; if (RAKIBE[p.guc]) { r[RAKIBE[p.guc]] = sure * (r.yet === 'kaya' ? 0.5 : 1); return; } p.etki = sure; if (p.guc !== 'korna') return;
  const sav = (x, y, guc) => { const dx = x - p.x; const dy = y - p.y; const d = Math.hypot(dx, dy) || 1; const k = Math.max(0.25, 1 - d / 420) * guc; return [(dx / d) * k, (dy / d) * k]; };
  const [a, b] = sav(r.x, r.y, r.yet === 'kaya' ? 420 : 840); r.vx += a; r.vy = Math.min(r.vy, b - 230); const [c, d] = sav(s.top.x, s.top.y, 700); s.top.vx = s.top.vx * 0.3 + c; s.top.vy = s.top.vy * 0.3 + d - 140; s.dokunan = i;
}
/** Üst direğin altına inen kepenk o kaleyi kapatır. */
export const kepenkli = (s, i) => s.o[i].guc === 'kepenk' && s.o[i].etki > 0;
/** İki kafa iç içe geçmez; havadaki, alttakinin üstünden kayar. */
function kafaKafaya([a, b]) {
  const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; const m = a.r + b.r - d; if (m <= 0) return; const it = m / 2 + 0.2; const nx = Math.abs(dx) < 4 ? (a.x < W / 2 ? 1 : -1) : Math.sign(dx);
  a.x = KAP(a.x - nx * it, a.r * 0.8, W - a.r * 0.8); b.x = KAP(b.x + nx * it, b.r * 0.8, W - b.r * 0.8); const v = (a.vx + b.vx) / 2; if ((b.vx - a.vx) * nx < 0) { a.vx = v; b.vx = v; }
}
/** Topu (cx, cy, r) çemberinin dışına iter, yönünü döner; değmiyorsa null. */
function it(t, cx, cy, r) { const dx = t.x - cx; const dy = t.y - cy; const d = Math.hypot(dx, dy); const m = r + TOP_R - d; if (m <= 0) return null; const n = d < 0.01 ? [0, -1] : [dx / d, dy / d]; t.x += n[0] * m; t.y += n[1] * m; return n; }

function topAdim(s, dt) {
  const t = s.top; t.vy += TOP_YER * dt * (s.alev > 0 ? 0.25 : 1); t.x += t.vx * dt; t.y += t.vy * dt; t.a += (t.vx / TOP_R) * dt; s.alev = Math.max(0, s.alev - dt);
  s.o.forEach((p, i) => { // mıknatıs: top sahibinin önüne çekilir
    if (p.guc !== 'miknatis' || p.etki <= 0) return; const dx = p.x + yon(i) * (p.r + 10) - t.x; const dy = p.y - t.y; const d = Math.hypot(dx, dy) || 1; const g = 2300 * Math.min(1, d / 60); t.vx += ((dx / d) * g - t.vx * 2.4) * dt; t.vy += ((dy / d) * g - t.vy * 1.6) * dt;
  });
  s.o.forEach((p, i) => {
    const a = ayak(p, i);
    if (p.vur > 0 && a.k > 0.15) {
      const n = it(t, a.x, a.y, 17); if (n) { const y = yon(i); const c = (p.yet === 'demir' ? 1.15 : 1) * (p.guc === 'nitro' && p.etki > 0 ? 1.35 : 1); t.vx = y * 310 * c + p.vx * 0.4; t.vy = -350 + (p.y < ZEMIN - BOY - p.r - 6 ? 150 : 0); degdi(s, i, true); }
    }
    const n = it(t, p.x, p.y, p.r); if (!n) return;
    const gx = t.vx - p.vx; const gy = t.vy - p.vy; const h = gx * n[0] + gy * n[1]; if (h < 0) { const e = 1.5; t.vx -= e * h * n[0]; t.vy -= e * h * n[1]; const en = 130; const c = (t.vx - p.vx) * n[0] + (t.vy - p.vy) * n[1]; if (c < en) { t.vx += (en - c) * n[0]; t.vy += (en - c) * n[1]; } degdi(s, i, false); }
  });
  // zemin, tavan, duvar
  if (t.y > ZEMIN - TOP_R) { t.y = ZEMIN - TOP_R; if (t.vy > 60) s.say.sekme++; if (t.vy >= 0) { t.vy = t.vy > 40 ? -t.vy * 0.74 : 0; t.vx *= 0.96; } }
  if (t.y < TOP_R) { t.y = TOP_R; t.vy = Math.abs(t.vy) * 0.6; }
  if (t.x < TOP_R) { t.x = TOP_R; t.vx = Math.abs(t.vx) * 0.75; } if (t.x > W - TOP_R) { t.x = W - TOP_R; t.vx = -Math.abs(t.vx) * 0.75; }
  for (const i of [0, 1]) { if (!kepenkli(s, i) || t.y < KALE.ust) continue; const x = i ? W - KALE.en - TOP_R : KALE.en + TOP_R; if ((x - t.x) * yon(i) > 0) { if (Math.abs(t.vx) > 80) s.say.direk++; t.x = x; t.vx = yon(i) * Math.abs(t.vx) * 0.8; } }
  // üst direkler: üstünde kalan top sahaya doğru yuvarlanır
  for (const y of [0, 1]) {
    const uc = y ? W - KALE.en : KALE.en; const ic = y ? -1 : 1; const px = y ? Math.max(uc, t.x) : Math.min(uc, t.x); const n = it(t, px, KALE.ust, 5); if (!n) continue;
    const h = t.vx * n[0] + t.vy * n[1]; if (h < 0) { if (h < -80) s.say.direk++; t.vx -= 1.65 * h * n[0]; t.vy -= 1.65 * h * n[1]; } if (n[1] < -0.7) t.vx += ic * 420 * dt;
  }
  hizSinir(s);
  // iki kafanın arasında ya da köşede sıkışan top yukarı fırlar
  s.sikis = Math.hypot(t.vx, t.vy) < 75 || s.o.every((p) => Math.hypot(t.x - p.x, t.y - p.y) < p.r + TOP_R + 5) ? s.sikis + dt : 0; if (s.sikis > 1.1) { s.sikis = 0; t.vy = -520; t.vx = (W / 2 - t.x) * 0.9 + (t.x < W / 2 ? 30 : -30); }
}
function degdi(s, i, ayakla) {
  const p = s.o[i]; const t = s.top; if (s.dokunan !== i || ayakla) p.dolu = Math.min(1, p.dolu + (s.faz === 'oyun' ? 0.035 : 0)); s.dokunan = i; s.say.vurus++; if (s.alev > 0 && s.alevci !== i) { s.alev = 0; p.vx += Math.sign(t.vx) * -260; t.vx *= 0.45; t.vy = t.vy * 0.4 - 160; }
  if (p.guc === 'turbo' && p.etki > 0 && s.faz === 'oyun') { p.etki = 0; s.alev = 1.1; s.alevci = i; const hx = (i ? 0 : W) - t.x; const hy = KALE.ust + 46 - t.y; const u = Math.hypot(hx, hy) || 1; t.vx = (hx / u) * TURBO_HIZ; t.vy = (hy / u) * TURBO_HIZ; }
}

/** Bir adım ilerletir. tus: iki oyuncunun basılı tuşları. */
export function macAdim(s, tus, dt = ADIM) {
  if (s.bitti) return; s.t += dt;
  if (s.faz === 'hazir') { s.bekle -= dt; s.o.forEach((_, i) => oyuncuAdim(s, i, tus[i], dt)); if (s.bekle <= 0) { s.faz = 'oyun'; s.bekle = 0; } return; }
  s.o.forEach((_, i) => oyuncuAdim(s, i, tus[i], dt)); kafaKafaya(s.o); topAdim(s, dt);
  if (s.faz === 'gol') { s.bekle -= dt; if (s.bekle > 0) return; if (s.altin || s.kalan <= 0) { sureDoldu(s); if (s.bitti) return; } s.faz = 'hazir'; s.bekle = 1; yerlesim(s, 1 - s.golcu); return; }
  const t = s.top; if (t.y > KALE.ust && (t.x < KALE.en - TOP_R || t.x > W - KALE.en + TOP_R)) { const g = t.x < W / 2 ? 1 : 0; s.skor[g]++; s.golcu = g; s.say.gol++; s.faz = 'gol'; s.bekle = 1.9; return; }
  s.kalan -= dt; if (s.kalan <= 0) { s.kalan = 0; sureDoldu(s); }
}
/** Süre bitince önde olan kazanır; eşitlikte bir kez altın gol uzatması oynanır. */
function sureDoldu(s) { if (s.skor[0] === s.skor[1] && !s.altin) { s.altin = true; s.kalan = ALTIN_SURE; if (s.faz === 'oyun') { s.faz = 'hazir'; s.bekle = 1.6; yerlesim(s, -1); } return; } s.bitti = true; s.faz = 'bitti'; }
/** 0, 1 ya da berabere: -1 */
export const kazanan = (s) => (s.skor[0] === s.skor[1] ? -1 : s.skor[0] > s.skor[1] ? 0 : 1);

// ---------- Tel üstünde taşınan özet ----------
const FAZ = ['hazir', 'oyun', 'gol', 'bitti']; const y1 = (x) => Math.round(x * 100) / 100;
export function paketle(s) {
  return JSON.stringify([s.t, s.kalan, FAZ.indexOf(s.faz), s.bekle, ...s.skor, s.golcu, s.altin ? 1 : 0, s.sikis, s.dokunan, s.alev, s.alevci, s.sonGuc, ...Object.values(s.top), ...Object.values(s.say), ...s.o.flatMap((p) => [p.x, p.y, p.vx, p.vy, p.r, p.vur, p.once, GUC_SIRA.indexOf(p.guc), YET_SIRA.indexOf(p.yet), p.dolu, p.etki, p.yag, p.don, p.ters, p.cuce])].map(y1));
}
/** Bozuk yazıda null. */
export function ac(yazi) {
  let l; try { l = JSON.parse(yazi); } catch { return null; } if (!Array.isArray(l) || l.length !== 54 || !l.every(Number.isFinite)) return null; const s = macKur(); let i = 0; const al = () => l[i++];
  s.t = al(); s.kalan = al(); s.faz = FAZ[al()]; s.bekle = al(); s.skor = [al(), al()]; s.golcu = al(); s.altin = al() === 1; s.sikis = al(); s.dokunan = al(); s.alev = al(); s.alevci = al(); s.sonGuc = al(); for (const k of Object.keys(s.top)) s.top[k] = al(); for (const k of Object.keys(s.say)) s.say[k] = al();
  s.o = [0, 1].map(() => ({ x: al(), y: al(), vx: al(), vy: al(), r: al(), vur: al(), once: al(), guc: GUC_SIRA[al()], yet: YET_SIRA[al()] ?? '', dolu: al(), etki: al(), yag: al(), don: al(), ters: al(), cuce: al() })); s.bitti = s.faz === 'bitti'; return s.faz && s.o.every((p) => p.guc) ? s : null;
}
