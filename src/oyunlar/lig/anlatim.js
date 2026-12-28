// Garaj Ligi — maç anlatımı: olayı Türkçe cümleye çevirir (saf).
import { KULUPLER } from './kadro.js';
import { karma } from './ortak.js';

const OZEL = { 'Hwang Ui-jo': 'Hwang', 'Oh Hyeon-gyu': 'Oh', 'Paulo Victor': 'Paulo Victor', 'Dia Saba': 'Dia Saba', 'Barış Alper Yılmaz': 'B. A. Yılmaz', 'Kartal Kayra Yılmaz': 'K. K. Yılmaz', 'Omar Ben Ali': 'Ben Ali', 'Mortadha Ben Ouanes': 'Ben Ouanes', 'Jawad El Yamiq': 'El Yamiq', 'Sidny Lopes Cabral': 'Lopes Cabral', 'Tiago Djaló': 'Djaló', 'Mert Hakan Yandaş': 'M. H. Yandaş', 'İrfan Can Kahveci': 'İ. C. Kahveci', 'İrfan Can Eğribayat': 'Eğribayat', 'Emre Kılınç': 'Kılınç', 'Prince Martor': 'Martor', 'Yasin Özcan': 'Y. Özcan', 'Salih Özcan': 'S. Özcan', 'Mücahit İbrahimoğlu': 'Mü. İbrahimoğlu', 'Melih İbrahimoğlu': 'Me. İbrahimoğlu' };
export const kisaAd = (ad) => OZEL[ad] ?? ad.split(' ').at(-1);

const SOZ = {
  gol: {
    pas: ['{o} paslaşmanın sonunda topu ağlara bıraktı!', 'Sabırlı atak, son dokunuş {o}. Gol!', 'Duvar pası, {o} kaleciyle karşı karşıya ve gol!'], kontra: ['Üç pasta kaleye indiler, {o} affetmedi!', 'Savunmanın arkasına koşan {o} golü attı!', 'Topu kaptılar, {o} boş alanı buldu ve bitirdi!'],
    kanat: ['Ortaya {o} yükseldi, gol!', 'Kanattan gelen topu {o} tamamladı!', 'Çizgiye inildi, içeride {o} vurdu: gol!'], uzun: ['Uzun topu {o} indirdi ve vurdu, gol!', 'Seken topta en hızlı {o} davrandı, gol!', 'Uzun top savunmayı aştı, {o} soğukkanlı bitirdi!'], sut: ['{o} uzaktan çok sert vurdu, gol!', 'Ceza sahası dışından {o}! Top doksanda!', 'Kaleci uzanamadı, {o} köşeyi uzaktan buldu!'],
  },
  frikik: ['Frikikte topun başında {o}, barajın üstünden ağlara! Gol!', '{o} frikiği doğrudan köşeye gönderdi, gol!'], korner: ['Kornerden gelen topa {o} yükseldi, gol!', 'Korner ortasında en iyi {o} yükseldi, kafayla gol!'],
  penalti: ['Penaltıda topun başına {o} geçti, köşeyi buldu: gol!', '{o} penaltıyı gole çevirdi!'], kurtaris: ['{o} vurdu, kaleci {o2} çıkardı.', '{o2} gole izin vermedi, {o} başını tuttu.'],
  direk: ['{o} vurdu, top direkten döndü!', 'Direk! {o} çok yaklaşmıştı.'], kacti: ['{o} vurdu, top auta gitti.', '{o} iyi yerden kaçırdı.', '{o} şutunda top üstten dışarıda.'],
  sari: ['Sarı kart: {o}.'], ikinci: ['{o} ikinci sarıdan kırmızı gördü! Takımı {n} kişi eksik.'], kirmizi: ['{o} doğrudan kırmızı kart gördü! Takımı {n} kişi eksik.'],
  sakat: ['{o} sakatlandı.'], eksik: ['Değişiklik yok, {o} çıkınca takım eksik kaldı.'], degis: ['{o} oyunda, {o2} çıktı.'],
};
export const buyuk = (tur) => ['gol', 'penalti', 'ikinci', 'kirmizi'].includes(tur);
export function anlat(m, x) {
  const k = [m.e, m.d][x.t]; const o = KULUPLER[k].oyuncular; const l = x.n ? SOZ[x.n] : x.tur === 'gol' ? SOZ.gol[m.t[x.t].tarz] : x.tur === 'kurtaris' && x.o2 == null ? ['{o} vurdu, savunma son anda çizgiden çıkardı.'] : SOZ[x.tur];
  let s = l[karma(`${m.h}|${x.dk}|${x.o}`) % l.length].replace('{o}', kisaAd(o[x.o].ad)); if (s.includes('{o2}')) s = s.replace('{o2}', kisaAd((x.tur === 'kurtaris' ? KULUPLER[[m.e, m.d][1 - x.t]].oyuncular : o)[x.o2]?.ad ?? ''));
  if (s.includes('{n}')) { const y = m.olay.indexOf(x); s = s.replace('{n}', ['bir', 'iki', 'üç', 'dört'][Math.max(1, m.olay.filter((z, i) => (y < 0 ? z.dk <= x.dk : i <= y) && z.t === x.t && ['ikinci', 'kirmizi', 'eksik'].includes(z.tur)).length) - 1] ?? 'çok'); }
  return x.tur === 'gol' && x.o2 != null ? `${s} Asist: ${kisaAd(o[x.o2].ad)}.` : s;
}
