// Garaj Lobisi — saf mantık: garajdakiler, açık odalar, eski odalar, çağrılar.

import { odayiDuzelt } from './oda-mantik.js';

export const CAGRI_SURE = 120000; // 2 dakika
export const ODA_OMUR = 86400000; // 24 saat

/** Çevrimiçi listesi: yasaklılar çıkar; ben en başta, sonra ada göre. */
export function garajdakiler(cevrimici, yasakli, benId) {
  return Object.entries(cevrimici ?? {})
    .filter(([id]) => !yasakli?.[id])
    .map(([id, v]) => ({ id, ad: String(v?.ad ?? ''), oda: v?.oda ?? null, oyun: v?.oyun ?? null }))
    .sort((a, b) => (a.id === benId ? -1 : b.id === benId ? 1 : a.ad.localeCompare(b.ad, 'tr')));
}

/** Henüz başlamamış, 24 saatten genç ve kurucusu şu an o odada çevrimiçi olan odalar; en yeni önce. */
export function acikOdalar(odalar, simdi, cevrimici) {
  return Object.entries(odalar ?? {})
    .filter(([kod, o]) => o?.durum === 'lobi' && typeof o.olusturma === 'number' && simdi - o.olusturma < ODA_OMUR && cevrimici?.[o.kurucu]?.oda === kod)
    .sort((a, b) => b[1].olusturma - a[1].olusturma)
    .map(([kod, o]) => ({ kod, oyun: o.oyun, kurucuAd: o.oyuncular?.[o.kurucu]?.ad ?? '?', kisi: Object.keys(odayiDuzelt(o)?.oyuncular ?? {}).length }));
}

/** Silinecek odaların kodları: tarihsiz ya da 24 saatten eski. */
export function eskiOdalar(odalar, simdi) {
  return Object.entries(odalar ?? {})
    .filter(([, o]) => typeof o?.olusturma !== 'number' || simdi - o.olusturma >= ODA_OMUR)
    .map(([kod]) => kod);
}

/** Gösterilecek çağrılar: oyundayken hiç; kendi, geçilen ve 2 dakikayı aşanlar hariç; en yeni önce. */
export function cagriGoster(cagrilar, { simdi, benId, gecilenler, oyunda }) {
  if (oyunda) return [];
  return Object.entries(cagrilar ?? {})
    .filter(([kod, c]) => c && c.kimden !== benId && !gecilenler?.has(kod) && typeof c.zaman === 'number' && c.zaman <= simdi && simdi - c.zaman < CAGRI_SURE)
    .sort((a, b) => b[1].zaman - a[1].zaman)
    .map(([kod, c]) => ({ kod, kimden: c.kimden, ad: c.ad, oyun: c.oyun, zaman: c.zaman }));
}


/** Çağrı kartı oyunu bölmesin: online oyun çalışıyor ya da tek telefon oyunu açık. */
export const oyundaMi = ({ sayfa, oyunKabi }) => ['oyun', 'masa'].includes(sayfa) || !!oyunKabi;
