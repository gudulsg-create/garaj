// Garaj — "Herkesi çağır" kartı: her sayfada alttan çıkar; oyun oynanırken gösterilmez.
import { dinle } from './bulut.js';
import { cagriGoster, oyundaMi } from './lobi-mantik.js';
import { avatarHtml, uyeDinle, aktifUye, ONLINE_OYUNLAR } from './online.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oyunAdi = (id) => ONLINE_OYUNLAR.find((o) => o.id === id)?.ad ?? 'oyun';
const gecilenler = () => { try { return new Set(JSON.parse(sessionStorage.getItem('garaj-gecilen') || '[]')); } catch { return new Set(); } };
let kuruldu = false;

export function cagriKatmani() {
  if (kuruldu) return;
  kuruldu = true;
  const $k = document.createElement('div');
  $k.className = 'cagri-katman';
  $k.setAttribute('aria-live', 'polite');
  document.body.appendChild($k);
  let cagrilar = null; let gosterilen = '';
  const ciz = () => {
    const uye = aktifUye();
    const buradaki = location.hash.replace(/^#oda\//, '').toUpperCase();
    const oyunda = oyundaMi({ sayfa: document.body.dataset.sayfa, oyunKabi: document.querySelector('.ok-oyun') });
    const liste = uye ? cagriGoster(cagrilar, { simdi: Date.now(), benId: uye.id, gecilenler: gecilenler(), oyunda }).filter((c) => c.kod !== buradaki).slice(0, 2) : [];
    const imza = liste.map((c) => `${c.kod}:${c.zaman}`).join(',');
    if (imza === gosterilen) return; // aynı kartlar: yeniden çizme, animasyon tekrar oynamasın
    gosterilen = imza;
    $k.innerHTML = liste.map((c) => `<div class="cagri-kart" role="alertdialog" aria-label="Oyun çağrısı">${avatarHtml(c.kimden, c.ad)}<p><b>${esc(c.ad)}</b> ${esc(oyunAdi(c.oyun))} açtı</p><button class="ana" data-katil="${esc(c.kod)}">Katıl</button><button class="kucuk" data-gec="${esc(c.kod)}">Geç</button></div>`).join('');
  };
  $k.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const kod = b.dataset.katil || b.dataset.gec;
    const g = gecilenler(); g.add(kod); sessionStorage.setItem('garaj-gecilen', JSON.stringify([...g]));
    if (b.dataset.katil) location.hash = `#oda/${kod}`;
    ciz();
  });
  dinle('cagrilar', (v) => { cagrilar = v; ciz(); }).catch(() => {});
  uyeDinle(() => ciz());
  window.addEventListener('hashchange', () => setTimeout(ciz, 50));
  new MutationObserver(() => ciz()).observe(document.getElementById('app'), { childList: true, subtree: true }); // oyun başlayınca hemen gizlensin
  setInterval(ciz, 5000); // süresi dolan kartlar kalksın
}
