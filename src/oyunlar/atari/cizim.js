// Garaj — tek kişilik oyunların çevrim içi bağı olmayan ortak parçaları (oda oyunları da kullanır).
export const sayi = (n) => n.toLocaleString('tr-TR');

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
/** Ekranın kare süresi: zaman damgası birkaç milisaniye oynar. Yaklaşık 60 Hz'in katıysa tam değere oturtulur; yoksa bir kare hiç ilerlemez, sonraki iki adım atlar. */
const kareSuresi = (ms) => { const n = Math.round((ms * 60) / 1000); const tam = (n * 1000) / 60; if (n > 0 && n < 7 && Math.abs(ms - tam) < 2) return n / 60; return Math.abs(ms - 1000 / 120) < 1 ? 1 / 120 : Math.max(0, ms / 1000); };
/** Sabit adımlı döngü: oyun hızı ekran yenileme hızından bağımsızdır. Durduran işlevi döner. */
export function dongu(dt, adim, ciz) {
  let son = performance.now(); let birikim = 0; let no = 0; let dur = false;
  const kare = (t) => { if (dur) return; birikim += Math.min(0.1, kareSuresi(t - son)); son = t; while (birikim >= dt - 1e-7) { adim(dt); birikim -= dt; } ciz(); no = requestAnimationFrame(kare); };
  no = requestAnimationFrame(kare); return () => { dur = true; cancelAnimationFrame(no); };
}

export const daire = (g, x, y, r, renk) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = renk; g.fill(); };
export function kutuCiz(g, x, y, w, h, r, renk, cizgi) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = renk; g.fill(); if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = 2; g.stroke(); } }

/** Oyuncunun kafası: profil fotoğrafı, yoksa adının baş harfi. ciz(g, r) başlangıç noktasına çizer. */
export function kafaKur(adAl, foto) {
  let im = null; let son = null;
  const bas = () => (adAl() || 'G').trim().charAt(0).toLocaleUpperCase('tr'); const hazir = () => im?.complete && im.naturalWidth;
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
/** Önden görünen dilimli puf; renk: kuşağı. */
export function pufCiz(g, x, y, r, aci, renk) {
  g.save(); g.translate(x, y); g.rotate(aci); daire(g, 0, 0, r, renk); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.9, (i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2); g.fillStyle = i % 2 ? '#d9643f' : '#f4b52a'; g.fill(); } daire(g, 0, 0, r * 0.14, '#fff3d6'); g.restore();
}
