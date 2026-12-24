// Garaj Online — kelime oyunlarının (Ajan Sensin / Kim Farklı?) oda mantığı. Saf fonksiyonlar.
// "tam" oyun durumu yalnız kurucuda durur (gizli/{kod}/{kurucu}); "acik" durum herkese açıktır ve kimin imposter olduğunu içermez.
import { yeniOyun, oylamayaGec, esitlik, ele, ipucuSirasi, kazananBul } from '../oyunlar/kimfarkli/oyun.js';

/** Oyları sayar. Oy veren ve oy alan oyunda (canli) olmalı; adaylar varsa yalnız onlara verilen oy sayılır. */
export function oySay(oylar, canliIdler, adaylar = null) {
  const canli = new Set(canliIdler);
  const hedefOk = (h) => canli.has(h) && (!adaylar || adaylar.includes(h));
  const sayim = {};
  let verilen = 0;
  for (const [kimden, kime] of Object.entries(oylar ?? {})) {
    if (!canli.has(kimden) || !hedefOk(kime)) continue;
    sayim[kime] = (sayim[kime] ?? 0) + 1;
    verilen += 1;
  }
  const enFazla = Math.max(0, ...Object.values(sayim));
  const enCok = enFazla ? Object.keys(sayim).filter((id) => sayim[id] === enFazla) : [];
  return { sayim, enCok, verilen };
}

/** Sayılan oylar: {oy veren: oy verdiği}. Eleme sonrası herkese gösterilir. */
export function gecerliOylar(oylar, canli, adaylar = null) { return Object.fromEntries(Object.entries(oylar ?? {}).filter(([a, b]) => canli.includes(a) && canli.includes(b) && (!adaylar || adaylar.includes(b)))); }
export const turAnahtari = (tur) => `t${tur}`;
/** Bu turda kelimesini söyleme sırası kimde? Herkes söylediyse null. soz: {t1: {uye: {m}}}, odada: odadan çıkanlar atlanır. */
export function siradaki(acik, soz, odada = () => true) { const l = soz?.[turAnahtari(acik.tur)] ?? {}; return (acik.ipucuSira ?? []).find((id) => odada(id) && !l[id]) ?? null; }
/** Bir oyuncunun bütün turlarda söyledikleri; sesli söyleyip yazmadıysa "–". */
export const soyledikleri = (soz, id) => Object.keys(soz ?? {}).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1))).filter((t) => soz[t]?.[id]).map((t) => soz[t][id].m || '–');

const canliIdler = (tam, ids) => ids.filter((_, i) => tam.oyuncular[i].canli);

/** Herkese açık durumu tam durumdan üretir (roller hariç). */
export function acikDurum(tam, ids, acik) {
  const adToId = new Map(tam.oyuncular.map((p, i) => [p.ad, ids[i]]));
  return {
    ...acik,
    tur: tam.tur,
    canli: Object.fromEntries(ids.map((id, i) => [id, tam.oyuncular[i].canli])),
    ipucuSira: ipucuSirasi(tam).map((ad) => adToId.get(ad)),
  };
}

/** Oyunu kurar: tam durum, herkese özel kartlar (gizli) ve açık durum. */
export function oyunuKur({ oyuncular, cift, mod, imposter = 2, sure = 0, ipucu = null, rastgele = Math.random }) {
  const ids = oyuncular.map((o) => o.id);
  const tam = yeniOyun({ adlar: ids, cift, sure, imposter, rastgele }); // aynı lakaplı iki kişi karışmasın diye oyun kimlikle yürür
  tam.isim = Object.fromEntries(oyuncular.map((o) => [o.id, o.ad]));
  const gizli = {};
  let k = 0;
  tam.oyuncular.forEach((p, i) => {
    if (mod === 'ajan' && p.imposter) { gizli[ids[i]] = { ajan: true, ...(ipucu?.[k] ? { ipucu: ipucu[k] } : {}) }; k += 1; }
    else gizli[ids[i]] = { kelime: p.kelime };
  });
  const acik = acikDurum(tam, ids, { mod, faz: 'kart', oylamaNo: 0, adaylar: null, bitis: null, son: null, kazanan: null, sonuc: null });
  return { tam, ids, gizli, acik };
}

