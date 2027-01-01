// Garaj Ligi 3B — maçtaki oyuncunun o anki duruşu (saf): koşu, vuruş, kafa, uçuş, sevinç, üzüntü ve kart kayıtlarından seçip karıştırır.
import { yuru3, adimBoyu, vurus3, ayakYeri, ornek3, kar3, ekle3, UCUS, KAFA3, YERDE3, HAZIR3, UZGUN3, KART3 } from './insan3.js';

const ss = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
export const yeniDurum = () => ({ faz: 0, bek: 0 });
const SUT = ['sut1', 'sut2', 'sut3']; const SEV = ['sevinc1', 'sevinc3', 'sevinc2', 'sevinc4', 'sevinc5']; const KUCUK = 1.25; // pas kaydı biraz hızlı oynar
const vurAd = (k) => (k.sut ? SUT[Math.abs(k.tur) % 3] : 'pas');
/** x: {v: m/sn, dt, tek: oyuncu sırası, hazir: 0–1 kaleci bekleyişi, vur: {t: temasa göre saniye, sut, kafa, tur}, dal: {t: başlangıçtan saniye, yon, y}, yerde, uzgun, kart: 0–1, sevinc: saniye, bas: başın topa dönüşü (radyan)} */
export function oyuncuDurusu(V, q, x) {
  const { v, dt, tek = 0 } = x; if (v > 0.25) q.faz = (q.faz + (v * dt) / adimBoyu(V, v)) % 1; else q.bek += dt; let T = yuru3(V, v, q.faz, q.bek, tek);
  if (x.hazir) T = kar3(T, HAZIR3(V), x.hazir); if (x.bas) { const a = Math.max(-0.9, Math.min(0.9, x.bas)); ekle3(V, T, 'Neck', [0, a * 0.45, 0]); ekle3(V, T, 'Head', [0, a * 0.45, 0]); }
  const k = x.vur; if (k) { if (k.kafa) { const u = k.t / 0.36; if (Math.abs(u) < 1.2) T = kar3(T, KAFA3(V, Math.max(-1, Math.min(1, u))), ss((1.2 - Math.abs(u)) * 3)); } else { const h = k.sut ? 1 : KUCUK; const w = ss((k.t + 0.5) * 5) * ss((0.72 - k.t) * 3.4); if (w > 0) T = kar3(T, vurus3(V, vurAd(k), k.t * h), w * (k.sut || v < 5 ? 1 : 0.85)); } }
  if (x.dal) { const { t, yon, y } = x.dal; T = UCUS(V, yon, y, Math.max(0, Math.min(1, t / 0.42))); if (yon && t > 0.42) T[1] += (0.2 - T[1]) * ss((t - 0.42) / 0.3); }
  if (x.yerde) T = kar3(T, YERDE3(V), x.yerde); if (x.sevinc !== undefined) { const ad = SEV[tek % SEV.length]; const H = V.hareket[ad]; const u = H.n / H.fps - 0.2; const t = x.sevinc + 0.5 + (tek % 3) * 0.3; const z = t % (2 * u); T = kar3(T, ornek3(V, ad, z < u ? z : 2 * u - z), ss(x.sevinc * 3.5)); } if (x.uzgun) T = kar3(T, UZGUN3(V), x.uzgun); if (x.kart) T = kar3(T, KART3(V), x.kart); return T;
}
/** Oyuncunun topa göre payı [yan, ileri]: top ayağının ucunda kalsın diye beden bu kadar geride çizilir. */
export function ayakPayi(V, { vur, top }) { if (vur && !vur.kafa && vur.t > -0.45 && vur.t < 0.5) return ayakYeri(V, vurAd(vur)); return top ? [-0.1, 0.58] : [0, 0]; }
