// Garaj — Gece Postası ekranı: 3B sahne, göstergeler, yan kesit radar, ses ve kontroller.
import { ARALIK, PIST, YAKIT, geceKur, geceAdim, kat, bolge, pistNo, pistte, pisteKalan, zeplinYer } from './gece.js';
import { sahneKur } from './sahne.js';
import { sesKur } from './ses.js';
import { cerceve, perde, kafa, rekorAl, rekorYaz, sayi } from '../atari/sahne.js';
import { siraKur } from '../atari/sira.js';

const NEDEN = { bina: 'Binaya çarptın.', zeplin: 'Zepline çarptın.', sokak: 'Pistin dışına indin.', pist: 'Pist bitti.', sert: 'Çok sert indin. Yere yaklaşınca kısa dokunuşlarla burnu kaldır.', yakit: 'Yakıtın bitti.' };

export function baslat(kok) {
  let rekor = rekorAl('gece'); let s = geceKur(Math.floor(Math.random() * 1e9)); let basili = false; let basladi = false; let sars = 0; let duyuruSaat = 0; let bitis = 0; let dur = false; let no = 0; const yuz = kafa(); let yuzSon = null; let yuzZaman = -9; let ipucu = 0;
  kok.innerHTML = cerceve('Gece Postası', '<span>Teslim edilen<b data-toplam>0</b></span><span>Kargodaki<b data-kargo>0</b></span><span>Rekor<b data-rekor>0</b></span>', `<div class="at-alan gp-alan"><canvas aria-label="Gece Postası oyun alanı"></canvas>
    <div class="gp-ust"><canvas class="gp-radar" width="640" height="112" aria-hidden="true"></canvas><button type="button" class="gp-ses" aria-pressed="true" aria-label="Ses"></button></div>
    <div class="gp-kat"><b>×1</b><span>0 m</span></div><p class="gp-duyuru" role="status"></p>
    <div class="gp-alt"><span class="gp-yol"></span><span class="gp-yakit"><i></i></span></div><div class="at-perde"></div></div>`, 'Basılı tut: yüksel. Bırak: süzül. Çatısı pembe neonlu binalara ve zeplinlere çarpma, fenerli kolileri topla. Yüksekten uçtukça kargon daha çok puan eder ama puan ancak ışıklı piste inince senin olur. Yalnız puan var, coin yok.');
  const alan = kok.querySelector('.gp-alan'); const c = alan.querySelector('canvas'); const al = (q) => kok.querySelector(q); const yaz = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  const E = { toplam: al('b[data-toplam]'), kargo: al('b[data-kargo]'), rekor: al('b[data-rekor]'), kat: al('.gp-kat b'), y: al('.gp-kat span'), yol: al('.gp-yol'), yakit: al('.gp-yakit i'), duyuru: al('.gp-duyuru'), ses: al('.gp-ses') }; E.rekor.textContent = sayi(rekor);
  let sahne = null; try { sahne = sahneKur(c); } catch (e) { console.error(e); }
  if (!sahne) { perde(kok, '3B açılamadı', 'Bu oyun için tarayıcında WebGL 2 gerekiyor. Tarayıcını güncelleyip yeniden dene.', []); return () => {}; }
  const sira = siraKur(kok, 'gece', () => rekorAl('gece'), (p) => { rekorYaz('gece', p); rekor = rekorAl('gece'); E.rekor.textContent = sayi(rekor); }); const ses = sesKur(); const sesYaz = () => { E.ses.setAttribute('aria-pressed', String(ses.acik())); E.ses.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM${ses.acik() ? '16.500 9q2 3 0 6m3-9q4 6 0 12' : '17 9l5 6m0-6l-5 6'}"/></svg>`; }; sesYaz();
  const duyur = (m, sn = 2.2) => { E.duyuru.textContent = m; E.duyuru.classList.add('acik'); duyuruSaat = sn; };
  perde(kok, 'Postan hazır', 'Basılı tut, garajdan kalk. Pembe neonlu çatıların üstünden uç, ışıklı piste yumuşakça in.', [['basla', 'Kalkışa geç']]);

  const olay = (o) => {
    if (o.t === 'kos') { ses.cal('kos'); if (!s.teslim) duyur('Basılı tutmaya devam et'); }
    if (o.t === 'kalkti') { ses.cal('kalk'); if (!s.teslim) { duyur('Bırakınca süzülürsün'); ipucu = 1; } }
    if (o.t === 'koli') { ses.cal('koli'); duyur(`+${o.p} koli`, 1.1); sahne.serp(o.x, o.y + 3, 0, 26, 20, [1, 0.66, 0.28], 0.9, 5); }
    if (o.t === 'indi') { sahne.serp(s.x + 2, 0.4, 1.5, 14, 7, [0.55, 0.55, 0.65], 0.5, 4); ses.cal(o.kusursuz ? 'kusursuz' : 'in'); if (o.yeni) { duyur(o.kusursuz ? `Kusursuz iniş! +${sayi(o.p)}` : `Teslim edildi, +${sayi(o.p)}`, 2.8); if (o.kusursuz) for (let i = 0; i < 4; i++) sahne.serp(s.x + 25 + i * 14, 16 + i * 4, -7, 24, 17, [[1, 0.75, 0.3], [0.35, 0.95, 0.9], [1, 0.4, 0.5], [0.7, 0.55, 1]][i], 1.4, 5, 9); } else duyur('Aynı pist, teslimat sayılmaz'); }
    if (o.t === 'dustu') { sars = 1; ses.cal('kaza'); sahne.serp(s.x, s.y + 2, 0, 70, 34, [1, 0.5, 0.18], 1.5, 9, 14); sahne.serp(s.x, s.y + 2, 0, 40, 18, [1, 0.8, 0.4], 1, 6, 8); try { navigator.vibrate?.(120); } catch { /* yok say */ } bitis = 1.5; }
  };
  const bitti = () => { const yeni = rekorYaz('gece', s.toplam); rekor = rekorAl('gece'); E.rekor.textContent = sayi(rekor); sira.gonder(); perde(kok, yeni ? 'Yeni rekor!' : 'Sefer bitti', `${NEDEN[s.neden]} ${s.teslim} teslimat, ${sayi(s.toplam)} puan.${s.kargo >= 1 ? ` Kargodaki ${sayi(Math.floor(s.kargo))} puan gitti.` : ''}`, [['basla', 'Yeniden uç']]); };
  const basla = () => { if (s.durum === 'dustu') s = geceKur(Math.floor(Math.random() * 1e9)); basladi = true; basili = false; bitis = 0; perde(kok); ses.baslat(); duyur('Kalkmak için basılı tut', 4); };

  // ---------- yan kesit radar: önündeki 1000 metre ----------
  const R = al('.gp-radar'); const g = R.getContext('2d');
  const radar = () => {
    const W = 640; const H = 112; const ox = (x) => 40 + (x - s.x) * 0.6; const oy = (y) => H - 14 - y * 0.44; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(9,12,34,.66)'; g.beginPath(); g.roundRect(0, 0, W, H, 18); g.fill(); g.save(); g.clip(); const n = pistNo(s.x);
    for (const i of [n - 1, n, n + 1]) { const b = bolge(s, i); if (!b) continue; g.fillStyle = '#7f88c9'; for (const q of b.bina) { const x = ox(q.x); if (x < W && x > -30) g.fillRect(x, oy(q.h), q.w * 0.6, H); } g.fillStyle = '#46e6a0'; g.fillRect(ox(i * ARALIK), oy(0) - 1, PIST * 0.6, 7); g.fillStyle = '#ffb052'; for (const k of b.koli) if (!k.alindi) { g.beginPath(); g.arc(ox(k.x), oy(k.y), 4.5, 0, 7); g.fill(); } g.fillStyle = '#ff6a5c'; for (const z of b.zeplin) { const p = zeplinYer(z, s.t); g.beginPath(); g.ellipse(ox(p.x), oy(p.y), 13, 6, 0, 0, 7); g.fill(); } }
    g.translate(ox(s.x), oy(s.y + 2)); g.rotate(-s.aci); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, -7); g.lineTo(-5, 0); g.lineTo(-9, 7); g.closePath(); g.fill(); g.restore();
  };
  const goster = () => {
    yaz(E.toplam, sayi(s.toplam)); yaz(E.kargo, sayi(Math.floor(s.kargo))); yaz(E.kat, `×${String(kat(s.y)).replace('.', ',')}`); yaz(E.y, `${Math.round(s.y)} m`); const k = s.yakit / YAKIT; E.yakit.style.transform = `scaleX(${k})`; E.yakit.parentNode.classList.toggle('az', k < 0.28);
    const ustunde = pistte(s.x); const m = pisteKalan(s); yaz(E.yol, s.durum === 'dustu' ? 'Kaza' : s.durum !== 'ucus' ? (s.teslim ? `${s.teslim}. teslimat tamam` : 'Garaj') : ustunde && s.x - (s.kalkisX ?? 0) > PIST ? 'Pist altında, in!' : `Piste ${Math.round(m / 10) * 10} m`); E.yol.classList.toggle('yakin', s.durum === 'ucus' && (m < 420 || (ustunde && s.x - (s.kalkisX ?? 0) > PIST)));
    if (ipucu === 1 && s.teslim === 0 && s.durum === 'ucus' && m < 430) { ipucu = 2; duyur('Alçalmaya başla', 2.6); } if (ipucu === 2 && s.durum === 'ucus' && s.y < 16 && pistte(s.x)) { ipucu = 3; duyur('Kısa dokunuşlarla yumuşat', 2); }
  };

  const DT = 1 / 120; let son = performance.now(); let birikim = 0;
  const kare = (t) => {
    if (dur) return; no = requestAnimationFrame(kare); const ham = Math.max(0, t - son); son = t; const dt = Math.min(0.05, ham / 1000); if (basladi) sahne.olc(ham); birikim += dt;
    while (birikim >= DT) { birikim -= DT; if (basladi) geceAdim(s, DT, basili); else s.t += DT; if (s.durum === 'dustu') s.t += DT; } for (const o of s.olay.splice(0)) olay(o);
    if (t - yuzZaman > 1500) { yuzZaman = t; const f = yuz.foto(); const ad = f ?? 'harf'; if (ad !== yuzSon) { const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'); const bas = () => { q.setTransform(1, 0, 0, 1, 64, 64); q.fillStyle = '#ffd23f'; q.fillRect(-64, -64, 128, 128); yuz.ciz(q, 60); if (!dur) sahne.yuz(k); }; bas(); if (f) setTimeout(bas, 250); yuzSon = ad; } }
    sars = Math.max(0, sars - dt * 1.3); if (duyuruSaat > 0 && (duyuruSaat -= dt) <= 0) E.duyuru.classList.remove('acik'); if (bitis > 0 && (bitis -= dt) <= 0) bitti();
    sahne.kare(s, dt, basili, sars); radar(); goster(); ses.motor(s.durum === 'dustu' || !basladi ? 0 : s.yakit <= 0 ? 0.05 : s.durum === 'bekle' ? 0.25 : basili ? 1 : 0.55, s.v);
  };
  no = requestAnimationFrame(kare);

  const bas = (e) => { if (e.target.closest?.('button,.at-perde')) return; e.preventDefault(); basili = true; }; const birak = () => { basili = false; };
  alan.addEventListener('pointerdown', bas); window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak); window.addEventListener('blur', birak); alan.addEventListener('contextmenu', (e) => e.preventDefault());
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); if (e.target.closest('.gp-ses')) { ses.degistir(); sesYaz(); } });
  const tus = (e) => { if ((e.code !== 'Space' && e.code !== 'ArrowUp') || e.target.closest?.('a,button')) return; e.preventDefault(); if (e.type === 'keyup') { basili = false; return; } if (e.repeat) return; if (!kok.querySelector('.at-perde').hidden) basla(); else basili = true; };
  const gizle = () => { if (document.hidden) { basili = false; ses.motor(0, 0); } }; document.addEventListener('keydown', tus); document.addEventListener('keyup', tus); document.addEventListener('visibilitychange', gizle);
  return () => { dur = true; cancelAnimationFrame(no); window.removeEventListener('pointerup', birak); window.removeEventListener('pointercancel', birak); window.removeEventListener('blur', birak); document.removeEventListener('keydown', tus); document.removeEventListener('keyup', tus); document.removeEventListener('visibilitychange', gizle); ses.kapat(); sira.kapat(); sahne.kapat(); };
}
