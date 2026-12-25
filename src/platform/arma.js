// Garaj — kulüp armaları. Resim TFF'nin kendi sitesinden gösterilir, projede saklanmaz; açılmazsa kulübün baş harfleri kalır.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KOK = 'https://fys.tff.org/TFFUploadFolder/KulupLogolari/';
/** TFF kulüp numarası → [logo dosyası, adında geçen ayırt edici kelime] */
const KULUP = {
  3604: ['000162', 'galatasaray'], 3592: ['000150', 'fenerbahce'], 3590: ['000148', 'besiktas'], 3596: ['000154', 'trabzonspor'], 3672: ['000251', 'gaziantep'], 39: ['000038', 'kasimpasa'],
  51: ['000050', 'alanyaspor'], 3631: ['000189', 'rizespor'], 3678: ['000258', 'amed'], 3688: ['000269', 'goztepe'], 3600: ['000158', 'konyaspor'], 3610: ['000168', 'eyupspor'],
  3665: ['000240', 'basaksehir'], 4123: ['010491', 'erzurumspor'], 3606: ['000164', 'genclerbirligi'], 3199: ['015282', 'corum'], 3597: ['000155', 'samsunspor'], 132: ['000134', 'kocaelispor'],
};
const sade = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
/** Takımın logo adresi; id yoksa (form listesi) adından bulunur, bilinmeyen kulüpte null. */
export function armaAdresi({ id, ad }) { const a = sade(ad); const k = KULUP[id] ?? Object.values(KULUP).find(([, x]) => a.includes(x)); return k ? `${KOK}${k[0]}_120x120.png` : null; }
export const basHarf = (ad) => String(ad ?? '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toLocaleUpperCase('tr')).join('') || '?';
/** Kalın kenarlı 3B madalyon içinde arma. ad: ekranda görünen kısa ad. */
export function armaHtml(takim, ad, ek = '') { const u = armaAdresi(takim); return `<span class="arma ${ek}" aria-hidden="true"><b>${esc(basHarf(ad))}</b>${u ? `<img src="${u}" alt="" decoding="async" referrerpolicy="no-referrer" onload="this.parentNode.classList.add('dolu')" onerror="this.remove()">` : ''}</span>`; }
