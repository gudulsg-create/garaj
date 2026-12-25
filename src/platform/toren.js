import { marsKur } from './mars.js';
import { muzikVar, muzikCal, MUZIK_SURE } from './muzik.js';
import { sesCikisi, sesAcik, sesBaglami, sesDegistir, sesDinle } from './kasa-sesi.js';
import { katilanlar, turAdi } from './turnuva-mantik.js';

const sakin = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const bellekte = new Set();
function goruldu(id, oturum = false, yaz = true) {
  if (bellekte.has(id)) return true;
  try {
    const depo = oturum ? sessionStorage : localStorage;
    if (depo.getItem(id)) return true;
    if (yaz) depo.setItem(id, '1');
  } catch { /* Gizli sekmede bellekte tut. */ }
  if (yaz) bellekte.add(id);
  return false;
}

// Bir seferde tek marş. İlk dokunuş beklenirken de sayfa kapanabilir.
let sonCalan;
export function marsCal(bicim, durum = () => {}, isik = null, bekleme = 15000) {
  if (document.hidden || !sesAcik()) return () => {};
  sonCalan?.();
  let kayit, sayac, kare, hedef, olcer;
  let bitti = false;
  function dur() {
    if (bitti) return;
    bitti = true;
    if (sonCalan === dur) sonCalan = null;
    dinleme();
    document.removeEventListener('visibilitychange', gizle);
    clearTimeout(sayac);
    if (kare) cancelAnimationFrame(kare);
    isik?.style.removeProperty('--guc');
    durum(false);
    kayit?.durdur();
    setTimeout(() => { hedef?.disconnect(); olcer?.disconnect(); }, 160);
  }
  function gizle() { if (document.hidden) dur(); }
  function dene() {
    if (bitti) return;
    if (!sesAcik() || document.hidden) return dur();
    const ctx = sesBaglami();
    if (kayit || ctx?.state !== 'running') return;
    try {
      hedef = ctx.createGain();
      hedef.connect(sesCikisi());
      const bas = ctx.currentTime + 0.06;
      kayit = marsKur(ctx, hedef, { bas, bicim });
      clearTimeout(sayac);
      sayac = setTimeout(dur, (kayit.sure + 0.07) * 1000);
      if (bicim === 'mac') {
        hedef.gain.setValueAtTime(1, bas + 5);
        hedef.gain.linearRampToValueAtTime(0.32, bas + 8);
        hedef.gain.linearRampToValueAtTime(0, bas + kayit.sure);
      }
      durum(true);
      if (isik && !sakin()) {
        olcer = ctx.createAnalyser();
        olcer.fftSize = 512;
        hedef.connect(olcer);
        const d = new Float32Array(olcer.fftSize);
        let guc = 0;
        function ciz() {
          if (bitti || sakin()) return;
          olcer.getFloatTimeDomainData(d);
          let toplam = 0;
          for (const x of d) toplam += x * x;
          guc += (Math.min(1, 4.8 * Math.sqrt(toplam / d.length)) - guc) * 0.14;
          isik.style.setProperty('--guc', guc.toFixed(3));
          kare = requestAnimationFrame(ciz);
        }
        ciz();
      }
    } catch { dur(); }
  }
  const dinleme = sesDinle(dene);
  sonCalan = dur;
  document.addEventListener('visibilitychange', gizle);
  if (bicim === 'mac') sayac = setTimeout(dur, bekleme);
  dene();
  return dur;
}

function konfeti(kok) {
  if (sakin()) return;
  const kutu = document.createElement('div');
  kutu.className = 'tr-altin';
  kutu.setAttribute('aria-hidden', 'true');
  kutu.innerHTML = Array.from({ length: 56 }, (_, i) => `<i style="left:${i * 37 % 100}%;animation-delay:${i * 71 % 1800}ms;animation-duration:${2400 + i * 137 % 1750}ms"></i>`).join('');
  kok.append(kutu);
  setTimeout(() => kutu.remove(), 6100);
}

/** Sayfaya girişte iki alt köşeden patlayan konfeti; giriş kapısı açılırken bekler. Kapatma işlevi döner. */
export function patlat() {
  let kutu, bekle; const kapat = () => { clearTimeout(bekle); kutu?.remove(); };
  const basla = () => {
    if (sakin() || document.hidden) return;
    if (document.body.classList.contains('kapida')) { bekle = setTimeout(basla, 250); return; }
    kutu = document.createElement('div'); kutu.className = 'tr-patla'; kutu.setAttribute('aria-hidden', 'true');
    kutu.innerHTML = Array.from({ length: 84 }, (_, i) => { const sol = i % 2; const aci = (18 + i * 47 % 62) * Math.PI / 180; const guc = 45 + i * 29 % 55; return `<i style="${sol ? 'left' : 'right'}:-10px;--x:${((sol ? 1 : -1) * Math.cos(aci) * guc).toFixed(1)}vw;--y:${(-Math.sin(aci) * guc).toFixed(1)}vh;--d:${i * 97 % 900 - 450}deg;animation-delay:${i * 13 % 260}ms;animation-duration:${2000 + i * 61 % 1100}ms"></i>`; }).join('');
    document.body.append(kutu); bekle = setTimeout(kapat, 3600);
  };
  basla(); return kapat;
}

