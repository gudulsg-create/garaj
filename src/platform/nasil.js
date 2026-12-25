// Garaj — "Nasıl oynanır": oyunların kısa ve sade kuralları (#nasil, #nasil/<oyun>).
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';

const SIM = { ...SIMGE, ...K_SIMGE };
/** [kaç kişi, amaç, [adımlar], [[başlık, değer]] ya da null, ipucu] */
const YAZI = {
  yuzbir: ['4 kişi, tekli ya da eşli', 'Elindeki taşları per yapıp yere açmak ve son taşını ilk atan olmak.', ['Sıran gelince ortadan taş çek ya da soldakinin attığı taşı al, sonunda bir taş at.', 'Per iki türlü olur: aynı renkten en az üç ardışık sayı (4-5-6) ya da aynı sayının üç dört farklı rengi (7-7-7).', 'Elini ilk kez açmak için perlerinin toplamı en az 101 olmalı. İstersen bunun yerine 5 çift ile açarsın.', 'Elini açtıktan sonra taşlarını yerdeki perlere de ekleyebilirsin.', 'Soldan aldığın taşı o sırada kullanman gerekir, kullanamazsan geri koyarsın.', 'Son taşını atan kazanır. Ortada taş biterse elinde en az ceza kalan kazanır.'], [['Okey', 'Göstergenin bir fazlası, her taşın yerine geçer'], ['Elini açamayan', '202 ceza'], ['Elde kalan okey', '101 ceza'], ['Çiftle açan', 'Cezası iki kat']], '12-13-1 per sayılmaz.'],
  batak: ['4 kişi, herkes tek', 'Söylediğin sayı kadar el almak.', ['Herkese 13 kart dağıtılır. Sırayla kaç el alacağını söylersin, en az 5’ten başlar.', 'En yüksek sayıyı söyleyen kozu seçer ve başlar.', 'Yere atılan ilk kartın rengine uyarsın, elinde varsa daha büyüğünü atmak zorundasın.', 'O renkten kartın yoksa koz atarsın, kozun da yoksa istediğini.', 'Eli en büyük kart, koz varsa en büyük koz alır. Alan yeni eli başlatır.', 'Bir koz çıkana kadar kozla el başlatılmaz.'], [['İhaleyi tutturan', 'Dediği kadar puan'], ['Tutturamayan', 'Dediği kadar eksi'], ['Diğerleri', 'Aldıkları el kadar puan'], ['Hiç el alamayan', 'İhale kadar eksi']], 'Elinde uzun bir renk varsa kozu ondan seç.'],
  pisti: ['2 kişi ya da 4 kişi eşli', 'Yerdeki kartları toplayıp çok puan yapmak.', ['Herkese dörder kart dağıtılır, yere dört kart açılır.', 'Üstteki kartla aynı değerde kart atarsan yerdekilerin hepsini alırsın.', 'Vale her şeyi alır.', 'Yerde tek kart varken aynısını atarsan pişti yaparsın.', 'Dört kişiyken karşındaki eşindir, puanlarınız birlikte sayılır.'], [['Pişti', '10 puan'], ['Valeyle valeye pişti', '20 puan'], ['Karo onlu', '3 puan'], ['Sinek ikili', '2 puan'], ['As ve vale', '1’er puan'], ['Çok kart alan', '3 puan']], 'Yer boşken daha önce çok çıkmış bir değeri at, rakibin eşini bulması zorlaşır.'],
  tavla: ['2 kişi', 'On beş pulunu kendi evine getirip rakibinden önce toplamak.', ['İki zar atılır, her zar için bir pul oynarsın. Çift gelirse dört kez oynarsın.', 'Rakibin iki ya da daha çok pulu olan haneye giremezsin.', 'Tek duran rakip pulu kırabilirsin, o pul baştan başlar.', 'Kırık pulun varken önce onu içeri sokman gerekir.', 'Bütün pulların evindeyken toplamaya başlarsın.'], null, 'Pullarını tek bırakmamaya çalış, yan yana kapılar rakibi durdurur.'],
  tombala: ['2–10 kişi', 'Çıkan sayılarla kartını doldurmak.', ['Her dört saniyede bir sayı çekilir, kartındaki sayılar kendiliğinden işaretlenir.', 'Bir satırın dolunca “1. çinko”ya bas.', 'Aynı kartta iki satır dolunca “2. çinko”ya, kartın bitince “Tombala”ya bas.', 'Ödülü düğmeye ilk basan alır. 15 saniye kimse basmazsa ilk tamamlayana gider.'], [['1. çinko', 'Ortadaki coinin yüzde 20’si'], ['2. çinko', 'Yüzde 30’u'], ['Tombala', 'Yüzde 50’si']], null],
  satranc: ['2 kişi', 'Rakibin şahını kaçamayacak duruma sokmak.', ['Taşına dokun, gidebileceği kareler yanar, birine dokun.', 'Şahın tehdit altındaysa önce onu kurtarman gerekir.', 'Piyon son sıraya ulaşınca başka taşa dönüşür.', 'Aynı durum üç kez tekrarlanırsa oyun berabere biter.', 'İstediğin an beraberlik teklif edebilirsin.'], null, 'Oyuna ortadaki piyonlar ve atlarla başla.'],
  dama: ['2 kişi', 'Rakibin bütün taşlarını almak ya da hareketsiz bırakmak.', ['Taşlar bir kare ileri ya da yana gider, geri ve çapraz gitmez.', 'Önündeki rakip taşın arkası boşsa üstünden atlayıp alırsın.', 'Alabiliyorsan almak zorundasın, en çok taşı alan yolu seçersin.', 'Son sıraya ulaşan taş dama olur ve her yöne istediği kadar kayar.'], null, null],
  sudoku: ['2–6 kişi', 'Aynı bulmacayı herkesten önce çözmek.', ['Her satırda, her sütunda ve her üçe üçlük kutuda 1’den 9’a kadar sayılar birer kez olmalı.', 'Boş kareye dokun, alttan sayıyı seç. Emin olmadığın sayıyı not olarak yazabilirsin.', 'Hepsini ilk doğru dolduran kazanır.', 'Süre 30 dakikadır.'], null, null],
  penalti: ['2 kişi', 'Rakibinden çok gol atmak.', ['Sırayla oynanır: biri vurur, öbürü kurtarır, sonra yer değişirsiniz.', 'Vururken topa nereden vuracağını seç, sonra hareketli çubuk yeşildeyken vur.', 'Kalede sol ya da sağ yukarı, sol ya da sağ yere atla veya yerinde dur.', 'Eşitlik bozulmazsa en çok 5 penaltı daha atılır, yine eşitse coinler geri döner.'], [['Topun sağına vurursan', 'Top sola gider'], ['Topun altına vurursan', 'Top yukarı gider'], ['Yavaş vuruş', 'O yana atlayan kurtarır'], ['Temiz vuruş (yeşil)', 'Yalnız tam o köşeye atlayan kurtarır'], ['Sert vuruş (kırmızı)', 'Auta gidebilir']], null],
  kapak: ['2 kişi', 'Misketi rakibin kalesine sokmak.', ['Gazoz kapağına dokun, geri çek ve bırak. Ne kadar çekersen o kadar hızlı gider.', 'Fiskeler sırayla atılır: bir sen, bir rakibin.', 'Golü yiyen başlar. Misket ortadayken direkt gol atmak fauldür: gol sayılmaz, misket ortaya döner, sıra rakibe geçer.', '2 gole ilk ulaşan kazanır. Fiske sınırı yoktur.'], null, 'Koyu lekeler yağdır, üstünden geçen daha uzağa kayar.'],
};
const BASKA = [
  ['Sevap Coin nereden gelir?', 'Herkes 1.000 coinle başlar. Her gün girince coin gelir: ilk beş gün 100, sonra beş günde bir ikiye katlanır, 30. gün 6.400 olur. Bir gün kaçırırsan başa dönersin. Üst üste her 4 girişte şans çarkı çevirirsin. Masalardan ve turnuvadan kazandıkların da eklenir. Sevap Coin gerçek para değildir, paraya çevrilmez.'],
  ['Günlük turnuva', 'Her akşam 21.00–22.00 arasında tek oyunun turnuvası olur. Giriş 250 coin; şampiyon 2500 coin ile bütün girişleri alır. Kayıt 20.00’de kapanır; rakibin ve maç saatin o an belli olur. Saatinde “Maça gir”e bas, davet gerekmez. 5 dakika içinde girmeyen elenir. En az 4 kişi gerekir. Berabere biten maç yeniden oynanır, uzayan maç kesilmez.'],
  ['Botlarla oynamak', 'Kimse yokken salonda “Botlarla”yı seç. Sınır yok. Botlara karşı coin kazanılmaz, kaybedilmez.'],
  ['Davet', 'Masa açınca Davet et düğmesiyle üyeleri çağırabilirsin. Çağrılan kişi uygulamadayken kutuyu hemen, değilse açınca görür.'],
  ['Misafir', 'Üye olmayan biri yalnız adını yazarak tavla, satranç, dama, sudoku ve Kapak Maçı oynayabilir. Coin kullanılmaz.'],
];
const GRUP = [['Kart oyunları', ['yuzbir', 'batak', 'pisti']], ['Masa oyunları', ['tavla', 'tombala', 'satranc', 'dama', 'sudoku']], ['Hızlı oyunlar', ['penalti', 'kapak']]];
const adi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad;
export const kuralVar = (k) => !!YAZI[k];

