// Garaj — Gece Postası: ortak uçuş panelinin 3B gece şehri. Kurallar Yüksek İrtifa ile aynıdır, turları ayrıdır.
import { rota } from './gece.js';
import { sahneKur } from './sahne.js';
import { sesKur } from './ses.js';
import { ucusPaneli, katYaz } from '../ucus/panel.js';
import { kafa } from '../atari/sahne.js';

function gorsel(alan) {
  alan.innerHTML = '<canvas aria-label="Gece Postası uçuşu"></canvas><button type="button" class="gp-ses" aria-label="Ses"></button><p class="gp-duyuru" role="status"></p>';
  const c = alan.querySelector('canvas'); const dugme = alan.querySelector('.gp-ses'); const duyuru = alan.querySelector('.gp-duyuru'); const ses = sesKur(); const yuz = kafa();
  let yuzSon = null; let yuzZaman = -9e9; let son = performance.now(); let sars = 0; let duyuruSaat = 0; let sonAd = ''; let sonTur = 0; let saat = 0;
  const s = { tohum: 0, t: 0, x: 0, y: 0, vy: 0, aci: 0, v: 0, durum: 'bekle', bolgeler: new Map() }; let sahne = null; try { sahne = sahneKur(c); } catch (e) { console.error(e); }
  if (!sahne) c.replaceWith(Object.assign(document.createElement('p'), { className: 'gp-yok', textContent: '3B görüntü için tarayıcında WebGL 2 gerekiyor. Oyun görüntüsüz de oynanır.' }));
  const sesYaz = () => { dugme.setAttribute('aria-pressed', String(ses.acik())); dugme.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM${ses.acik() ? '16.500 9q2 3 0 6m3-9q4 6 0 12' : '17 9l5 6m0-6l-5 6'}"/></svg>`; }; sesYaz();
  const ilkDokunus = () => ses.baslat(); document.addEventListener('pointerdown', ilkDokunus, { once: true }); dugme.addEventListener('click', () => { ses.degistir(); sesYaz(); });
  const duyur = (m, sn = 2.4) => { duyuru.textContent = m; duyuru.classList.add('acik'); duyuruSaat = sn; };
  const yuzCiz = (t) => { // profil fotoğrafı oyun açıldıktan sonra da gelebilir
    if (t - yuzZaman < 1500) return; yuzZaman = t; const f = yuz.foto(); const ad = f ?? 'harf'; if (ad === yuzSon) return; yuzSon = ad; const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d');
    const bas = () => { q.setTransform(1, 0, 0, 1, 64, 64); q.fillStyle = '#ffd23f'; q.fillRect(-64, -64, 128, 128); yuz.ciz(q, 60); sahne.yuz(k); }; bas(); if (f) saat = setTimeout(bas, 250);
  };
  return {
    kare(d) {
      const t = performance.now(); const ham = Math.max(0, t - son); son = t; const dt = Math.min(0.05, ham / 1000); s.t += dt; if (duyuruSaat > 0 && (duyuruSaat -= dt) <= 0) duyuru.classList.remove('acik'); sars = Math.max(0, sars - dt * 1.3);
      if (d.n !== sonTur) { sonTur = d.n; s.tohum = d.n; s.bolgeler = new Map(); } const eskiY = s.y; const r = rota(d.ms); Object.assign(s, r); s.vy = dt > 0 && r.durum === 'ucus' ? Math.max(-20, Math.min(20, (r.y - eskiY) / dt)) : 0; if (d.ad === 'bitti') s.durum = 'dustu';
      if (d.ad !== sonAd) {
        if (d.ad === 'kos' && sonAd) ses.cal('kos'); if (d.ad === 'havada' && sonAd === 'kos') ses.cal('kalk');
        if (d.ad === 'bitti' && sonAd === 'havada') { sars = 1; ses.cal('kaza'); sahne?.serp(s.x, s.y + 2, 0, 80, 34, [1, 0.5, 0.18], 1.6, 9, 14); sahne?.serp(s.x, s.y + 2, 0, 50, 18, [1, 0.8, 0.4], 1.1, 6, 8); } sonAd = d.ad;
      }
      ses.motor(document.hidden || d.ad === 'bitti' ? 0 : r.durum === 'bekle' ? 0.2 : r.durum === 'kos' ? 1 : 0.7, r.v); if (!sahne) return; sahne.olc(ham); yuzCiz(t); sahne.kare(s, dt, r.durum !== 'bekle', sars);
    },
    alindi(y, ben) { sahne?.birak(s.x, s.y); if (ben) { ses.cal('kusursuz'); duyur(`${katYaz(y.kat)} · +${y.odeme.toLocaleString('tr-TR')} coin`, 3); } else { ses.cal('koli'); duyur(`${y.ad.split(' ')[0]} ${katYaz(y.kat)} aldı`, 1.5); } },
    kapat() { clearTimeout(saat); document.removeEventListener('pointerdown', ilkDokunus); ses.kapat(); sahne?.kapat(); },
  };
}

export function baslat(kok, { anaSayfa }) { return ucusPaneli(kok, { o: 'gp', ad: 'Gece Postası', anaSayfa, gorsel, not: 'Posta uçağı garajdan kalkar, yükseldikçe kargon değerlenir. Alınca kolin fenerle aşağı süzülür.' }); }