/** Turnuva başlarken katılan herkesin fotoğrafı ekrandan geçer, ardından “Başarılar!” yazar. Dokununca kapanır. */
export function gecit({ kisi, oyun, av, ad, bitince }) {
  const el = document.createElement('button'); const tur = Math.min(6500, 2400 + kisi.length * 380); let bitti = false;
  el.className = 'tr-takdim tr-gecit'; el.style.setProperty('--tur', `${tur}ms`);
  el.innerHTML = `<span>Garaj Şampiyonlar Ligi</span><strong>${oyun} turnuvası başlıyor</strong><span class="tr-kortej"><span>${kisi.map((u) => `<span>${av(u)}<b>${ad(u)}</b></span>`).join('')}</span></span><em>Başarılar!</em><small>Geçmek için dokun</small>`;
  const gec = () => { if (bitti) return; bitti = true; clearTimeout(sayac); document.removeEventListener('visibilitychange', gec); el.remove(); dur(); bitince(); };
  const sayac = setTimeout(gec, tur + 1900); el.onclick = gec; document.addEventListener('visibilitychange', gec); document.body.append(el); const dur = marsCal('giris'); return gec;
}

export function baslikKur(kok) {
  const baslik = kok.querySelector('.cl-bas');
  const ses = kok.querySelector('.tr-ses');
  const cal = kok.querySelector('.tr-cal');
  let dur, caliyor = false;
  // İlk dokunuş, tıklama gelmeden önce bekleyen marşı başlatabilir.
  let ilkDokunus = false;
  function dokun(e) { ilkDokunus = cal.contains(e.target) && !caliyor; }
  window.addEventListener('pointerdown', dokun, true);
  function guncelle() {
    ses.setAttribute('aria-label', sesAcik() ? 'Sesleri kapat' : 'Sesleri aç');
    ses.classList.toggle('sessiz', !sesAcik());
    cal.setAttribute('aria-label', caliyor ? 'Müziği durdur' : sesAcik() ? 'Müziği çal' : 'Sesleri aç ve müziği çal');
    baslik.classList.toggle('tr-caliyor', caliyor);
  }
  function baslat(bicim) {
    dur = marsCal(bicim, (aktif) => {
      caliyor = aktif;
      if (aktif && bicim === 'tam') goruldu('garaj-mars', true);
      guncelle();
    }, baslik);
  }
  ses.onclick = () => { sesDegistir(); };
  cal.onclick = () => {
    if (caliyor && ilkDokunus) { ilkDokunus = false; return; }
    ilkDokunus = false;
    if (caliyor) return dur();
    if (!sesAcik()) sesDegistir();
    if (muzikVar()) muzikAc(); else baslat('tam');
  };
  // Seçilen müzik görünür bir YouTube oynatıcısında çalar; ■ ya da videonun sonu kapatır.
  function muzikAc() {
    dur?.(); const yer = document.createElement('div'); yer.className = 'tr-muzik'; baslik.after(yer);
    const birak = muzikCal(yer, (d) => { if (d === 'bitti') dur(); });
    dur = () => { birak(); yer.remove(); if (dur === kapa) dur = null; caliyor = false; guncelle(); }; const kapa = dur;
    caliyor = true; guncelle();
  }
  const dinleme = sesDinle(guncelle);
  guncelle();
  const konfetiKapat = patlat();
  if (!muzikVar() && !goruldu('garaj-mars', true, false)) baslat('tam');
  return {
    kutla(no, oyun) {
      if (document.hidden || goruldu(`garaj-zafer-${no}-${oyun}`)) return;
      konfeti(baslik);
      baslat('zafer');
    },
    kapat() { window.removeEventListener('pointerdown', dokun, true); dinleme(); konfetiKapat(); dur?.(); },
  };
}

export function takdim({ id, m, d, kim, uye, yas, av, ad, oyun }) {
  if (!m.tur || !m.basla || !kim.some((x) => x.u === uye) || document.hidden || !Number.isFinite(yas) || yas < 0 || yas >= 15000 || m.sonuc || kim.length !== 2) return;
  const [no, , r] = m.tur.split('-');
  // Kayıtlar masadan sonra gelebilir. Sonraki çizimde yeniden bak.
  if (!d.turnuva?.[no]?.[m.oyun] || goruldu('garaj-takdim-' + id)) return;
  const R = Math.ceil(Math.log2(katilanlar(Number(no), m.oyun, d.turnuva).length));
  const kisi = ({ u }) => `<span>${av(u)}<b>${ad(u)}</b></span>`;
  const muzik = muzikVar() && sesAcik();
  const el = document.createElement(muzik ? 'div' : 'button');
  el.className = 'tr-takdim';
  el.innerHTML = `<span>Garaj Şampiyonlar Ligi</span><strong>${oyun} · ${turAdi(Number(r), R)}</strong><span class="tr-ikili">${kisi(kim[0])}<em>VS</em>${kisi(kim[1])}</span><small>Geçmek için dokun</small>`;
  let birak; const gec = () => { el.remove(); clearTimeout(sayac); birak?.(); document.removeEventListener('visibilitychange', gec); };
  let sayac = setTimeout(gec, 5600);
  el.onclick = gec;
  document.addEventListener('visibilitychange', gec);
  document.body.append(el);
  const mars = () => marsCal('mac', undefined, null, 15000 - yas);
  if (!muzik) { const dur = mars(); return () => { gec(); dur(); }; }
  let dur; const yer = document.createElement('div'); yer.className = 'tr-muzik'; el.insertBefore(yer, el.lastElementChild);
  birak = muzikCal(yer, (d) => {
    if (d === 'bitti') { gec(); return; } clearTimeout(sayac);
    if (d === 'caliyor') sayac = setTimeout(gec, MUZIK_SURE); else { birak(); yer.remove(); dur = mars(); sayac = setTimeout(gec, 3500); } // telefon kendiliğinden çaldırmadı
  }, 4000);
  return () => { gec(); dur?.(); };
}
