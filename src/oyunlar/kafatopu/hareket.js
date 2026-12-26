import { W, ZEMIN, TOP_R, yon, ayak } from './kafatopu.js';

const bir = (x) => Math.max(0, Math.min(1, x));
const yum = (x) => { const u = bir(x); return u * u * (3 - 2 * u); };
const yay = (t, hiz) => Math.exp(-t * hiz) * Math.cos(t * hiz * 2);
export const sureAdimi = (dt) => Number.isFinite(dt) ? Math.max(0, Math.min(0.1, dt)) : 0;

// Yalnız sayaç kenarları bir darbe başlatır. Ağdan gelen aynı kare tekrar edebilir.
export function anlik(eski, s) {
  const t = s.t; const [a, b] = s.o; const temas = Math.hypot(a.x - b.x, a.y - b.y) <= a.r + b.r + 1;
  const gol = s.faz === 'gol' && s.say.gol > (eski?.gol ?? 0);
  const oyuncu = s.o.map((p, i) => {
    const o = eski?.oyuncu[i]; const indi = o?.vy > 0 && p.vy === 0 && p.y + p.r >= ZEMIN - 13;
    const darbe = (temas && !eski?.temas) || (s.say.vurus > (eski?.vurus ?? 0) && s.dokunan === i);
    return { vy: p.vy, inis: indi ? t : o?.inis ?? -10, carp: darbe ? t : o?.carp ?? -10,
      cay: p.yag > (o?.yag ?? 0) ? p.x : o?.cay ?? p.x, yag: p.yag };
  });
  return { oyuncu, temas, yeniGol: gol, golY: gol ? s.top.y : eski?.golY ?? s.top.y,
    gol: Math.max(eski?.gol ?? 0, s.say.gol), vurus: Math.max(eski?.vurus ?? 0, s.say.vurus),
    sekme: Math.max(eski?.sekme ?? 0, s.say.sekme), sekti: s.say.sekme > (eski?.sekme ?? 0) ? t : eski?.sekti ?? -10 };
}

export function kafaPozu(p, i, o, t, az) {
  if (az) return { en: 1, boy: 1, eg: 0 };
  const carp = Math.max(0, t - o.carp); const inis = Math.max(0, t - o.inis);
  const q = bir(1 - p.vur / 0.24); const vur = Math.sin(Math.PI * yum(q / 0.29)) * 0.21 - 0.31 * Math.sin(Math.PI * yum((q - 0.16) / 0.84));
  const uz = Math.min(0.09, Math.max(-0.098, -p.vy / 6000 - 0.105 * yay(inis, 13) + 0.058 * yay(carp, 16)));
  return { en: 1 - uz * 0.84, boy: 1 + uz, eg: -p.vx / 1450 + yon(i) * (vur + 0.19 * yay(carp, 13)) };
}
export function kramponPozu(p, i, k, az) {
  const a = ayak(p, i); const y = yon(i); const onde = !k;
  const q = bir(1 - p.vur / 0.24); const cek = az ? 0 : Math.sin(Math.PI * yum(q / 0.27));
  const takip = az ? 0 : Math.sin(Math.PI * yum((q - 0.35) / 0.65));
  const kos = az || p.vy || (onde && p.vur) ? 0 : bir(Math.abs(p.vx) / 85);
  const u = p.x / 56 + k * 0.5; const faz = u - Math.floor(u); const v = Math.max(0, 2 * faz - 1);
  const adim = 56 * (0.25 - faz + yum(v)) * kos; const yuk = Math.sin(Math.PI * v) ** 2 * kos;
  const x = (onde ? a.x + y * (4 * takip - 11 * cek) : p.x - y * 8) + adim;
  const h = (onde ? -a.y + 3 + 7 * takip + 4 * cek : -p.y - p.r + 1) + yuk * 9;
  return [x, h, y * (onde && p.vur ? a.k * 0.84 - 0.58 * cek + 0.48 * takip : az ? 0 : yuk * 0.38 + Math.min(0, p.vy / 1600))];
}
export function topPozu(top, sure, az) {
  const hiz = Math.hypot(top.vx, top.vy); const ez = az ? 0 : 0.18 * yay(Math.max(0, sure), 18);
  const uz = az ? 0 : 0.105 * bir((hiz - 270) / 560); const aci = Math.atan2(-top.vy, top.vx);
  return { hiz, ez, uz, aci, don: az ? 0 : -top.a, r: TOP_R };
}
export function fileEsne(y, golY, t, az) {
  if (az || t < 0 || t > 1.6) return 0;
  return 38 * Math.exp(-3.9 * t - ((y - golY) ** 2) / 820) * Math.sin(17 * t);
}
export function kepenkPozu(t, az) {
  const u = Math.max(0, t - 0.21);
  return az || u >= 0.6 ? [1, 0] : [bir(t / 0.21) ** 2, Math.sin(u * 81) * Math.exp(-u * 15) * 4];
}
export function vitrinPozu(i, t, az) {
  const a = Math.max(0, t - i * 0.23); const gir = az ? 1 : yum(a / 0.74);
  const sek = az ? 0 : Math.sin(gir * Math.PI) + 0.13 * Math.sin(a * 3);
  return [W / 2 - yon(i) * (90 + 37 * (1 - gir)), -226 + sek * 32, yon(i) * (0.26 - 1.14 * (1 - gir)), sek * yon(i) * 0.28];
}
