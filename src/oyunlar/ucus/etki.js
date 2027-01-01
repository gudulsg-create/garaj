// Garaj — uçuş oyunlarında kişiye özel sonuç etkisi: yalnız kendi girişin bitince senin ekranında yazı, konfeti, ses ve titreşim.
const sayi = (n) => n.toLocaleString('tr-TR'); const katYaz = (k) => `${(k / 100).toFixed(2).replace('.', ',')}×`;
const SEVINC = ['Güzel', 'Harika', 'Müthiş', 'Efsane']; const UZUNTU = ['Uçak kaçtı', 'Bu sefer olmadı', 'Az kaldı', 'Bir dahakine'];

/** Kazancın büyüklüğü: 0 (2× altı), 1 (2×), 2 (5×), 3 (10× ve üstü). */
export const kademe = (kat) => (kat >= 1000 ? 3 : kat >= 500 ? 2 : kat >= 200 ? 1 : 0);
/** Yazılar. girisler: üyenin bu uçuştaki bütün girişleri; bitenler: şu an sonuçlananlar. Hepsi kazançsa kazanma, yoksa kaybetme yazısıdır. */
export function sonucYazisi(ad, bitenler, girisler, tohum = 0) {
  const isim = String(ad ?? '').trim().split(' ')[0]; const kazandi = bitenler.every((g) => g.odeme > 0); const topla = (l, f) => l.reduce((t, g) => t + f(g), 0); const al = (g) => g.odeme + (g.ek ?? 0); const net = topla(girisler, (g) => al(g) - g.bahis); const hepsi = girisler.length > 1 && girisler.every((g) => g.bitti);
  const netYazi = hepsi ? `Bu uçuşta toplam ${net >= 0 ? '+' : '−'}${sayi(Math.abs(net))} coin` : '';
  if (kazandi) { const kat = Math.max(...bitenler.map((g) => g.kat)); const k = kademe(kat); const kar = topla(bitenler, (g) => al(g) - g.bahis); const ekli = bitenler.some((g) => g.ek); return { kazandi, kademe: k, ust: `${SEVINC[k]}${isim ? ` ${isim}` : ''}!`, orta: `+${sayi(topla(bitenler, al))} coin`, alt: netYazi || `${katYaz(kat)} aldın${kar > 0 ? `, ${ekli ? 'ek coinle ' : ''}kârın ${sayi(kar)}` : ''}` }; }
  return { kazandi, kademe: 0, ust: `${UZUNTU[Math.abs(tohum) % UZUNTU.length]}${isim ? `, ${isim}` : ''}`, orta: `−${sayi(topla(bitenler.filter((g) => !g.odeme), (g) => g.bahis))} coin`, alt: netYazi || 'Uçak kaybolmadan alamadın' };
}

/** alan: görüntünün kabı. → { goster(yazı), kare(ms), kapat() } */
export function etkiKur(alan, ses) {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches; const tuval = document.createElement('canvas'); tuval.className = 'uc-konfeti'; const kart = document.createElement('div'); kart.className = 'uc-sonuc'; kart.setAttribute('role', 'status'); kart.innerHTML = '<span></span><b></b><small></small>'; const isik = document.createElement('div'); isik.className = 'uc-isik'; alan.append(isik, tuval, kart);
  const g = tuval.getContext('2d'); let parca = []; let kalan = 0; let temiz = true;
  const patlat = (n, renkler) => { const w = tuval.clientWidth; const h = tuval.clientHeight; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4; const v = 190 + Math.random() * 330; parca.push({ x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.62, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d: Math.random() * 6, dv: (Math.random() - 0.5) * 11, r: 4 + Math.random() * 5, coin: Math.random() < 0.45, renk: renkler[i % renkler.length], t: 1.5 + Math.random() * 1.1 }); } };
  return {
    goster(y) {
      const [a, b, c] = kart.children; a.textContent = y.ust; b.textContent = y.orta; c.textContent = y.alt; const hal = y.kazandi ? 'kazandi' : 'kaybetti'; for (const e of [kart, isik]) { e.className = `${e === kart ? 'uc-sonuc' : 'uc-isik'}`; void e.offsetWidth; e.classList.add(hal, `k${y.kademe}`); } kalan = y.kazandi ? 2.4 + y.kademe * 0.5 : 2.6;
      ses.cal(y.kazandi ? `kazan${y.kademe}` : 'kayip'); try { if (ses.acik()) navigator.vibrate?.(32); } catch { /* yok say */ }
      if (y.kazandi && !az) patlat([26, 48, 80, 130][y.kademe], ['#ffd23f', '#52e6ae', '#ff7a8a', '#8fb4ff', '#fff1d0']);
    },
    kare(ms) {
      const dt = Math.min(0.05, ms / 1000); if (kalan > 0 && (kalan -= dt) <= 0) for (const [e, s] of [[kart, 'uc-sonuc'], [isik, 'uc-isik']]) e.className = s;
      if (!parca.length) { if (!temiz) { g.clearRect(0, 0, tuval.width, tuval.height); temiz = true; } return; } const o = Math.min(2, window.devicePixelRatio || 1); const w = Math.round(tuval.clientWidth * o); const h = Math.round(tuval.clientHeight * o); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
      temiz = false; g.setTransform(o, 0, 0, o, 0, 0); g.clearRect(0, 0, w, h); parca = parca.filter((p) => (p.t -= dt) > 0 && p.y < h / o + 20);
      for (const p of parca) { p.vy += 560 * dt; p.vx *= 1 - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.d += p.dv * dt; g.save(); g.globalAlpha = Math.min(1, p.t * 2.2); g.translate(p.x, p.y); if (p.coin) { g.scale(Math.max(0.15, Math.abs(Math.cos(p.d))), 1); g.fillStyle = '#ffd23f'; g.strokeStyle = '#a86a00'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill(); g.stroke(); } else { g.rotate(p.d); g.fillStyle = p.renk; g.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); } g.restore(); }
    },
    kapat() { parca = []; },
  };
}