export function nasilSayfasi(kok, oyun) {
  const y = YAZI[oyun];
  if (!y) {
    kok.innerHTML = `<div class="on-sayfa na-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Nasıl oynanır?</h2></div>${GRUP.map(([g, l]) => `<h3 class="bolum">${g}</h3><div class="na-liste ${l.length % 4 ? '' : 'dort'}">${l.map((k) => `<a href="#nasil/${k}">${SIM[k] ?? ''}<b>${adi(k)}</b></a>`).join('')}</div>`).join('')}<h3 class="bolum">Garaj’ın düzeni</h3><section class="kart na-baska">${BASKA.map(([b, m]) => `<details><summary>${b}</summary><p>${m}</p></details>`).join('')}</section></div>`; return () => {};
  }
  const [kim, amac, adim, puan, ipucu] = y;
  kok.innerHTML = `<div class="on-sayfa na-sayfa"><div class="oyunust"><a class="kucuk geri" href="#nasil">← Oyunlar</a><h2>${adi(oyun)}</h2></div>
    <section class="na-amac"><span class="sl-simge">${SIM[oyun] ?? ''}</span><div><small>${kim}</small><p>${amac}</p></div></section>
    <section class="kart na-adim"><ul>${adim.map((x) => `<li>${x}</li>`).join('')}</ul></section>
    ${puan ? `<section class="kart"><table class="na-tablo"><tbody>${puan.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></section>` : ''}
    ${ipucu ? `<p class="na-ipucu"><b>İpucu:</b> ${ipucu}</p>` : ''}<a class="dugme ana" href="#salon/${oyun}">${adi(oyun)} oyna</a></div>`; return () => {};
}
