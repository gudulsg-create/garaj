// Garaj Dövüşü — fotoğrafı yüz kalıbına oturtma penceresi. Resim yalnız bu cihazda işlenir.
import { YUZ } from './beden.js';

export const SACLAR = [0x17120f, 0x3b2416, 0x6b4226, 0xb98a4a, 0x8f8f8f, 0xe6e3dc];

const $ = (id) => document.getElementById(id);
/** Profil fotoğrafının yüz kalıbına oturuşu; kayma kalıbın enine ve boyuna oranla. */
export const YUZ_AYAR = { x: 0, y: 0.03, o: 1.3, don: 0, sac: 0x17120f };
const say = (v, en, cok, yok) => (Number.isFinite(v) ? Math.max(en, Math.min(cok, v)) : yok);
/** Başka telefondan gelen ayarı güvenli sınırlara çeker. */
export const yuzAyari = (a) => ({ x: say(a?.x, -4, 4, YUZ_AYAR.x), y: say(a?.y, -4, 4, YUZ_AYAR.y), o: say(a?.o, 0.5, 8, YUZ_AYAR.o), don: say(a?.don, -1, 1, 0), sac: SACLAR.includes(a?.sac) ? a.sac : YUZ_AYAR.sac });
const resimle = (k, im, W, H, a) => { const kap = Math.max(W / im.naturalWidth, H / im.naturalHeight) * a.o; k.save(); k.fillStyle = '#caa07c'; k.fillRect(0, 0, W, H); k.translate(W * (0.5 + a.x), H * (0.5 + a.y)); k.rotate(a.don); k.scale(kap, kap); k.imageSmoothingQuality = 'high'; k.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2); k.restore(); };
/** Yüz kalıbını kenarı yumuşak ovalle keser, yanaklardan ten rengini okur. */
export function yuzHazirla(kare) {
  const c = document.createElement('canvas'); c.width = YUZ.en; c.height = YUZ.boy; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(kare, 0, 0, YUZ.en, YUZ.boy);
  const ornek = []; for (const [x, y] of [[0.3, 0.57], [0.7, 0.57], [0.5, 0.52], [0.38, 0.25], [0.62, 0.25]]) { const d = g.getImageData(Math.round(x * YUZ.en) - 9, Math.round(y * YUZ.boy) - 9, 18, 18).data; const t = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let e = 0; e < 3; e++) t[e] += d[i + e]; ornek.push(t.map((v) => v / (d.length / 4))); }
  const ten = [0, 1, 2].map((e) => ornek.map((o) => o[e]).sort((a, b) => a - b)[2]); const m = document.createElement('canvas'); m.width = YUZ.en; m.height = YUZ.boy; const q = m.getContext('2d');
  q.translate(YUZ.en / 2, YUZ.boy * 0.51); q.scale(YUZ.en * 0.43, YUZ.boy * 0.475); const r = q.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#000'); r.addColorStop(0.74, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(-2, -2, 4, 4); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over';
  return { tuval: c, ten: ten.reduce((a, v) => (a << 8) | Math.round(Math.max(30, Math.min(250, v))), 0) };
}
/** Profil fotoğrafından dövüşçü yüzü. → { tuval, ten } ya da null */
export function yuzYap(foto, ayar) { return new Promise((tamam) => { if (!foto) { tamam(null); return; } const im = new Image(); im.onerror = () => tamam(null); im.onload = () => { const k = document.createElement('canvas'); k.width = YUZ.en; k.height = YUZ.boy; resimle(k.getContext('2d'), im, YUZ.en, YUZ.boy, yuzAyari(ayar)); try { tamam(yuzHazirla(k)); } catch { tamam(null); } }; im.src = foto; }); }

