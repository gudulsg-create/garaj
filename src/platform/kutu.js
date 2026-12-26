// Garaj — ana sayfanın en altındaki duygu, dilek ve şikâyet kutusu. Notları uygulamada kimse okuyamaz; yönetici veri tabanından okur.
import { yaz } from './bulut.js';
import { TURLER, NOT_SINIR, notKaydi, notKimligi } from './kutu-mantik.js';
import { sahneBagla } from '../parti/bagla.js';
import { KUTU } from '../parti/kutu-uc.js';
import { efekt } from './efekt.js';

const taslak = { tur: 'dilek', metin: '' }; // ana sayfa yeniden çizilince yazılan kaybolmasın
/** Bölümü kurar; dönen işlev kapatır. */
export function kutuKur(kok, uyeId) {
  kok.innerHTML = `<h3>Duygu, dilek, şikâyet kutusu</h3><form class="kt-form">
    <div class="kt-tur" role="radiogroup" aria-label="Notun türü">${Object.entries(TURLER).map(([k, t]) => `<label class="kt-${k}"><input type="radio" name="kt-tur" value="${k}"${k === taslak.tur ? ' checked' : ''}><span>${t.ad}</span></label>`).join('')}</div>
    <textarea maxlength="${NOT_SINIR}" rows="4" aria-label="Notun"></textarea>
    <div class="kt-alt"><small>Adınla yöneticiye gider, grupta görünmez.</small><button type="submit" class="dugme">Kutuya at</button></div><p class="not" role="status"></p></form>`;
  const form = kok.querySelector('form'); const alan = kok.querySelector('textarea'); const tus = kok.querySelector('[type=submit]'); const bilgi = kok.querySelector('[role=status]'); let no = 0; let atilan = null; let gidiyor = false; let kapandi = false;
  const uc = sahneBagla(kok, form, KUTU, () => alan.focus());
  const goster = () => { alan.placeholder = TURLER[taslak.tur].ornek; tus.disabled = gidiyor || !alan.value.trim(); uc?.goster({ tur: TURLER[taslak.tur], metin: taslak.metin.trim(), no, atilan }); };
  alan.value = taslak.metin; alan.addEventListener('input', () => { taslak.metin = alan.value; bilgi.textContent = ''; goster(); });
  form.addEventListener('change', (e) => { if (e.target.name === 'kt-tur') { taslak.tur = e.target.value; efekt('tik'); goster(); } });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const kayit = notKaydi(uyeId, taslak.tur, alan.value, { '.sv': 'timestamp' }); if (!kayit || gidiyor) return;
    gidiyor = true; alan.readOnly = true; bilgi.textContent = 'Gönderiliyor…'; goster(); const saat = setTimeout(() => { if (!kapandi) bilgi.textContent = 'Bağlantı yavaş. Sayfayı kapatma, internet gelince gidecek.'; }, 8000);
    try { await yaz(`kutu/${notKimligi(Date.now())}`, kayit); taslak.metin = ''; atilan = { tur: TURLER[kayit.t], metin: kayit.m }; no++; if (!kapandi) { alan.value = ''; bilgi.textContent = 'Notun kutuda. Teşekkürler.'; efekt('sayfa'); setTimeout(() => { if (!kapandi) efekt('tak'); }, 950); } } catch { if (!kapandi) bilgi.textContent = 'Gönderilemedi. Yazdığın duruyor, birazdan yeniden dene.'; }
    clearTimeout(saat); gidiyor = false; if (!kapandi) { alan.readOnly = false; goster(); }
  });
  goster(); return () => { kapandi = true; uc?.kapat(); };
}
