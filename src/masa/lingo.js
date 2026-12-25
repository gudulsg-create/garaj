// Garaj — Lingo (2–6 kişi, saf). Herkes aynı 5 kelimeyi kendi hızında arar; ilk harf açıktır, her kelimede 5 hak vardır.
// Kelimeler masanın başlama anından çıkar. Puanı en yüksek olan, eşitlikte önce bitiren kazanır.
import { bol } from './ortak.js';
import { kelimeler, kelimeMi, uretec, karisik } from './kelime-ortak.js';

export const LINGO_SURE = 480; // bütün oyun için saniye
export const HAK = 5;
export const KELIME_SAYISI = 5;
export const PUAN = [100, 80, 60, 40, 20]; // kaçıncı tahminde bilindiğine göre
export const HARF_SAYISI = { 5: '5 harf', 4: '4 harf', 6: '6 harf' };
/** Sorulan kelimeler: herkesin bildiği, yalın kelimeler. Tahminde bütün sözlük geçer. */
export const SORU = {
  4: 'acil açık adam ağaç akıl alan alay alçı alet alın altı amca anne araç arka arpa asit aşçı ateş avcı avuç ayak ayar ayna aynı balo bant bina biri boru boya buğu bura cami ceza ciro çare çatı çene çift çivi dayı dede defa dere deri ders dost dört ekin ekip elli elma emek emir erik eşek eşya etek evet evli fare fark film fren gece gemi geri gıda gibi güve halı hata hava hece hile hoca ışık iğne ikiz ilaç ince inek ipek isim kafa kale kalp kapı kare kart kasa kase kaya kaza keçi kedi kırk kısa kira koku kola konu koro kova koyu koza kule kuru kutu kuzu küpe küre leke lise maaş mama masa mavi maya mert mide moda mont nane neşe nota ocak odun oluk ordu orta otel otuz oval oyun ödev ödül öfke öğüt ölçü ömür önce örtü övgü özel paça pano para park pide plan ring rota rüya saat salı sarı sert sıra sıvı soba soda soru spor süre şaka şans şeri tane tava taze tost tren turp uçak umut usta uyku uzun ülke ürün üzüm vade vali vazo vida yaka yara yarı yazı yedi yeni yine yurt yüce zarf zeka',
  5: 'akrep albüm altın arıza armut asker astım bahçe bakır balık balon banka banyo barış başak başka bavul bayan bayat bebek beden belge benek beşik beton beyaz beyin bıçak biber bilet bilgi bitki boğaz böcek bölge börek bugün bulut burun bütçe bütün büyük cacık cadde canlı çabuk çadır çamur çanak çanta çarşı çatal çayır çekiç çelik çeşit çeşme çevre çiçek çilek çizgi çizme çoban çocuk çorap çorba çubuk dalga damat damla davet davul defne değer delik deney deniz dergi dikiş dilek direk doğru dolap dolar dolma domuz dosya duman durak duvar duygu düğme düğün dünya düzen ekmek ekran elmas emlak engel engin enkaz erkek eşarp evrak eylül fakir falan fener fırça fırın fidan fikir filiz forma gazoz gelin genel geniş gider giriş gitar giysi gölge görev gurur gümüş güneş güreş güzel haber hafta halat halka hamam hamsi hamur hasat hasta havlu havuç havuz hayal hayat hayır hedef helva hesap hızlı horoz hurda hurma huzur ıslak ıslık içten ihale ihbar imkan incir insan iplik ipucu irmik istek işlem jeton jilet kabak kablo kabuk kader kadın kahve kalem kalın kamış kanal kanat kanun kapak karga karne kasap kasım kaşar kaşık kavak kavga kavun kayak kaygı kayık kayıt kazak kazan kebap kemer kenar kepçe keser keten kılıç kıyma kiraz kireç kitap kolay komik komşu konak konuk konut kopya koyun kömür köpek köprü kredi krema kukla kulak kumaş kumru kurak kural kurye kuzey küçük kürek kürsü kütük lamba larva lider liman limon liste madde maden makas manav marka marul masaj masal mayıs melek melon merak mesaj metal metin metro meyve mezar mezun minik miras model moral motor müdür mühür müzik namaz namlu nehir nesil ninni nisan nohut nokta orman ortak ödünç ölçek önder ördek örnek özgür paket palto pamuk panda parça parti pasta pazar pembe perde peron petek pınar pilav pilot polis posta radyo rakam rakip rapor reçel resim robot roket roman rozet sabah sabır sabun sahil sahne sakal sakız salça salon sanat saray sarma savaş savcı sayfa sebep sebze seçim sedir sehpa selam sepet serin sıcak sınav sınıf sınır silgi simit sinek sirke siyah soğan soğuk sokak sonuç sorun sucuk sulak sürgü şapka şarap şarkı şehir şeker şerit şoför tabak tablo tahta takım taksi taraf tarak tarım tarih tarla tatil tatlı tavan tavla tavuk tekne temel temiz tenis tepsi terzi teyze tilki tokat toplu topuk torba torun trafo tuğla turna turşu tuzak tünel türkü uçmak uzman üçgen ünlem vagon vakit valiz vapur vatan verem vişne vücut yakın yalan yamaç yanak yarın yarış yatak yatay yayın yayla yazar yemek yemiş yeşil yetki yılan yokuş yolcu yorum yosun yunus yürek yüzey yüzük zafer zaman zarar zebra zehir zemin ziyan zurna',
  6: 'ağabey akraba aktris avukat badana bakkal balina balkon bardak barmen başarı başkan bayrak bayram bilgin bilmek bodrum boncuk bozkır broşür bulmak cetvel cevher cımbız cüzdan çakmak çarşaf çekmek çember çevrim çılgın çıplak çiftçi dakika davacı defter değnek demlik deprem dernek destan destek devlet dikkat dirsek doktor dolmuş dükkan düşman eczane eğitim elbise emekli enerji eyalet fanila fatura fındık fıstık fincan futbol gazete geçmek gelmek gerçek gezgin gömlek gözlük günlük hamile harika harita harman hayvan hazine heykel hırsız hikaye hizmet ızgara ikindi ilgili inşaat kalkan kamera kamyon kanepe kaptan karpuz kartal karton kavşak kaynak kazanç koltuk konser kovboy kravat kurban kuyruk kültür lahana leylek macera makara mantar market maymun mektup melodi mendil mercan mercek merkez mermer mevsim meydan mikrop minder modern mutfak numara okumak omurga orkide oturum ödenek özveri pancar parfüm parmak paspas pastel peçete peynir pırasa pijama piknik pirinç portre pusula reçete rehber reklam rüzgar sağlık salata sandık saniye servis sevinç sincap sistem sosyal soygun sümbül sürücü şelale şimşek tabela tablet takvim tavşan tembel temmuz terlik tırnak toplam toprak torpil trafik turist uçurum ulaşım ustura uyanık üretim vitrin yanlış yaprak yardım yastık yazmak yelken yengeç yetmek yıldız yoğurt yoldaş yorgan yorgun yüksek zambak zengin zeytin zincir zürafa',
};
const sorular = {};
export const sorulacak = (n) => (sorular[n] ??= SORU[n].split(' '));

