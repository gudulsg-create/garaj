// Garaj 3B parti — Kapış!, Söyleme! ve Bilgi Yarışı durumlarından sahne durumuna geçiş (saf fonksiyonlar).
import { turBittiMi } from '../oyunlar/kapis/oyun.js';
import { siradakiSoru } from '../oyunlar/yarisma/oyun.js';

const s0 = (v) => Number(v) || 0; const bosAd = (a, i) => String(a ?? '').trim() || `${i + 1}`;

/** Salondaki kişiler ve pano. o: Kapış! oyunu; kimlik(i): kişinin dokunma kimliği; puanlar: {ad: 0–100} varsa kürsü kurulur. */
export function salonDurumu(o, { ekran, kimlik = (i) => `${i}`, foto = false, puanlar = null, birinciler = [], dusun = false, oyla = false }) {
  const t = o.tur; const artirma = ekran === 'artirma'; const bitti = artirma && turBittiMi(o); const boy = o.ayar.takimBoyu; const enYuksek = puanlar ? Math.max(1, ...Object.values(puanlar)) : 1;
  const kisiler = o.oyuncular.map((p, i) => {
    const b = { id: kimlik(i), ad: p.ad, foto: foto ? kimlik(i) : null }; if (puanlar) return { ...b, puan: s0(puanlar[p.ad]) / enYuksek, birinci: birinciler.includes(p.ad), alt: `${s0(puanlar[p.ad])} puan` };
    if (!artirma) return { ...b, para: 1, alt: `${s0(p.toplamPuan)} puan` };
    const dolu = p.takim.length >= boy; const lider = !bitti && t.teklif?.oyuncu === p.ad; return { ...b, para: s0(p.butce) / Math.max(1, s0(o.ayar.butce)), takim: p.takim.length, boy, lider, teklif: lider ? t.teklif.miktar : 0, sirada: !bitti && t.siradaki === p.ad, cikti: !bitti && !dolu && !(t.aktif ?? []).includes(p.ad), alt: `${s0(p.butce)} TL` };
  });
  let satis = null; if (artirma && s0(t.sira) > 0) { const sec = t.secenekler[t.sira - 1]; const alan = o.oyuncular.find((p) => p.takim.some((x) => x.secenek === sec)); satis = { no: `${s0(o.turNo)}:${t.sira}`, sec, kime: alan?.ad ?? null, fiyat: s0(alan?.takim.find((x) => x.secenek === sec).fiyat) }; }
  const tabela = puanlar ? { ust: `${t?.kategori ?? 'Tur'} kazananı`, buyuk: birinciler.join(', ') || 'Kimse' } : dusun ? { ust: 'Bir dakika…', buyuk: 'Hakem düşünüyor' } : oyla ? { ust: t.kategori, buyuk: 'Kazanana dokunun' } : bitti ? { ust: t.kategori, buyuk: 'Tur bitti!' }
    : artirma ? { ust: `${t.kategori} · ${s0(t.sira) + 1} / ${t.secenekler.length}`, buyuk: t.secenekler[s0(t.sira)], alt: t.teklif ? `${t.teklif.oyuncu} · ${t.teklif.miktar} TL` : 'Henüz teklif yok', vurgu: !!t.teklif } : { ust: `${s0(o.turNo) + 1}. tur`, buyuk: 'Kategori seçin' };
  return { ekran, tabela, kisiler, satis, dusun, konfeti: puanlar ? `k${s0(o.turNo)}` : null };
}
/** Tek telefon. */
export function kapisDurumu(S, mesgul = false) {
  const o = S.oyun; if (!o || S.ekran === 'kurulum' || S.devamSor) return { boy: 'kurulum', ekran: 'kurulum', sakin: true, tabela: { ust: 'Açık artırma', buyuk: 'Kapış!' }, kisiler: S.taslak.oyuncular.map((a, i) => ({ id: `${i}`, ad: bosAd(a, i), bos: !String(a ?? '').trim() })) };
  if (S.ekran === 'kategori') return { boy: 'kurulum', ...salonDurumu(o, { ekran: 'kategori' }) };
  if (S.ekran === 'hakem') return S.karar && !mesgul ? salonDurumu(o, { ekran: 'skor', puanlar: Object.fromEntries(S.karar.teams.map((t) => [t.player, t.score])), birinciler: [S.karar.winner] }) : salonDurumu(o, { ekran: 'hakem', dusun: mesgul, oyla: !mesgul });
  return salonDurumu(o, { ekran: 'artirma' });
}
/** Online oda. K: herkese açık Kapış! durumu. Gizli değerler ancak 'skor' ekranında gelir. */
export function onlineKapisDurumu(K) {
  const ortak = { kimlik: (i) => K.ids[i], foto: true }; if (K.ekran !== 'skor') return { ...(K.ekran === 'kategori' ? { boy: 'kurulum' } : {}), ...salonDurumu(K.oyun, { ekran: K.ekran, ...ortak }) };
  const ad = (id) => K.oyun.oyuncular[K.ids.indexOf(id)]?.ad; return salonDurumu(K.oyun, { ekran: 'skor', ...ortak, puanlar: Object.fromEntries((K.sonuc ?? []).map((x) => [ad(x.id), x.toplam])), birinciler: (K.kazananlar ?? []).map(ad) });
}

