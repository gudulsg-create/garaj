// Garaj — grup sıralaması kutusu: puanı gönderir, herkesin en iyisini canlı gösterir.
import { onlineMumkun, dinle, yaz } from '../../platform/bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from '../../platform/online.js';
import { coinVerisi, coinDinle, simdi } from '../../platform/coin.js';
import { tekOyunBitti } from '../../platform/sonuc-kayit.js';
import { skorSirala, gonderilir } from './sira-mantik.js';
import { haftaNo, haftaSkor } from '../../platform/hafta-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bos = { gonder: () => {}, bitti: () => {}, kapat: () => {} };

const liste = (l, u, ad) => `<ol class="id-tablo">${l.map((x) => `<li${x.u === u.id ? ' class="ben" aria-current="true"' : ''}><i>${x.sira}</i>${avatarHtml(x.u, coinVerisi().uyeler[x.u]?.ad ?? '?')}<span class="id-kim">${ad(x.u)}${x.u === u.id ? ' (sen)' : ''}</span><b>${x.p.toLocaleString('tr-TR')}</b></li>`).join('')}</ol>`;

/**
 * kok içindeki .at-sira kutusunu yönetir. puanAl(): bu telefondaki en iyi puan. geldi(p): üyenin gruptaki puanı okununca çağrılır.
 * → { gonder(): puan daha iyiyse gruba yazar, bitti(puan): biten oyunu sayaca ekler ve rekoru gönderir, kapat() }
 */
export function siraKur(kok, oyun, puanAl, geldi = () => {}) {
  const kutu = kok.querySelector('.at-sira'); if (!onlineMumkun()) { kutu.remove(); return bos; }
  let kayit = null; let hafta = {}; let hafNo = null; let birakH = null; let durum = 'bekle'; let kapandi = false; let birak = null; let dinlenen = null; let yolda = 0; let son = '';
  const ciz = () => {
    if (kapandi) return; const u = aktifUye(); const l = skorSirala(kayit); const bu = haftaNo(simdi()); const hl = skorSirala(haftaSkor(hafNo === bu ? hafta : {}, kayit, oyun, bu)); const ad = (x) => esc(coinVerisi().uyeler[x]?.ad ?? (x === u?.id ? u.ad : x));
    const ic = !u ? '<p class="not">Sıralamaya girmek için <a href="#giris">giriş yap</a>.</p>' : durum === 'hata' ? '<p class="not">Sıralama şu an açılamıyor. Puanın bu telefonda saklanıyor.</p>' : durum === 'bekle' ? '<p class="not">Yükleniyor…</p>' : !l.length ? '<p class="not">Henüz puan yok. İlk sen yaz!</p>'
      : `${hl.length ? liste(hl, u, ad) : '<p class="not">Bu hafta henüz oynanmadı. İlk sen yaz!</p>'}<details><summary>Tüm zamanlar</summary>${liste(l, u, ad)}</details>`;
    if (ic !== son) { const acik = kutu.querySelector('details')?.open; son = ic; kutu.innerHTML = `<h3>Bu haftanın sıralaması</h3>${ic}`; if (acik) kutu.querySelector('details')?.setAttribute('open', ''); }
  };
  const gonder = () => {
    const u = aktifUye(); const p = puanAl(); if (!u || durum !== 'hazir' || p <= yolda || !gonderilir(kayit, u.id, p)) return;
    yolda = p; yaz(`skor/${oyun}/${u.id}`, { p, z: { '.sv': 'timestamp' } }).catch(() => { yolda = 0; });
  };
  const bagla = () => {
    const u = aktifUye(); ciz(); if (kapandi || (u?.id ?? null) === dinlenen) return; birak?.(); birak = null; birakH?.(); birakH = null; hafta = {}; dinlenen = u?.id ?? null; kayit = null; durum = 'bekle'; yolda = 0; ciz(); if (!u) return;
    const kim = u.id; const eski = () => kapandi || dinlenen !== kim;
    hafNo = haftaNo(simdi()); dinle(`haftalik/${hafNo}/${oyun}`, (v) => { if (eski()) return; hafta = v ?? {}; ciz(); }, () => {}).then((k) => { if (eski()) k(); else birakH = k; }).catch(() => { /* haftalık kayıt okunamıyorsa bu hafta kırılan rekorlar görünür */ });
    dinle(`skor/${oyun}`, (v) => { if (eski()) return; kayit = v ?? {}; durum = 'hazir'; geldi(kayit[kim]?.p ?? 0); ciz(); gonder(); }, () => { if (eski()) return; durum = 'hata'; ciz(); })
      .then((k) => { if (eski()) k(); else birak = k; }).catch(() => { if (eski()) return; durum = 'hata'; ciz(); });
  };
  const k1 = uyeDinle(bagla); const k2 = coinDinle(ciz); bagla();
  return { gonder, bitti: (p) => { tekOyunBitti(oyun, p); gonder(); }, kapat: () => { gonder(); kapandi = true; k1(); k2(); birak?.(); birakH?.(); } };
}