export function oylamaBaslat(tam, ids, acik, simdi) {
  const t = oylamayaGec(tam, simdi);
  return { tam: t, acik: acikDurum(t, ids, { ...acik, faz: 'oylama', oylamaNo: acik.oylamaNo + 1, adaylar: null, bitis: t.bitis }) };
}

/** Oylamayı kapatır: tek kişi en çok oyu aldıysa elenir; eşitlikte adaylar arasında tekrar; hiç oy yoksa oylama tekrarlanır. */
export function oylamayiKapat(tam, ids, acik, oylar, simdi) {
  let t = tam.faz === 'oylama' ? tam : oylamayaGec(tam, simdi);
  const canli = canliIdler(t, ids); const { enCok } = oySay(oylar, canli, acik.adaylar);
  if (enCok.length !== 1) {
    if (enCok.length > 1) t = esitlik(t, enCok.map((id) => ids.indexOf(id)), simdi);
    else if (t.ayar.sure) t = { ...t, bitis: simdi + t.ayar.sure * 60_000 };
    return { tam: t, acik: acikDurum(t, ids, { ...acik, faz: 'oylama', oylamaNo: acik.oylamaNo + 1, adaylar: enCok.length > 1 ? enCok : acik.adaylar, bitis: t.bitis }) };
  }
  const i = ids.indexOf(enCok[0]);
  t = ele(t, i);
  const son = { id: enCok[0], imposter: t.oyuncular[i].imposter };
  const bitti = !!t.kazanan;
  return {
    tam: t,
    acik: acikDurum(t, ids, { ...acik, faz: bitti ? 'bitti' : 'sonuc', son, sonOy: gecerliOylar(oylar, canli, acik.adaylar), adaylar: null, bitis: null, kazanan: t.kazanan, sonuc: bitti ? sonuc(t, ids) : null }),
  };
}

/** Kurucu bir oyuncuyu çıkardı: oylamasız elenir. Oylama sürüyorsa verilen oylar boşa düşmesin diye yeniden açılır. Oyunda değilse null. */
export function oyundanCikar(tam, ids, acik, id, simdi) {
  const i = ids.indexOf(id); if (tam.kazanan || !tam.oyuncular[i]?.canli) return null;
  const t = JSON.parse(JSON.stringify(tam)); t.oyuncular[i].canli = false; t.olumler.push(i); t.elemeAdaylari = [...(t.elemeAdaylari ?? []), null]; t.adaylar = null; t.kazanan = kazananBul(t);
  const cikan = { ...acik.cikan, [id]: t.oyuncular[i].imposter };
  if (t.kazanan) return { tam: { ...t, bitis: null }, acik: acikDurum(t, ids, { ...acik, cikan, faz: 'bitti', son: null, sonOy: null, adaylar: null, bitis: null, kazanan: t.kazanan, sonuc: sonuc(t, ids) }) };
  if (acik.faz !== 'oylama') return { tam: t, acik: acikDurum(t, ids, { ...acik, cikan }) };
  t.bitis = t.ayar.sure ? simdi + t.ayar.sure * 60_000 : null;
  return { tam: t, acik: acikDurum(t, ids, { ...acik, cikan, oylamaNo: acik.oylamaNo + 1, adaylar: null, bitis: t.bitis }) };
}

export function sonrakiTur(tam, ids, acik) {
  return { tam, acik: acikDurum(tam, ids, { ...acik, faz: 'ipucu', adaylar: null, bitis: null }) };
}

/** Oyun sonunda herkese açılan bilgiler. */
export function sonuc(tam, ids) {
  return {
    masumKelime: tam.kelimeler.masum,
    impKelime: tam.kelimeler.imposter,
    roller: Object.fromEntries(ids.map((id, i) => [id, { ad: tam.isim?.[id] ?? tam.oyuncular[i].ad, imposter: tam.oyuncular[i].imposter, kelime: tam.oyuncular[i].kelime }])),
  };
}