/** Söyleme!: kalan saniye dışarıdan gelir. */
export function soylemeDurumu(S, kalan = null) {
  const m = S.mac; if (!m) return { boy: 'kurulum', ekran: 'kurulum', takimlar: S.taslak.takimlar.map((a, i) => ({ ad: bosAd(a, i), puan: null })), tabela: { buyuk: 'Söyleme!' } };
  const takimlar = m.takimlar.map((t) => ({ ad: t.ad, puan: s0(t.puan) }));
  if (m.kazanan) return { boy: 'oyun', ekran: 'bitti', takimlar, birinci: m.takimlar.findIndex((t) => t.ad === m.kazanan), tabela: { ust: 'Maçın kazananı', buyuk: m.kazanan }, konfeti: true };
  if (S.ekran === 'el' && m.el) { const e = m.el; const say = { dogru: s0(e.dogru), yasak: s0(e.yasak), pas: s0(e.pas) }; return { boy: 'buyuk', ekran: 'el', takimlar, sira: e.takim, kart: { no: s0(m.elSayisi) * 1000 + say.dogru + say.yasak + say.pas, kelime: e.kart.kelime, yasak: e.kart.yasak }, say, kalan }; }
  return { boy: 'oyun', ekran: 'sira', takimlar, sira: m.sira, tabela: { ust: `${s0(m.elSayisi) + 1}. el · hedef ${m.ayar.hedef}`, buyuk: `${m.takimlar[m.sira].ad} anlatıyor` } };
}

/** Bilgi Yarışı: doğru şık yalnız sonuç açıklanınca sahneye girer. */
export function yarisDurumu(S, kalan = null) {
  const m = S.mac; if (!m || S.ekran !== 'oyun') return { boy: 'kurulum', ekran: 'kurulum', takimlar: S.taslak.takimlar.map((a, i) => ({ ad: bosAd(a, i), puan: null })), tabela: { buyuk: 'Bilgi Yarışı' }, elenen: [] };
  const takimlar = m.takimlar.map((t) => ({ ad: t.ad, puan: s0(t.puan) })); const ortak = { boy: 'buyuk', takimlar, elenen: [] };
  if (m.asama === 'bitti') { const b = m.takimlar.map((t, i) => (m.kazanan.includes(t.ad) ? i : -1)).filter((i) => i >= 0); return { ...ortak, ekran: 'bitti', birinci: b, konfeti: true, tabela: { ust: 'Yarışma bitti', buyuk: b.length > 1 ? 'Berabere!' : `${m.kazanan[0]} kazandı!` } }; }
  const s = siradakiSoru(m); const sirada = m.sira % m.takimlar.length; if (m.asama === 'hazir') return { ...ortak, ekran: 'hazir', cevaplayan: sirada, tabela: { ust: `${m.sira + 1}. soru · ${s.kategori}`, buyuk: `Sıra: ${m.takimlar[sirada].ad}` } };
  const sonuc = m.asama === 'sonuc'; const kim = sonuc ? (m.son.dogru ? m.son.takim : null) : m.cevaplayan; const ust = sonuc ? (m.son.dogru ? `${m.takimlar[kim].ad} ${m.son.calma ? 'çaldı' : 'bildi'}! +1` : 'Kimse bilemedi') : `${m.takimlar[kim].ad} ${m.asama === 'calma' ? 'çalabilir!' : 'cevaplıyor'}`;
  return { ...ortak, ekran: 'soru', cevaplayan: kim, soru: { no: m.sira, ust, metin: s.soru, siklar: s.secenekler }, elenen: [...m.elenen], dogru: sonuc ? s.dogruIdx : null, kalan: sonuc ? null : kalan, son: sonuc ? (m.son.dogru ? 'iyi' : 'kotu') : null };
}
