// Garaj — Kafa Topu botu. Durumu görür, basılacak tuşları söyler; zorluk 0 (acemi) – 1 (usta).
import { W, ZEMIN, TOP_R, KAFA_R, KALE, TUSLAR, yon } from './kafatopu.js';

/** → karar(s, dt): tuşlar. i: botun yeri. */
export function botKur(i, zorluk = 0.5, rast = Math.random) {
  const y = yon(i); let bekle = 0; let tus = 0; let sapma = 0; let vurdu = false; const tepki = 0.24 - zorluk * 0.18;
  const dusus = (t, sure) => { let x = t.x + t.vx * sure; if (x < 0) x = -x; if (x > W) x = 2 * W - x; return x; };
  return (s, dt) => {
    bekle -= dt; if (bekle > 0) return tus; bekle = tepki * (0.7 + rast() * 0.6); if (rast() < 0.2) sapma = (rast() - 0.5) * 60 * (1 - zorluk);
    const p = s.o[i]; const r = s.o[1 - i]; const t = s.top; tus = 0; if (s.faz !== 'oyun') return tus; if (rast() < 0.4 * (1 - zorluk) ** 1.5) { bekle += 0.25; return tus; } // acemi arada dalar
    const kale = i ? W - KALE.en : KALE.en; const uzak = (t.x - p.x) * y; const gelecek = dusus(t, 0.12 + zorluk * 0.22); const tehlike = (t.x - W / 2) * y < 0;
    let hedef = gelecek - y * (p.r + 4) + sapma; // topun kendi kalesi tarafında dur
    if (uzak < -4) hedef = t.y < p.y - p.r ? t.x - y * p.r : t.x - y * (p.r + 40); // top arkada kaldı: önce kaleye dön
    else if (!tehlike && (r.x - t.x) * y < 110) hedef = W / 2 - y * (150 - zorluk * 90); else if (t.vx * y < -150 && (r.x - t.x) * y > -60) hedef = Math.abs(gelecek - kale) < 150 ? kale + y * 48 : gelecek - y * 70;
    hedef = Math.max(KAFA_R, Math.min(W - KAFA_R, hedef)); const f = hedef - p.x; if (Math.abs(f) > 9) tus |= f > 0 ? TUSLAR.sag : TUSLAR.sol;
    const yakin = Math.hypot(t.x - p.x, t.y - p.y); const yukari = t.y < p.y - p.r * 0.5;
    if (yukari && Math.abs(gelecek - p.x) < 58 && t.y > p.y - 150 && (t.vy > -80 || tehlike) && rast() < 0.45 + zorluk * 0.5) tus |= TUSLAR.zipla;
    if (uzak < 0 && yakin < 75 && t.y > p.y) tus |= TUSLAR.zipla; // topun üstünden atla
    if (uzak > 6 && uzak < p.r + TOP_R + 26 && t.y > p.y - 4 && !vurdu && rast() < 0.5 + zorluk * 0.5) { tus |= TUSLAR.vur; vurdu = true; } else vurdu = false;
    if (p.dolu >= 1 && rast() < 0.25 + zorluk * 0.4) { const iyi = p.guc === 'turbo' ? uzak > 0 && yakin < 120 : p.guc === 'dev' ? tehlike || yakin < 130 : p.guc === 'kepenk' ? t.vx * y < -120 && Math.abs(t.x - kale) < 230 : p.guc === 'korna' ? (tehlike && uzak > 0 && yakin < 170) || (uzak > 0 && yakin < 90) : p.guc === 'miknatis' ? yakin < 220 : p.guc === 'nitro' ? true : (r.x - t.x) * y > 0 && Math.abs(t.x - p.x) < 170; if (iyi) tus |= TUSLAR.guc; }
    return tus;
  };
}
