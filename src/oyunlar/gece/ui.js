// Garaj — Gece Postası: ortak uçuş panelinin 3B gece şehri. Kurallar Yüksek İrtifa ile aynıdır, turları ayrıdır.
import { rota, EN_COK_KAFA } from './gece.js';
import { sahneKur } from './sahne.js';
import { sesKur } from './ses.js';
import { ucusPaneli, katYaz } from '../ucus/panel.js';
import { aktifUye, fotoAl } from '../../platform/online.js';

function gorsel(alan) {
  alan.innerHTML = '<canvas aria-label="Gece Postası uçuşu"></canvas><button type="button" class="gp-ses" aria-label="Ses"></button><p class="gp-duyuru" role="status"></p>';
  const c = alan.querySelector('canvas'); const dugme = alan.querySelector('.gp-ses'); const duyuru = alan.querySelector('.gp-duyuru'); const ses = sesKur();
  let son = performance.now(); let sars = 0; let duyuruSaat = 0; let sonAd = ''; let sonTur = 0;
  const s = { tohum: 0, t: 0, x: 0, y: 0, vy: 0, aci: 0, v: 0, durum: 'bekle', bolgeler: new Map() }; let sahne = null; try { sahne = sahneKur(c); } catch (e) { console.error(e); }
  if (!sahne) c.replaceWith(Object.assign(document.createElement('p'), { className: 'gp-yok', textContent: '3B görüntü için tarayıcında WebGL 2 gerekiyor. Oyun görüntüsüz de oynanır.' }));
  const sesYaz = () => { dugme.setAttribute('aria-pressed', String(ses.acik())); dugme.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM${ses.acik() ? '16.500 9q2 3 0 6m3-9q4 6 0 12' : '17 9l5 6m0-6l-5 6'}"/></svg>`; }; sesYaz();
  const ilkDokunus = () => ses.baslat(); document.addEventListener('pointerdown', ilkDokunus, { once: true }); dugme.addEventListener('click', () => { ses.degistir(); sesYaz(); });
  const duyur = (m, sn = 2.4) => { duyuru.textContent = m; duyuru.classList.add('acik'); duyuruSaat = sn; };
  // ---------- yolcu kafaları: hepsi tek dokuda, 8×4 gözde ----------
  const SUT = 8; const SAT = 4; const GOZ = 128; const pafta = document.createElement('canvas'); pafta.width = SUT * GOZ; pafta.height = SAT * GOZ; const q = pafta.getContext('2d'); const resim = new Map(); const goz = new Map(); let kafalar = []; let imza = ''; let kirli = true; let binen = [];
  const doku = (i) => [(i % SUT) / SUT, Math.floor(i / SUT) / SAT, 1 / SUT, 1 / SAT];
  const kafaCiz = (i, y) => {
    const X = (i % SUT) * GOZ; const Y = Math.floor(i / SUT) * GOZ; const f = fotoAl(y.uye); let im = resim.get(f); if (f && !im) { im = new Image(); im.onload = () => { kirli = true; }; im.src = f; resim.set(f, im); } const h = [...y.uye].reduce((a, c_) => (a * 31 + c_.charCodeAt(0)) >>> 0, 7);
    q.fillStyle = ['#ffd23f', '#7fe0c8', '#ffb3a3', '#b9b0ff', '#ffc98a', '#9ed4ff'][h % 6]; q.fillRect(X, Y, GOZ, GOZ); if (f && im.complete && im.naturalWidth) { q.drawImage(im, X, Y, GOZ, GOZ); return; }
    q.fillStyle = '#1b1d36'; q.font = '800 74px Manrope,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText((y.ad || '?').trim().charAt(0).toLocaleUpperCase('tr'), X + GOZ / 2, Y + GOZ / 2 + 5);
  };
  const kafaYenile = () => { // uçakta kimse yokken pilot koltuğunda sen oturursun
    const u = aktifUye(); const l = binen.length ? binen.slice(0, EN_COK_KAFA) : [{ uye: u?.id ?? 'garaj', ad: u?.ad ?? 'Garaj', ben: true }]; const yeni = `${sonTur}|${l.map((y) => `${y.uye}${y.indi ? '-' : ''}${fotoAl(y.uye)?.length ?? 0}`).join()}`; if (yeni === imza && !kirli) return; imza = yeni; kirli = false; goz.clear();
    kafalar = l.map((y, i) => { goz.set(y.uye, i); kafaCiz(i, y); return { id: y.uye, doku: doku(i), ben: y.ben, indi: y.indi }; }); sahne.yuz(pafta); sahne.kafa(kafalar);
  };
  return {
    kare(d) {
      const t = performance.now(); const ham = Math.max(0, t - son); son = t; const dt = Math.min(0.05, ham / 1000); s.t += dt; if (duyuruSaat > 0 && (duyuruSaat -= dt) <= 0) duyuru.classList.remove('acik'); sars = Math.max(0, sars - dt * 1.3);
      if (d.n !== sonTur) { sonTur = d.n; s.tohum = d.n; s.bolgeler = new Map(); } const eskiY = s.y; const r = rota(d.ms); Object.assign(s, r); s.vy = dt > 0 && r.durum === 'ucus' ? Math.max(-20, Math.min(20, (r.y - eskiY) / dt)) : 0; if (d.ad === 'bitti') s.durum = 'dustu';
      if (d.ad !== sonAd) {
        if (d.ad === 'kos' && sonAd) ses.cal('kos'); if (d.ad === 'havada' && sonAd === 'kos') ses.cal('kalk');
        if (d.ad === 'bitti' && sonAd === 'havada') { sars = 1; ses.cal('kaza'); sahne?.serp(s.x, s.y + 2, 0, 80, 34, [1, 0.5, 0.18], 1.6, 9, 14); sahne?.serp(s.x, s.y + 2, 0, 50, 18, [1, 0.8, 0.4], 1.1, 6, 8); } sonAd = d.ad;
      }
      ses.motor(document.hidden || d.ad === 'bitti' ? 0 : r.durum === 'bekle' ? 0.2 : r.durum === 'kos' ? 1 : 0.7, r.v); if (!sahne) return; sahne.olc(ham); kafaYenile(); sahne.kare(s, dt, r.durum !== 'bekle', sars);
    },
    /** l: bu uçuşa binenler, biniş sırasıyla: [{uye, ad, ben, indi}]. indi: bütün girişleri bitti ve coin aldı, uçaktan atlar. */
    yolcu(l) { for (const y of l) { const once = binen.find((x) => x.uye === y.uye); const i = goz.get(y.uye); if (y.indi && once && !once.indi && sonAd === 'havada' && i !== undefined) sahne?.atla(s.x, s.y, { id: y.uye, doku: doku(i), ben: y.ben }, i); } binen = l; },
    alindi(y, ben) {
      const atladi = binen.find((x) => x.uye === y.uye)?.indi; if (!atladi) sahne?.birak(s.x, s.y); // öbür girişi uçuyorsa kendisi kalır, kolisi iner
      if (ben) { ses.cal('kusursuz'); duyur(`${katYaz(y.kat)} · +${y.odeme.toLocaleString('tr-TR')} coin`, 3); } else { ses.cal('koli'); duyur(`${y.ad.split(' ')[0]} ${katYaz(y.kat)} ${atladi ? 'atladı' : 'aldı'}`, 1.5); }
    },
    kapat() { document.removeEventListener('pointerdown', ilkDokunus); ses.kapat(); sahne?.kapat(); },
  };
}

export function baslat(kok, { anaSayfa }) { return ucusPaneli(kok, { o: 'gp', ad: 'Gece Postası', anaSayfa, gorsel, not: 'Posta uçağı garajdan kalkar, yükseldikçe kargon değerlenir. Alınca kolin fenerle aşağı süzülür.' }); }
