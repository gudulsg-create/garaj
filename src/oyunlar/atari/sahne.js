// Garaj — tek kişilik oyunların ortak parçaları: tuval, oyun döngüsü, rekor, profil fotoğrafı, garaj çizimleri.
import { aktifUye, fotoAl } from '../../platform/online.js';

const rekorAdi = (id) => `garaj-rekor-${id}-${aktifUye()?.id ?? 'misafir'}`;
export const rekorAl = (id) => { try { return Number(localStorage.getItem(rekorAdi(id))) || 0; } catch { return 0; } };
/** Rekorsa kaydeder; yeni rekorsa true. */
export function rekorYaz(id, puan) { if (puan <= rekorAl(id)) return false; try { localStorage.setItem(rekorAdi(id), String(puan)); } catch { /* yok say */ } return true; }
export const sayi = (n) => n.toLocaleString('tr-TR');

export const cerceve = (ad, gosterge, ic, not) => `<div class="at-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>${ad}</h2></div><div class="at-gosterge">${gosterge}</div>${ic}<p class="not at-not">${not}</p><section class="kart at-sira"></section></div>`;
export const kutu = (ad, veri) => `<span>${ad}<b data-${veri}>0</b></span>`;
/** Oyun alanının üstündeki başlangıç/bitiş kartı. dugmeler: [[veri, yazı], ...]; başlık yoksa kapanır. */
export function perde(kok, baslik, metin, dugmeler) {
  const p = kok.querySelector('.at-perde'); p.hidden = !baslik;
  p.innerHTML = baslik ? `<div><h3>${baslik}</h3><p>${metin}</p>${dugmeler.map(([v, y], i) => `<button type="button" class="${i ? '' : 'ana'}" data-is="${v}">${y}</button>`).join('')}</div>` : '';
}

export function tuval(kok, W, H, duz = true) { // duz: false ise tuval 3B sahnenin, yalnız dokunma yeri hesaplanır
  const c = kok.querySelector('canvas'); let g = null; if (duz) { g = c.getContext('2d'); const o = Math.min(3, Math.max(2, window.devicePixelRatio || 1)); c.width = W * o; c.height = H * o; g.scale(o, o); }
  const nokta = (e) => { const r = c.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }; };
  return { c, g, nokta };
}
/** Sabit adımlı döngü: oyun hızı ekran yenileme hızından bağımsızdır. Durduran işlevi döner. */
export function dongu(dt, adim, ciz) {
  let son = performance.now(); let birikim = 0; let no = 0; let dur = false;
  const kare = (t) => { if (dur) return; birikim += Math.min(0.1, Math.max(0, (t - son) / 1000)); son = t; while (birikim >= dt) { adim(dt); birikim -= dt; } ciz(); no = requestAnimationFrame(kare); };
  no = requestAnimationFrame(kare); return () => { dur = true; cancelAnimationFrame(no); };
}

export const daire = (g, x, y, r, renk) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = renk; g.fill(); };
export function kutuCiz(g, x, y, w, h, r, renk, cizgi) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = renk; g.fill(); if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = 2; g.stroke(); } }

/** Oyuncunun kafası: profil fotoğrafı, yoksa adının baş harfi. ciz(g, r) başlangıç noktasına çizer. */
export function kafa() {
  let im = null; let son = null; const foto = () => { const u = aktifUye(); return u ? fotoAl(u.id) : null; };
  const bas = () => (aktifUye()?.ad ?? 'G').trim().charAt(0).toLocaleUpperCase('tr'); const hazir = () => im?.complete && im.naturalWidth;
  const yukle = () => { const f = foto(); if (f !== son) { son = f; im = f ? new Image() : null; if (im) im.src = f; } }; // üye ve fotoğraf oyun açıldıktan sonra da gelebilir
  const ciz = (g, r) => {
    yukle(); const harf = bas();
    if (hazir()) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip(); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); return; }
    daire(g, 0, 0, r, '#ffd23f'); g.fillStyle = '#191919'; g.font = `800 ${r * 1.15}px Manrope,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(harf, 0, r * 0.08);
  };
  /** Görünüm değişince değişen yazı; 3B dokusu buna bakıp yenilenir. */
  const anahtar = () => { yukle(); return hazir() ? `f${son.length}${son.slice(-24)}` : bas(); };
  return { foto, ciz, anahtar };
}
/** Önden görünen lastik; kol: jant kolu sayısı. */
export function lastik(g, x, y, r, aci, renk, kol = 5) {
  const isin = (n, ic, dis) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * ic, Math.sin(a) * ic); g.lineTo(Math.cos(a) * dis, Math.sin(a) * dis); g.stroke(); } };
  g.save(); g.translate(x, y); g.rotate(aci); daire(g, 0, 0, r, '#22262b');
  g.strokeStyle = '#3d444c'; g.lineWidth = Math.max(1.5, r * 0.07); isin(Math.max(10, Math.round(r / 2.4)), r * 0.86, r * 0.97);
  daire(g, 0, 0, r * 0.66, renk); daire(g, 0, 0, r * 0.52, 'rgba(0,0,0,.28)'); g.strokeStyle = renk; g.lineWidth = r * 0.16; isin(kol, 0, r * 0.58); daire(g, 0, 0, r * 0.19, '#f4f1e8'); g.restore();
}
