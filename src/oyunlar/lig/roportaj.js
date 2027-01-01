// Garaj Ligi — antrenman röportajı (saf): Garaj Haber spikerinin beş sorusu, menajerin seçtiği yanıtlar ve bunlardan yazılan haberler.
// Kayıtta yalnız soru numarası ve yanıt harfi durur, bu yüzden buradaki numaralar ve sıralar yayından sonra değiştirilmez; yeni soru yeni numarayla eklenir.
// Hangi çalışmanın yapıldığı maça kadar gizlidir: hiçbir soru ya da yanıt onu ele vermez.
import { KULUPLER } from './kadro.js';
import { rakibi } from './sezon.js';
import { GUN_SAYISI } from './grup.js';
import { KUPA_HAFTA } from './kupa.js';
import { ekle } from './haber.js';
import { karma, zar, karistir } from './ortak.js';

export const SORU_SAYI = 5;
/** Maç röportajları: n hazır yanıtlı soru; soz: sonunda menajer kendi cümlesini yazar. Kayıtta gün, toplantı ve maç sonu için maçın ertesi günüdür. */
export const OTURUM = { on: { ad: 'Maç öncesi röportajı', n: 3 }, son: { ad: 'Maç sonu röportajı', n: 3 }, top: { ad: 'Basın toplantısı', n: 5, soz: true } };
export const SON_SORU = 'Son söz sizin hocam. Konuşmayı nasıl bitirmek istersiniz?';
export const SOZ_EN = 140;
/** Menajerin kendi cümlesi: 3–140 harf; harf, rakam ve noktalama kalır. Olmazsa null. */
export const sonSozTemiz = (x) => { const y = typeof x === 'string' ? x.replace(/[^\p{L}\p{N} .,!?;:'’()-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, SOZ_EN).trim() : ''; return y.length >= 3 ? y : null; };
/** t: kümesi, s: soru, c: üç yanıt. {R}, {R:e}: rakip, gerekirse ekiyle; {S}: biten maçın skoru, menajerin takımı önde. */
export const SORULAR = {
  '01': { t: 'galip', s: 'Son maçı kazandınız. Galibiyetin anahtarı neydi?', c: ['Çocuklar son düdüğe kadar koştu, hepsi bu.', 'Planımız tuttu, rakibi iyi okuduk.', 'Biraz da şans vardı, inkâr etmem.'] },
  '02': { t: 'galip', s: 'Galibiyetten sonra soyunma odasında hava nasıldı?', c: ['Müzik açıldı, kapatamadım.', 'Sakindik; daha çok maç var.', 'Bir gece sevindik, sabah işe döndük.'] },
  '03': { t: 'galip', s: 'Kazandığınız maçta sizi en çok kim memnun etti?', c: ['İsim vermem, takım kazandı.', 'Yedekten girenler maçı değiştirdi.', 'Kalecimizin hakkını yemeyelim.'] },
  '04': { t: 'galip', s: 'Bu galibiyet rakiplere bir mesaj mıydı?', c: ['Evet, herkes yerini bilsin.', 'Mesajı sezon sonunda veririz.', 'Biz kimseye mesaj atmayız, puan alırız.'] },
  '05': { t: 'maglup', s: 'Son maçı kaybettiniz. Ne eksikti?', c: ['Bitiricilik eksikti, girdiğimizi atamadık.', 'Konsantrasyonumuz dağıldı, sorumlusu benim.', 'Eksik yoktu, top girmedi.'] },
  '06': { t: 'maglup', s: 'Yenilginin ardından takımla ne konuştunuz?', c: ['Az konuştuk, çok izledik.', 'Başınızı kaldırın dedim.', 'Sesim biraz yükseldi, saklamayayım.'] },
  '07': { t: 'maglup', s: 'Taraftar yenilgiye üzgün. Onlara ne söylersiniz?', c: ['Haklılar, telafi edeceğiz.', 'Sabır istiyorum, doğru yoldayız.', 'Bir maçla sezon bitmez.'] },
  '08': { t: 'maglup', s: 'Kaybettiğiniz maçta hakem kararlarını nasıl buldunuz?', c: ['Hakemi konuşmam, kendimize bakarım.', 'Bir iki düdük canımı sıktı.', 'Hakem iyiydi, biz kötüydük.'] },
  10: { t: 'beraber', s: 'Son maçta eşitlik bozulmadı. Bir puan kazanç mı, kayıp mı?', c: ['Kayıp; kazanacak maçtı.', 'Kazanç; zor maçtan puanla çıktık.', 'Cetvele sezon sonunda bakarım.'] },
  11: { t: 'beraber', s: 'Berabere giden maçta neden daha fazla risk almadınız?', c: ['Aldık, top girmedi.', 'Elimizdekini korumak istedik.', 'Geriye dönsem bir forvet daha sokardım.'] },
  12: { t: 'beraber', s: 'Beraberlikten sonra oyuncularınızın yüzü asıktı. Neden?', c: ['Kazanmaya alıştılar, güzel bir dert.', 'Yorgunluktandır, geçer.', 'Asık yüz iyidir, sonraki maçta işe yarar.'] },
  13: { t: 'beraber', s: 'Eşitliği bozacak golü kim atmalıydı?', c: ['Kimseyi işaret etmem.', 'Hepimiz; ben dahil.', 'Kaleye bakan herkes.'] },
  14: { t: 'ilk', s: 'Sezona hazır mısınız?', c: ['Hazırız, keşke bugün başlasa.', 'Eksiğimiz var, yetişecek.', 'Sahada göreceksiniz.'] },
  15: { t: 'ilk', s: 'Bu sezon için hedefiniz ne?', c: ['Zirve. Başka cevap bilmiyorum.', 'Önce yerimizi sağlama alalım.', 'Maç maç gideceğiz, klasik ama doğru.'] },
  16: { t: 'ilk', s: 'Kadronuzu gördüğünüzde ilk ne düşündünüz?', c: ['Bu takımla her maça çıkarım.', 'İş çok, kolları sıvadım.', 'Gençlere bayıldım.'] },
  17: { t: 'ilk', s: 'Garaj Ligi’nin favorisi sizce kim?', c: ['Biziz.', 'Favori olmak başa bela, başkası olsun.', 'En çok çalışan kimse o.'] },
  20: { t: 'rakip', s: 'Sırada {R} var. Nasıl bir maç bekliyorsunuz?', c: ['Zor maç, ama bizim maçımız.', 'Gollü geçer, tribün hazır olsun.', 'Sabırlı oynayan kazanır.'] },
  21: { t: 'rakip', s: '{R:in} en tehlikeli yanı sizce ne?', c: ['Hızlı çıkıyorlar, önlemimizi aldık.', 'Duran toplarda dikkatli olacağız.', 'Onlar bizim tehlikemizi düşünsün.'] },
  22: { t: 'rakip', s: '{R:e} karşı ilk 11 kafanızda belli mi?', c: ['Belli, ama size söylemem.', 'Bir iki yer için hâlâ düşünüyorum.', 'Antrenmanda en çok isteyen oynar.'] },
  23: { t: 'rakip', s: '{R} maçında beraberliğe razı olur musunuz?', c: ['Asla, kazanmaya çıkıyoruz.', 'Son dakikaya göre değişir.', 'Bir puan cepte durur, ama üçü isterim.'] },
  24: { t: 'rakip', s: '{R} cephesine bir şey söylemek ister misiniz?', c: ['Başarılar, ama bizden sonra.', 'Sahada konuşuruz.', 'Çaylar maçtan sonra bizden.'] },
  25: { t: 'rakip', s: '{R:i} ne kadar incelediniz?', c: ['Uykumda bile izliyorum.', 'Yeterince; asıl işimiz kendimizle.', 'Bütün maçlarını seyrettik.'] },
  26: { t: 'rakip', s: '{R} karşısında skor tahmininiz var mı?', c: ['İki farkla biz.', 'Tahmin yapmam, maç yaparım.', 'Bir gol fazlası bize yeter.'] },
  27: { t: 'rakip', s: '{R} maçı sezonun dönüm noktası olabilir mi?', c: ['Her maç öyle.', 'Evet, bunu oyuncular da biliyor.', 'Abartmayalım, üç puanlık bir maç.'] },
  30: { t: 'takim', s: 'Takımın kondisyonundan memnun musunuz?', c: ['Çok iyiyiz, doksan dakika koşarız.', 'Yorgunluk var, yönetiyoruz.', 'Daha iyisi olur, çalışıyoruz.'] },
  31: { t: 'takim', s: 'Genç oyunculara daha çok süre verecek misiniz?', c: ['Hak eden oynar, yaşına bakmam.', 'Yavaş yavaş; acele ettirmem.', 'Evet, gelecek onların.'] },
  32: { t: 'takim', s: 'Yedek kalan oyuncular mutsuz mu?', c: ['Mutsuzlar ve bunu seviyorum.', 'Kapım açık, konuşuyoruz.', 'Takımda yedek yok, sırası gelen var.'] },
  33: { t: 'takim', s: 'Transfer yapacak mısınız?', c: ['Gözümüz açık, fırsat olursa neden olmasın.', 'Elimdeki kadro bana yeter.', 'Kasaya sormak lazım.'] },
  34: { t: 'takim', s: 'Kaptanınız sahada sizin sesiniz mi?', c: ['Benden iyi anlatıyor.', 'Takımda on bir kaptan var.', 'Evet, arada beni de susturuyor.'] },
  35: { t: 'takim', s: 'Takım içinde en çok kim güldürüyor?', c: ['Söylersem yarın şımarır.', 'Malzemecimiz rakipsiz.', 'Ben; kimse gülmüyor ama.'] },
  36: { t: 'takim', s: 'Sakatlıklar sizi endişelendiriyor mu?', c: ['Futbolun içinde var, çözeriz.', 'Evet, kimseyi riske atmam.', 'Kadromuz geniş, korkmuyorum.'] },
  37: { t: 'takim', s: 'Oyuncularınızdan en çok ne istiyorsunuz?', c: ['Cesaret.', 'Disiplin; gerisi gelir.', 'Keyif alsınlar, top onları bulur.'] },
  40: { t: 'taraftar', s: 'Tribünlere bir mesajınız var mı?', c: ['Sesinizi sahada duyuyoruz, devam.', 'Siz varsanız biz bir kişi fazlayız.', 'Atkıları hazırlayın.'] },
  41: { t: 'taraftar', s: 'Taraftar gruplarıyla aranız nasıl?', c: ['Aile gibiyiz.', 'Arada kızıyorlar, haklılar.', 'Besteleri ezberledim.'] },
  42: { t: 'taraftar', s: 'İç sahada oynamak size ne katıyor?', c: ['Bir gol önde başlıyoruz.', 'Rakibin dizleri titriyor.', 'Güven veriyor, ama maçı saha kazanır.'] },
  43: { t: 'taraftar', s: 'Deplasmana gelen taraftarlara ne söylersiniz?', c: ['Yol parası benden olsa keşke.', 'Onlar için kazanmak istiyoruz.', 'Emeklerini boşa çıkarmayız.'] },
  44: { t: 'taraftar', s: 'Sosyal medyada hakkınızda yazılanları okuyor musunuz?', c: ['Okumam, uykum kaçmasın.', 'Hepsini okurum, bazıları komik.', 'Eleştiri iyidir, hakaret değil.'] },
  45: { t: 'taraftar', s: 'Stadınızın havasını bir kelimeyle anlatır mısınız?', c: ['Ateş.', 'Ev.', 'Gürültü.'] },
  46: { t: 'taraftar', s: 'Çocuk taraftarlar sizi örnek alıyor. Onlara öğüdünüz ne?', c: ['Önce okul, sonra top.', 'Kaybetmekten korkmasınlar.', 'Arkadaşlarını topa küstürmesinler.'] },
  47: { t: 'taraftar', s: 'Taraftar en çok hangi maçı bekliyor?', c: ['Sıradakini.', 'Derbiyi, tabii ki.', 'Kupa finalini; biz de bekliyoruz.'] },
  50: { t: 'sohbet', s: 'Maçtan önce bir uğurunuz var mı?', c: ['Hep aynı atkı.', 'Uğura inanmam, çaya inanırım.', 'Var, söylersem bozulur.'] },
  51: { t: 'sohbet', s: 'Garaj’daki dostlarınızla aynı ligde yarışmak nasıl?', c: ['Doksan dakika dost değiliz.', 'Keyifli; kaybeden çayı koyar.', 'Kazanınca çok güzel.'] },
  52: { t: 'sohbet', s: 'Menajerliğin en zor yanı ne?', c: ['İlk 11’i açıklamak.', 'Maç gecesi uyuyamamak.', 'Röportajlar.'] },
  53: { t: 'sohbet', s: 'Rakip menajerlerden en çok kimden çekiniyorsunuz?', c: ['Kimseden.', 'Sessiz olanlardan.', 'Gece geç saatte transfer yapandan.'] },
  54: { t: 'sohbet', s: 'Dün gece kaç saat uyudunuz?', c: ['Sekiz saat, içim rahat.', 'Üç; taktik tahtasıyla uyudum.', 'Saymadım, çok çay içtim.'] },
  55: { t: 'sohbet', s: 'Sevap Coin kasanız ne durumda?', c: ['Dolu, sormayın borç isterler.', 'Takıma harcadım, pişman değilim.', 'Bu soruyu geçelim.'] },
  56: { t: 'sohbet', s: 'Şampiyon olursanız ilk ne yaparsınız?', c: ['Garajda herkese çay.', 'Kupayla uyurum.', 'Önce olalım, sonra konuşuruz.'] },
  57: { t: 'sohbet', s: 'Hangi şarkı takımınızı en iyi anlatır?', c: ['Davulu bol bir marş.', 'Ağır başlayıp sonda coşan bir şarkı.', 'Tribünün son bestesi.'] },
  58: { t: 'sohbet', s: 'Bugün kendinize on üzerinden kaç verirsiniz?', c: ['On; mütevazılık yorucu.', 'Yedi, geliştiriyoruz.', 'Notu taraftar verir.'] },
  59: { t: 'sohbet', s: 'Son olarak, bu akşam için tek cümle?', c: ['Bizi izlemeye devam edin.', 'Söz bitti, sıra sahada.', 'Çayınızı alın, ekran başına geçin.'] },
  60: { t: 'once', s: '{R} maçına saatler kaldı. Heyecan var mı?', c: ['Var, yoksa bırakırdım bu işi.', 'Bizde heyecan değil hazırlık var.', 'Ellerim titriyor, yazmayın bunu.'] },
  61: { t: 'once', s: 'Oyuncularınıza maç öncesi son sözünüz ne olacak?', c: ['Keyif alın, gerisi gelir.', 'Kimseye bakmayın, topa bakın.', 'Söz bitti, çıkın oynayın.'] },
  62: { t: 'once', s: 'Bu akşam tribünden ne bekliyorsunuz?', c: ['İlk dakikadan son düdüğe kadar ses.', 'Sabır; gol gelecek.', 'Rakip konuşamasın yeter.'] },
  63: { t: 'once', s: '{R} karşısında sürpriz bir isim görecek miyiz?', c: ['Kadroyu görünce konuşuruz.', 'Sürpriz yok, hak eden oynar.', 'Olabilir, siz kameraları hazırlayın.'] },
  64: { t: 'once', s: 'Takım otobüsünde hava nasıldı?', c: ['Sessizdi, herkes odaklandı.', 'Şarkılar bitmedi.', 'Ben uyudum, onlara sorun.'] },
  65: { t: 'once', s: 'Bu akşam kazanan taraf olmak için tek şart ne?', c: ['İlk golü atmak.', 'Hatasız oynamak.', 'Bizden çok istememeleri.'] },
  66: { t: 'tgalip', s: '{R} karşısında {S} kazandınız. Maçın kırılma anı neydi?', c: ['İlk düdük; iyi başladık.', 'Kalecimizin kurtarışı.', 'Golden sonra geri çekilmememiz.'] },
  67: { t: 'tgalip', s: 'Üç puanı hak ettiniz mi?', c: ['Sonuna kadar.', 'Kıl payı, ama evet.', 'Skor tabelası öyle diyor.'] },
  68: { t: 'tgalip', s: '{R:i} yenmek takıma ne kazandırdı?', c: ['Üç puan ve güven.', 'Artık bizi ciddiye alacaklar.', 'Güzel bir uyku.'] },
  69: { t: 'tgalip', s: 'Bu galibiyeti kime armağan ediyorsunuz?', c: ['Tribünlere.', 'Çalışan herkese.', 'Bize inanmayanlara.'] },
  70: { t: 'tgalip', s: 'Maçın son bölümünde neler hissettiniz?', c: ['Saate baktım, geçmedi.', 'Rahattım, takım hazırdı.', 'Üç bardak çay bitirdim.'] },
  71: { t: 'tmaglup', s: '{R} karşısında {S} kaybettiniz. Maç nerede koptu?', c: ['Yediğimiz ilk golde.', 'Kaçırdığımız fırsatlarda.', 'Ben geç değişiklik yaptım.'] },
  72: { t: 'tmaglup', s: 'Bu yenilginin sorumlusu kim?', c: ['Benim, başka isim aramayın.', 'Hep birlikte kaybettik.', 'Futbol; bazen böyle.'] },
  73: { t: 'tmaglup', s: '{R} sizden daha mı iyiydi?', c: ['Bu akşam evet.', 'Hayır, daha şanslıydı.', 'Daha çok istediler.'] },
  74: { t: 'tmaglup', s: 'Yenilgiden ne ders çıkardınız?', c: ['Maç bitmeden sevinmemek.', 'Topu daha sakin kullanmak.', 'Dersimizi aldık, içeride konuşuruz.'] },
  75: { t: 'tmaglup', s: 'Oyuncularınız sahadan üzgün ayrıldı. Nasıl toparlanacaklar?', c: ['Yarın sabah sahada.', 'Birbirlerine sarılarak.', 'Sonraki maçı kazanarak.'] },
  76: { t: 'tberaber', s: '{R} ile {S} berabere kaldınız. Skor adil mi?', c: ['Adil, iki taraf da istedi.', 'Hayır, biz daha yakındık.', 'Adalet başka salonda.'] },
  77: { t: 'tberaber', s: 'Maçı kazanmaya ne kadar yakındınız?', c: ['Bir karış.', 'Son pas eksikti.', 'Kaybetmeye de yakındık.'] },
  78: { t: 'tberaber', s: '{R} karşısında bir puan yeter mi?', c: ['Yetmez, ama aldık.', 'Bu akşam için yeter.', 'Sezon sonu belli olur.'] },
  79: { t: 'tberaber', s: 'Maç biterken kenarda ne söylüyordunuz?', c: ['Yayına uygun değil.', 'İleri çıkın, diyordum.', 'Dua ediyordum.'] },
  80: { t: 'tberaber', s: 'Bu beraberlik sizi kızdırdı mı?', c: ['Biraz, yarına geçer.', 'Hayır, takım iyi direndi.', 'Kızmam, not alırım.'] },
  81: { t: 'mac', s: 'Maçtan önceki planınız sahada tuttu mu?', c: ['Çoğu tuttu.', 'İlk yirmi dakika evet.', 'Plan başka, maç başka.'] },
  82: { t: 'mac', s: 'Maçın adamı sizce kimdi?', c: ['On bir kişi.', 'Kalecimiz.', 'Tribündeki ses.'] },
  83: { t: 'mac', s: 'Hakemin yönetiminden memnun musunuz?', c: ['İyi yönetti.', 'Bir pozisyonu izlemem lazım.', 'Hakem konuşulmayan maç güzeldir.'] },
  84: { t: 'mac', s: 'Bu maçı yeniden oynasanız neyi değiştirirdiniz?', c: ['Hiçbir şeyi.', 'İlk 11’de bir ismi.', 'Başlangıç tempomuzu.'] },
  85: { t: 'mac', s: 'Maç sırasında en çok neye kızdınız?', c: ['Kolay kaybedilen toplara.', 'Kendime.', 'Kimseye, keyif aldım.'] },
  86: { t: 'mac', s: 'Takımın koşu temposu yeterli miydi?', c: ['Fazlasıyla.', 'Son bölümde düştük.', 'Daha çok koşacağız.'] },
  87: { t: 'mac', s: '{R} menajerine maç sonunda ne dediniz?', c: ['Tebrik ettim.', 'Çaya davet ettim.', 'El sıkıştık, o kadar.'] },
  88: { t: 'mac', s: 'Bu maçtan akılda ne kalacak?', c: ['Tribünler.', 'Skor.', 'Son dakikalar.'] },
};
const KUME = {}; for (const [id, x] of Object.entries(SORULAR)) (KUME[x.t] ??= []).push(id); for (const l of Object.values(KUME)) l.sort();
const doldur = (x, r, m) => x.replace(/\{R(?::(\w+))?\}/g, (_, e) => (e ? ekle(KULUPLER[r].ad, e) : KULUPLER[r].ad)).replace('{S}', m);
const sorusu = (id, r, m) => ({ id, s: doldur(SORULAR[id].s, r, m), c: SORULAR[id].c, ...(r === null ? {} : { r }), ...(m ? { m } : {}) });
/** Menajerin son maçı: {r: rakip, m: '2-1', t: kümesi}; oynamadıysa null. */
function sonMaci(s) { const m = s.sonMac; if (!m) return null; const t = m.e === s.kulup ? 0 : 1; const f = m.skor[t] - m.skor[1 - t]; return { r: t ? m.e : m.d, m: `${m.skor[t]}-${m.skor[1 - t]}`, t: f > 0 ? 'galip' : f < 0 ? 'maglup' : 'beraber' }; }
/** Oturum bugün yapılabilir mi? on: bu akşam maçı var; son ve top: dün akşam oynadı. */
export function oturumAcik(s, tur) {
  if (tur === 'on') return s.gun < GUN_SAYISI && rakibi(s, s.kulup) !== null; const m = s.sonMac; if (!m || !s.gun) return false;
  const kupaGecesi = s.kg > 0 && s.hafta === KUPA_HAFTA[s.kg - 1]; return kupaGecesi ? !!m.kupa && (m.kg ?? m.gece) === s.kg - 1 : !m.kupa && m.h === s.hafta - 1;
}
/** n: 1–3 antrenman ya da OTURUM anahtarı. Sorulacak sorular: [{id, s, c: [3 yanıt], r?, m?}]. Aynı gün hiçbir soru tekrarlanmaz. */
export function sorular(s, u, n) {
  const r = rakibi(s, s.sahip?.[u] ?? s.kulup); const sira = (t) => karistir(KUME[t], zar(`${s.tohum}|roportaj|${s.no ?? 1}|${s.gun}|${u}|${t}`)); const i = n - 1; const b = sonMaci(s); const al = (l, k, m) => l.map(([t, y]) => sorusu(sira(t)[y], k, m));
  if (n === 'on') return al([['once', 0], ['rakip', 3], ['once', 1]], r); if (n === 'son') return al([[b.t, 3], ['mac', 0], ['taraftar', 3]], b.r, b.m); if (n === 'top') { const t = sira(`t${b.t}`); const ilk = KUME[`t${b.t}`][0]; const [x, y] = t.filter((id) => id !== ilk); const [, m1, m2] = sira('mac'); return [ilk, x, m1, y, m2].map((id) => sorusu(id, b.r, b.m)); } // toplantı skorun sorulduğu soruyla açılır
  return al([[b?.t ?? 'ilk', i], r === null ? ['sohbet', i + 3] : ['rakip', i], ['takim', i], ['taraftar', i], ['sohbet', i]], r);
}
/** Kayıt: yanıtların sırası (0–2) harfe çevrilir. */
export const kodla = (l, y, soz) => ({ q: l.map((x, i) => `${x.id}${'abc'[y[i]]}`).join(''), ...(l[0].r === undefined ? {} : { r: l[0].r }), ...(l[0].m ? { m: l[0].m } : {}), ...(soz ? { y: soz } : {}) });
/** Kayıttan sorular ve verilen yanıtlar: [{s, c}]. Bozuk kayıt null. */
export function coz(x) {
  if (typeof x?.q !== 'string' || !/^(\d\d[abc]){3}((\d\d[abc]){2})?$/.test(x.q) || (x.m !== undefined && !/^\d{1,2}-\d{1,2}$/.test(x.m))) return null; const r = x.r ?? null; if (r !== null && !(Number.isInteger(r) && r >= 0 && r < KULUPLER.length)) return null;
  const l = x.q.match(/.{3}/g).map((y) => [y.slice(0, 2), 'abc'.indexOf(y[2])]); if (new Set(l.map(([id]) => id)).size !== l.length || l.some(([id]) => !Object.hasOwn(SORULAR, id) || (r === null && SORULAR[id].s.includes('{R')) || (x.m === undefined && SORULAR[id].s.includes('{S}')))) return null;
  return l.map(([id, i]) => ({ s: doldur(SORULAR[id].s, r, x.m), c: SORULAR[id].c[i] }));
}
/** Yöneticinin oto yanıtları. */
export const otoYanit = (s, u, n) => { const r = zar(`${s.tohum}|otoyanit|${s.gun}|${u}|${n}`); return Array.from({ length: SORU_SAYI }, () => Math.floor(r() * 3)); };
/** Bültende okunan en çok menajer sayısı; ötekiler yalnız haber listesinde durur. */
const BULTEN_EN = 3;
const ETIKET = { on: 'Maç öncesi', son: 'Maç sonu röportajı', top: 'Basın toplantısı' };
/** l: [{u, g, n, q, r, m, y, z}]. ad(u): üyenin adı, kulup(u): kulübünün sırası. En yenisi üstte. sessiz: bültende okunmaz; okunan: bültende govde yerine okunan kısmı. */
export function roportajHaberleri(l, { ad, kulup }) {
  const okunan = new Set(); return l.map((x) => ({ x, sc: coz(x), k: kulup(x.u), soz: x.n === 'top' ? sonSozTemiz(x.y) : null })).filter((y) => y.sc && y.k !== undefined && (y.x.n !== 'top' || y.soz)).sort((a, b) => b.x.z - a.x.z || (a.x.u < b.x.u ? -1 : 1)).map(({ x, sc, k, soz }) => {
    const sessiz = !soz && (okunan.has(x.u) || okunan.size >= BULTEN_EN); if (!sessiz && !soz) okunan.add(x.u); const one = karma(`${x.q}|${x.u}`) % sc.length; const K = KULUPLER[k].ad; const R = x.r === undefined ? '' : KULUPLER[x.r].ad; const govde = sc.map((y) => `Soru: ${y.s} Yanıt: ${y.c}`); const son = soz && `Menajer konuşmayı şöyle bitirdi: “${soz}”`;
    const ozet = { on: `${K} menajeri ${ad(x.u)}, ${R} maçından önce Garaj Haber’e konuştu.`, son: `${K} menajeri ${ad(x.u)}, ${R} maçının ardından saha kenarında soruları yanıtladı.`, top: `${K} menajeri ${ad(x.u)}, ${R} maçının ardından basın toplantısı düzenledi.` }[x.n] ?? `${K} menajeri ${ad(x.u)}, ${x.n}. antrenmanın ardından Garaj Haber’in sorularını yanıtladı.`;
    return { etiket: ETIKET[x.n] ?? 'Basın', bolum: 'basin', u: x.u, z: x.z, k, sc, ...(soz ? { salon: true } : {}), ...(sessiz ? { sessiz } : {}), baslik: soz ? `${K} menajeri konuşmayı şöyle bitirdi: “${soz}”` : `${K} menajeri: “${sc[one].c}”`, ozet, govde: soz ? [...govde, son] : govde, okunan: soz ? [govde[0], son] : [govde[one], govde[(one + 1) % govde.length]] };
  });
}
