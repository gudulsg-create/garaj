// Garaj Online — Kapış! oda mantığı. Gizli bilgi yok; durum herkese açık, her hamle bu saf fonksiyonlarla işlenir.
import { yeniOyun, turBaslat, teklifVer, pasGec, pas, turBittiMi, puanEkle, oyuncuCikar } from '../oyunlar/kapis/oyun.js';
import { takimDegeri } from '../oyunlar/kapis/degerler.js';

const karistir = (a, rastgele) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function kapisKur({ oyuncular, butce = 20, takimBoyu = 5 }) {
  const oyun = yeniOyun({ oyuncular: oyuncular.map((o) => o.ad), butce, takimBoyu });
  return { oyun, ids: oyuncular.map((o) => o.id), ekran: 'kategori', kategori: null, paketId: null, kazananlar: null, sonuc: null };
}

export function kapisKategori(K, paket, rastgele = Math.random) {
  const oyun = turBaslat(K.oyun, { kategori: paket.ad, secenekler: karistir(paket.secenekler, rastgele) });
  return { ...K, oyun, ekran: 'artirma', kategori: paket.ad, paketId: paket.id ?? null, kazananlar: null, sonuc: null };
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
  const yeni = { ...K, oyun };
  return turBittiMi(oyun) ? kapisDegerle(yeni) : yeni;
}

/** Kategori sonu: her takımın gizli değer toplamı açılır, genel puana eklenir; en yüksek toplam kategoriyi kazanır. */
export function kapisDegerle(K) {
  const sonuc = K.oyun.oyuncular.map((p, i) => ({ id: K.ids[i], ...takimDegeri(K.paketId, p.takim) }));
  const enYuksek = Math.max(...sonuc.map((x) => x.toplam));
  const puanlar = Object.fromEntries(K.oyun.oyuncular.map((p, i) => [p.ad, sonuc[i].toplam]));
  return { ...K, oyun: puanEkle(K.oyun, puanlar), ekran: 'skor', sonuc, kazananlar: enYuksek > 0 ? sonuc.filter((x) => x.toplam === enYuksek).map((x) => x.id) : [] };
}

/** Kurucu bir oyuncuyu çıkardı. Oyunda değilse null, tek kişi kalıyorsa 'bitti' döner. */
export function kapisCikar(K, id) {
  const i = K.ids.indexOf(id); if (i < 0) return null; if (K.ids.length <= 2) return 'bitti';
  const yeni = { ...K, oyun: oyuncuCikar(K.oyun, K.oyun.oyuncular[i].ad), ids: K.ids.filter((x) => x !== id) };
  if (K.ekran === 'artirma') return turBittiMi(yeni.oyun) ? kapisDegerle(yeni) : yeni;
  if (K.ekran !== 'skor') return yeni;
  const sonuc = (K.sonuc ?? []).filter((x) => x.id !== id); const enYuksek = Math.max(...sonuc.map((x) => x.toplam));
  return { ...yeni, sonuc, kazananlar: enYuksek > 0 ? sonuc.filter((x) => x.toplam === enYuksek).map((x) => x.id) : [] };
}

export const kapisSonraki = (K) => ({ ...K, ekran: 'kategori', kazananlar: null, sonuc: null });
