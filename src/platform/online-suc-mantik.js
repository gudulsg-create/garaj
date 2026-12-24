// Garaj Online — Suç Ortağı oda mantığı. Saf fonksiyonlar.
// "tam" durum yalnız kurucuda; "acik" durum herkese açık ve rol bilgisi içermez (elenenin rolü oyun sonuna kadar gizli).
import { yeniOyun, ortaklar, turBaslat, esitlik, idam, cezaEkibi, kazananBul } from '../oyunlar/sucortagi/oyun.js';
import { oySay } from './online-mantik.js';

const durum = (tam, ids, acik) => ({
  ...acik,
  tur: tam.tur,
  canli: Object.fromEntries(ids.map((id, i) => [id, tam.oyuncular[i].canli])),
});

export function sucKur({ oyuncular, hirsiz = 1, azmettirici = 1, sure = 3, rastgele = Math.random }) {
  const ids = oyuncular.map((o) => o.id);
  const tam = yeniOyun({ adlar: oyuncular.map((o) => o.ad), hirsiz, azmettirici, sure, rastgele });
  const gizli = Object.fromEntries(ids.map((id, i) => [id, { rol: tam.oyuncular[i].rol, ortaklar: ortaklar(tam, i) }]));
  const acik = durum(tam, ids, { mod: 'suc', faz: 'kart', oylamaNo: 0, adaylar: null, bitis: null, son: null, kazanan: null, sonuc: null });
  return { tam, ids, gizli, acik };
}

/** Gündüz turunu başlatır: tartışma ve oylama aynı süre içinde, herkes kendi telefonundan oy verir. */
export function sucTurBaslat(tam, ids, acik, simdi) {
  const t = turBaslat(tam, simdi);
  return { tam: t, acik: durum(t, ids, { ...acik, faz: 'oylama', oylamaNo: acik.oylamaNo + 1, adaylar: null, bitis: t.bitis, son: null }) };
}

export function sucOylamayiKapat(tam, ids, acik, oylar, simdi) {
  const canliIdler = ids.filter((_, i) => tam.oyuncular[i].canli);
  const { enCok } = oySay(oylar, canliIdler, acik.adaylar);
  if (enCok.length !== 1) {
    let t = tam;
    if (enCok.length > 1) t = esitlik(tam, enCok.map((id) => ids.indexOf(id)), simdi);
    else t = { ...tam, bitis: simdi + tam.ayar.sure * 60_000 };
    return { tam: t, acik: durum(t, ids, { ...acik, faz: 'oylama', oylamaNo: acik.oylamaNo + 1, adaylar: enCok.length > 1 ? enCok : acik.adaylar, bitis: t.bitis }) };
  }
  const t = idam(tam, ids.indexOf(enCok[0]));
  const bitti = !!t.kazanan;
  return {
    tam: t,
    acik: durum(t, ids, { ...acik, faz: bitti ? 'bitti' : 'sonuc', son: { id: enCok[0] }, adaylar: null, bitis: null, kazanan: t.kazanan, sonuc: bitti ? sucSonuc(t, ids) : null }),
  };
}

/** Kurucu bir oyuncuyu çıkardı: oyundan düşer, rolü oyun sonuna kadar gizli kalır. Oylama sürüyorsa yeniden açılır. Oyunda değilse null. */
export function sucCikar(tam, ids, acik, id, simdi) {
  const i = ids.indexOf(id); if (tam.kazanan || !tam.oyuncular[i]?.canli) return null;
  const t = JSON.parse(JSON.stringify(tam)); t.oyuncular[i].canli = false; t.olumler.push(i); t.adaylar = null; t.kazanan = kazananBul(t);
  const cikan = { ...acik.cikan, [id]: true };
  if (t.kazanan) return { tam: { ...t, bitis: null }, acik: durum(t, ids, { ...acik, cikan, faz: 'bitti', son: null, adaylar: null, bitis: null, kazanan: t.kazanan, sonuc: sucSonuc(t, ids) }) };
  if (acik.faz !== 'oylama') return { tam: t, acik: durum(t, ids, { ...acik, cikan }) };
  t.bitis = simdi + t.ayar.sure * 60_000;
  return { tam: t, acik: durum(t, ids, { ...acik, cikan, oylamaNo: acik.oylamaNo + 1, adaylar: null, bitis: t.bitis }) };
}

export function sucSonrakiTur(tam, ids, acik) {
  return { tam, acik: durum(tam, ids, { ...acik, faz: 'gunduz', adaylar: null, bitis: null }) };
}

export function sucSonuc(tam, ids) {
  const adToId = new Map(tam.oyuncular.map((p, i) => [p.ad, ids[i]]));
  const e = cezaEkibi(tam);
  return {
    roller: Object.fromEntries(ids.map((id, i) => [id, { ad: tam.oyuncular[i].ad, rol: tam.oyuncular[i].rol }])),
    ceza: { karar: e.karar.map((a) => adToId.get(a)), uygulayan: e.uygulayan.map((a) => adToId.get(a)) },
  };
}