/** Harf başına 2: doğru yerde, 1: kelimede var ama yeri yanlış, 0: yok. Aynı harf kelimedekinden çok işaretlenmez. */
export function isaretle(tahmin, cevap) {
  const s = Array(cevap.length).fill(0); const kalan = {}; for (let i = 0; i < cevap.length; i++) { if (tahmin[i] === cevap[i]) s[i] = 2; else kalan[cevap[i]] = (kalan[cevap[i]] ?? 0) + 1; }
  for (let i = 0; i < cevap.length; i++) if (!s[i] && kalan[tahmin[i]] > 0) { s[i] = 1; kalan[tahmin[i]]--; } return s;
}
const bellek = {};
export function lingoKelimeleri(tohum, n) { const k = `${tohum}/${n}`; return (bellek[k] ??= karisik(sorulacak(n), uretec(`${tohum}#lingo`)).slice(0, KELIME_SAYISI)); }
/** Tahmin kabul edilir mi? Edilmezse nedeni döner; hak gitmez. */
export function tahminHatasi(t, cevap) { if (t.length !== cevap.length) return `${cevap.length} harfli bir kelime yaz.`; if (t[0] !== cevap[0]) return 'Kelime açık olan ilk harfle başlamalı.'; return kelimeMi(t) ? '' : 'Bu kelime sözlükte yok.'; }

export function lingoKur({ n, bahis, ek, tohum }) {
  return { oyun: 'lingo', n, bahis, tohum, harf: ek, kelime: lingoKelimeleri(tohum, ek), faz: 'oyna', sira: -1, el: 1, aktif: Array(n).fill(true), oyuncu: Array.from({ length: n }, () => ({ tahmin: Array.from({ length: KELIME_SAYISI }, () => []), k: 0, puan: 0, bitti: 0 })), bitti: null };
}
/** t|kaçıncı kelime|kaçıncı tahmin|kelime. Aynı tahmin iki kez gelirse sayılmaz. */
export function lingoUygula(s, i, h, deger, z = 0) {
  const [x, k, t, w] = h.split('|'); if (x !== 't' || !/^\d$/.test(k) || !/^\d$/.test(t) || !w) throw new Error('Geçersiz hamle'); const o = s.oyuncu[i];
  if (o.bitti || Number(k) !== o.k || Number(t) !== o.tahmin[o.k].length || tahminHatasi(w, s.kelime[o.k])) return;
  o.tahmin[o.k].push(w); const bildi = w === s.kelime[o.k]; if (bildi) o.puan += PUAN[o.tahmin[o.k].length - 1];
  if (bildi || o.tahmin[o.k].length >= HAK) { o.k++; if (o.k >= KELIME_SAYISI) o.bitti = z || 1; } bak(s);
}
const bak = (s) => { if (s.aktif.every((a, i) => !a || s.oyuncu[i].bitti)) lingoBitir(s); };
export function lingoBitir(s) {
  const ac = s.aktif.map((a, i) => (a ? i : -1)).filter((i) => i >= 0); const en = Math.max(...ac.map((i) => s.oyuncu[i].puan)); const l = ac.filter((i) => s.oyuncu[i].puan === en); const sure = (i) => s.oyuncu[i].bitti || Infinity;
  const ilk = Math.min(...l.map(sure)); const kim = l.filter((i) => sure(i) === ilk); s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden: 'kelimepuan' };
}
export function lingoDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; const l = s.aktif.map((a, j) => (a ? j : -1)).filter((j) => j >= 0); if (l.length === 1) s.bitti = { pay: bol(s.n * s.bahis, l, s.n), kazanan: l, neden: 'kalan' }; else if (l.length) bak(s); }

/** Botun tahmini: eldeki işaretlere uyan bir kelime. Bazen bilinen kelimelerden, bazen bütün sözlükten seçer. */
export function lingoBot(s, i, r) {
  const o = s.oyuncu[i]; const cevap = s.kelime[o.k]; const once = o.tahmin[o.k]; const uyar = (w) => w[0] === cevap[0] && once.every((t) => w !== t && isaretle(t, cevap).join() === isaretle(t, w).join());
  const l = (r(3) ? kelimeler(s.harf) : sorulacak(s.harf)).filter(uyar); return l.length ? l[r(l.length)] : cevap;
}