export const YUZ_PENCERE = `<dialog id="gd-yuz" class="gd-yuz" aria-labelledby="gd-yuz-baslik"><h3 id="gd-yuz-baslik">Yüzü kalıba oturt</h3><p class="not">Gözler üstteki, ağız alttaki çizgiye gelsin. Kaydır, iki parmakla büyüt.</p><canvas id="gd-yuz-tuval"></canvas>
<label>Büyüt<input type="range" id="gd-yuz-buyut" min="-1" max="3" step="0.01"></label><label>Eğim<input type="range" id="gd-yuz-egim" min="-40" max="40" step="1"></label>
<div id="gd-yuz-sac" role="group" aria-label="Saç rengi"></div><button type="button" class="ana" id="gd-yuz-tamam">Tamam</button><button type="button" id="gd-yuz-vazgec">Vazgeç</button></dialog>`;
/** Pencereyi açar. → yeni ayar ya da null (vazgeçildi) */
export function yuzSec(foto, ilk) {
  return new Promise((bitti) => {
    const im = new Image(); im.onerror = () => bitti(null);
    im.onload = () => {
      const p = $('gd-yuz'); if (!p) { bitti(null); return; } const c = $('gd-yuz-tuval'); const g = c.getContext('2d'); c.width = YUZ.en * 2; c.height = YUZ.boy * 2; const W = c.width; const H = c.height; const a = yuzAyari(ilk); let x = a.x * W; let y = a.y * H; let o = a.o; let don = a.don; let sc = a.sac; const pt = new Map(); const buy = $('gd-yuz-buyut'); const egim = $('gd-yuz-egim'); buy.value = Math.log2(o); egim.value = (don * 180) / Math.PI;
      const simdi = () => ({ x: x / W, y: y / H, o, don, sac: sc });
      const ciz = () => { resimle(g, im, W, H, simdi()); g.save(); g.fillStyle = 'rgba(20,18,16,.62)'; g.beginPath(); g.rect(0, 0, W, H); g.ellipse(W / 2, H * 0.51, W * 0.4, H * 0.455, 0, 0, Math.PI * 2, true); g.fill('evenodd'); g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.ellipse(W / 2, H * 0.51, W * 0.4, H * 0.455, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([14, 12]); g.lineWidth = 3; for (const [yy, u] of [[YUZ.goz, 0.36], [YUZ.agiz, 0.2]]) { g.beginPath(); g.moveTo(W * (0.5 - u), H * yy); g.lineTo(W * (0.5 + u), H * yy); g.stroke(); } g.restore(); };
      const olcek = (v, mx = 0, my = 0) => { const y0 = o; o = Math.max(0.5, Math.min(8, v)); x = mx + (x - mx) * (o / y0); y = my + (y - my) * (o / y0); buy.value = Math.log2(o); };
      const yer = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
      const bas = (e) => { c.setPointerCapture(e.pointerId); pt.set(e.pointerId, yer(e)); }; const birak = (e) => pt.delete(e.pointerId);
      const kay = (e) => { if (!pt.has(e.pointerId)) return; const e0 = [...pt.values()]; const y1 = yer(e); const eski = pt.get(e.pointerId); pt.set(e.pointerId, y1); if (pt.size === 1) { x += y1[0] - eski[0]; y += y1[1] - eski[1]; } else if (pt.size === 2) { const s = [...pt.values()]; const u = (l) => Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) || 1; const or = (l) => [(l[0][0] + l[1][0]) / 2 - W / 2, (l[0][1] + l[1][1]) / 2 - H / 2]; const [a, b] = [or(e0), or(s)]; olcek(o * (u(s) / u(e0)), b[0], b[1]); x += b[0] - a[0]; y += b[1] - a[1]; } ciz(); };
      const teker = (e) => { e.preventDefault(); olcek(o * Math.exp(-e.deltaY / 500)); ciz(); }; const kayB = () => { olcek(2 ** Number(buy.value)); ciz(); }; const kayE = () => { don = (Number(egim.value) * Math.PI) / 180; ciz(); };
      const sacCiz = () => { $('gd-yuz-sac').innerHTML = SACLAR.map((r, i) => `<button type="button" data-r="${r}" aria-pressed="${r === sc}" aria-label="Saç rengi ${i + 1}" style="--r:#${r.toString(16).padStart(6, '0')}"></button>`).join(''); }; const sacBas = (e) => { const b = e.target.closest('button'); if (b) { sc = Number(b.dataset.r); sacCiz(); } };
      const L = [[c, 'pointerdown', bas], [c, 'pointermove', kay], [c, 'pointerup', birak], [c, 'pointercancel', birak], [c, 'wheel', teker], [buy, 'input', kayB], [egim, 'input', kayE], [$('gd-yuz-sac'), 'click', sacBas]];
      const kapat = (v) => { for (const [e, b, f] of L) e.removeEventListener(b, f); $('gd-yuz-tamam').onclick = $('gd-yuz-vazgec').onclick = null; p.onclose = null; if (p.open) p.close(); bitti(v); };
      for (const [e, b, f] of L) e.addEventListener(b, f, { passive: false }); $('gd-yuz-vazgec').onclick = () => kapat(null); p.onclose = () => kapat(null); $('gd-yuz-tamam').onclick = () => kapat(yuzAyari(simdi()));
      sacCiz(); ciz(); p.showModal();
    };
    im.src = foto;
  });
}
