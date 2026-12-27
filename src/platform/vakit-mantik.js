// Garaj — kim ne kadar vakit geçirdi (saf hesap): süre hangi oyuna yazılır, sıra, okunur süre.
const YER = { garaj: 'Oda ve sohbet', tv: 'Garaj TV', lig: 'Garaj Ligi', gezinti: 'Menüler ve sayfalar' };
/** Açık sayfadaki süre hangi başlığa yazılır? bot(id): botlu masanın oyunu, odaOyunu: içinde olunan odanın oyunu. */
export function vakitYeri(hash, { veri, adlar, bot = () => null, odaOyunu = null }) {
  const [id, p] = String(hash ?? '').replace(/^#/, '').split('/'); if (!id || id === 'sohbet') return 'garaj'; if (id === 'tv' || id === 'lig') return id;
  const oyun = id === 'masa' ? veri?.masalar?.[p]?.oyun : id === 'oyun' ? veri?.kmasalar?.[p]?.oyun : id === 'bot' ? bot(p) : id === 'oda' ? odaOyunu : id; return adlar[oyun] ? oyun : 'gezinti';
}
export const yerAdi = (id, adlar) => YER[id] ?? adlar[id] ?? 'Diğer';
/** kayit: {uye: {yer: {s: saniye}}} → çok vakit geçirenden aza [{id, ad, toplam, pay, yer: [{id, s, pay}]}]; pay ilk sıradakine göre 0–1. Bir dakikadan azı sayılmaz. */
export function vakitSirasi(kayit, uyeler) {
  const l = Object.entries(kayit ?? {}).filter(([id]) => uyeler?.[id]).map(([id, v]) => { const yer = Object.entries(v ?? {}).map(([k, x]) => ({ id: k, s: Number(x?.s) || 0 })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s); return { id, ad: uyeler[id].ad, toplam: yer.reduce((t, x) => t + x.s, 0), yer: yer.map((x) => ({ ...x, pay: x.s / yer[0].s })) }; }).filter((x) => x.toplam >= 60).sort((a, b) => b.toplam - a.toplam || a.ad.localeCompare(b.ad, 'tr'));
  return l.map((x) => ({ ...x, pay: x.toplam / l[0].toplam }));
}
export function sureYazi(s) { const dk = Math.floor(s / 60); if (dk < 1) return '1 dk’dan az'; const sa = Math.floor(dk / 60); return [sa ? `${sa} sa` : '', dk % 60 ? `${dk % 60} dk` : ''].filter(Boolean).join(' '); }
/** Bekleyen saniyenin yazılabilecek kısmı: son kayıttan beri geçen süreden uzun olamaz, ilk kayıt en çok 10 dakika. */
export const eklenecek = (bekleyen, eski, an) => Math.max(0, Math.floor(Math.min(bekleyen, eski ? (an - eski.z) / 1000 : 600)));
