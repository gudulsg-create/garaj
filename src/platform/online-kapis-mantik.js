// Garaj Online — Kapış! oda mantığı. Gizli bilgi yok; durum herkese açık, her hamle bu saf fonksiyonlarla işlenir.
import { yeniOyun, turBaslat, teklifVer, pasGec, pas, turBittiMi, puanEkle } from '../oyunlar/kapis/oyun.js';
import { oySay } from './online-mantik.js';

const karistir = (a, rastgele) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function kapisKur({ oyuncular, butce = 20, takimBoyu = 5 }) {
  const oyun = yeniOyun({ oyuncular: oyuncular.map((o) => o.ad), butce, takimBoyu });
  return { oyun, ids: oyuncular.map((o) => o.id), ekran: 'kategori', oylamaNo: 0, kategori: null, kazananlar: null };
}

export function kapisKategori(K, paket, rastgele = Math.random) {
  const oyun = turBaslat(K.oyun, { kategori: paket.ad, secenekler: karistir(paket.secenekler, rastgele) });
  return { ...K, oyun, ekran: 'artirma', kategori: paket.ad, kazananlar: null };
}

/** hamle: {tur:'teklif', miktar} | {tur:'pas'} | {tur:'atla'} (yalnız kurucu). */
export function kapisHamle(K, uyeId, hamle, kurucuId = null) {
  if (K.ekran !== 'artirma') throw new Error('Şu an artırma yok.');
  const i = K.ids.indexOf(uyeId);
  if (i < 0) throw new Error('Bu oyunda oyuncu değilsin.');
  const ad = K.oyun.oyuncular[i].ad;
  let oyun;
  if (hamle.tur === 'atla') {
    if (uyeId !== kurucuId) throw new Error('Seçeneği yalnız kurucu atlayabilir.');
    oyun = pas(K.oyun);
  } else if (hamle.tur === 'pas') {
    if (K.oyun.tur.siradaki !== ad) throw new Error(`Sıra ${K.oyun.tur.siradaki}'de.`);
    oyun = pasGec(K.oyun);
  } else {
    oyun = teklifVer(K.oyun, ad, hamle.miktar);
  }
  const bitti = turBittiMi(oyun);
  return { ...K, oyun, ekran: bitti ? 'oylama' : 'artirma', oylamaNo: bitti ? K.oylamaNo + 1 : K.oylamaNo };
}

/** En iyi takım oylaması: kendine verilen oy sayılmaz; en çok oyu alan(lar) 100 puan. */
export function kapisOylamaKapat(K, oylar) {
  const gecerli = Object.fromEntries(Object.entries(oylar ?? {}).filter(([kimden, kime]) => kimden !== kime));
  const { enCok } = oySay(gecerli, K.ids);
  const puanlar = Object.fromEntries(enCok.map((id) => [K.oyun.oyuncular[K.ids.indexOf(id)].ad, 100]));
  return { ...K, oyun: puanEkle(K.oyun, puanlar), ekran: 'skor', kazananlar: enCok };
}

export const kapisSonraki = (K) => ({ ...K, ekran: 'kategori', kazananlar: null });
