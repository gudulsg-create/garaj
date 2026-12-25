// Kapış! — her paket seçeneğinin gizli değeri (1–100). Artırma bitince takımın değer toplamı kategoriyi belirler.
// Değerler oyun sırasında gösterilmez; kategori sonunda açılır. Satır biçimi: Seçenek=değer
import { PAKETLER } from './paketler.js';
import { HAFTALIK } from './haftalik.js';

const PAKET_ADLARI = Object.fromEntries(PAKETLER.map((p) => [p.id, p.ad]));

const HAM = {
  'superlig-yildizlar': `
Victor Osimhen (Galatasaray)=97
Rafael Leão (Galatasaray)=93
Mohamed Salah (Trabzonspor)=92
Mason Greenwood (Fenerbahçe)=90
Dušan Vlahović (Beşiktaş)=86
Barış Alper Yılmaz (Galatasaray)=85
Kerem Aktürkoğlu (Fenerbahçe)=84
Leandro Trossard (Beşiktaş)=83
Orkun Kökçü (Beşiktaş)=82
Mattéo Guendouzi (Fenerbahçe)=82
André Onana (Trabzonspor)=80
Gabriel Sara (Galatasaray)=80
Aleksey Batrakov (Galatasaray)=78
Davinson Sánchez (Galatasaray)=77
Yunus Akgün (Galatasaray)=76
Ernest Poku (Beşiktaş)=75
Jayden Oosterwolde (Fenerbahçe)=74
Franculino (Trabzonspor)=72`,
  'dunya-yildizlari': `
Lamine Yamal=98
Kylian Mbappé=97
Harry Kane=96
Erling Haaland=94
Ousmane Dembélé=91
Vinícius Jr.=91
Lionel Messi=90
Jude Bellingham=90
Michael Olise=89
Vitinha=89
Rodri=88
Khvicha Kvaratskhelia=88
Achraf Hakimi=87
Nuno Mendes=87
Declan Rice=86
Lautaro Martínez=85
William Saliba=85
Pau Cubarsí=84`,
  'teknik-direktorler': `
Okan Buruk (Galatasaray)=92
Vincenzo Italiano (Beşiktaş)=88
Nuri Şahin (Başakşehir)=84
Emre Belözoğlu (Fenerbahçe)=80
Thomas Reis (Trabzonspor)=78
Nenad Bjelica (Samsunspor)=76
Stanimir Stoilov (Göztepe)=75
Alfred Schreuder (Kasımpaşa)=74
İlhan Palut (Konyaspor)=72
Selçuk İnan (Kocaelispor)=70
Besnik Hasi (Amed SK)=70
Recep Uçar (Rizespor)=68
Burak Yılmaz (Çorum FK)=66
Volkan Demirel (Gaziantep FK)=64
Mustafa Dalcı (Eyüpspor)=63
Uğur Uçar (Alanyaspor)=62
Çağdaş Atan (Gençlerbirliği)=61
Serkan Özbalta (Erzurumspor)=60`,
  'muzik-2026': `
Tarkan=96
Sezen Aksu=95
UZI=90
Ajda Pekkan=89
Motive=88
BLOK3=87
Ezhel=86
manifest=85
Lvbel C5=84
Mabel Matiz=82
Ati242=80
Gülşen=78
Ebru Gündeş=76
Yalın=72
Wegh=70
Poizi=68`,
  'diziler-2026': `
Taşacak Bu Deniz=92
Masumiyet Müzesi (Netflix)=86
Kızılcık Şerbeti=85
Uzak Şehir=82
Yeraltı=80
Haysiyet=75
Sevdiğim Sensin=74
Susuz Yaz=73
Sevdan Bir Ateş=72
Seni Tanıyorum (Netflix)=71
Güneşin Doğduğu Yer=70
Tozkoparan İskender: Kaos (tabii)=69
Muhtemel Aşk=68
Bize Bi'şey Olmaz (Disney+)=66
Leyla Hali (tabii)=64`,
  komedyenler: `
Cem Yılmaz=98
Yılmaz Erdoğan=90
Hasan Can Kaya=89
Ata Demirer=88
Tolga Çevik=85
Doğu Demirkol=82
Sefa Doğanay=80
Enis Arıkan=79
Okan Çabalar=78
Fazlı Polat=77
Ali Congun=76
Sergen Deveci=75
Nevzat Can Ünsal=74
Morkomedyen=72
Seda Yüz=70
Ali Rıza Tanyeli=68
Utku Ergin=67
İsa Çulun=66`,
  kahvalti: `
Bal-kaymak=95
Menemen=92
Sucuklu yumurta=90
Kuymak=88
Pişi=86
Simit=85
Sigara böreği=84
Sucuk=82
Beyaz peynir=80
Kaşar=78
Zeytin=76
Tahin-pekmez=74
Çilek reçeli=72
Tereyağı=70
Haşlanmış yumurta=68
Domates-salatalık=65`,
  tatlilar: `
Baklava=96
Künefe=95
Dondurma=88
Tiramisu=85
Cheesecake=84
Trileçe=83
Profiterol=82
Lokma=81
Sütlaç=80
Brownie=79
Kazandibi=78
Magnolia=77
Tavuk göğsü=72
Revani=70
Kemalpaşa=66
Aşure=65`,
  yirticilar: `
Katil balina=97
Kaplan=94
Aslan=92
Kutup ayısı=91
Beyaz köpekbalığı=90
Boz ayı=89
Timsah=88
Su aygırı=86
Jaguar=84
Leopar=82
Anakonda=80
Kurt=78
Çita=76
Sırtlan=74
Komodo ejderi=72
Kartal=70`,
  'kotu-karakterler': `
Joker=97
Darth Vader=95
Thanos=94
Walter White=93
Hannibal Lecter=92
Sauron=91
Voldemort=90
Palpatine=89
Pennywise=86
Loki=84
Agent Smith=83
Scar=82
Cersei Lannister=81
Bane=80
Kral Joffrey=75
Gargamel=60`,
  'sokak-lezzetleri': `
Döner=96
Kokoreç=92
Lahmacun=91
Midye dolma=90
Balık ekmek=88
Dürüm=87
Tantuni=86
Islak hamburger=85
Pide=84
Çiğ köfte=80
Kumpir=78
Gözleme=77
Tost=74
Waffle=72
Kestane=70
Mısır=68`,
  'super-kahramanlar': `
Superman=96
Iron Man=95
Batman=94
Örümcek Adam=92
Thor=91
Hulk=89
Wonder Woman=88
Doktor Strange=87
Kaptan Amerika=86
Wolverine=85
Flash=84
Deadpool=83
Kara Panter=82
Kara Dul=78
Aquaman=76
Ant-Man=72`,
};

export const VARSAYILAN_DEGER = 50; // değeri bilinmeyen (ör. Claude'un eklediği) seçenekler

export const DEGERLER = Object.fromEntries([...HAFTALIK.map((p) => [p.id, p.degerler]), ...Object.entries(HAM).map(([id, metin]) => [id, Object.fromEntries(
  metin.trim().split('\n').map((s) => { const i = s.lastIndexOf('='); return [s.slice(0, i).trim(), Number(s.slice(i + 1))]; }),
)])]);

/** Bir seçeneğin değeri; paket ya da seçenek bilinmiyorsa varsayılan. */
export function degerBul(paketId, secenek) {
  return DEGERLER[paketId]?.[secenek] ?? VARSAYILAN_DEGER;
}

/** Takımın kalem kalem değerleri ve toplamı. */
export function takimDegeri(paketId, takim) {
  const kalemler = takim.map((x) => ({ ...x, deger: degerBul(paketId, x.secenek) }));
  return { kalemler, toplam: kalemler.reduce((t, x) => t + x.deger, 0) };
}

/** Claude yokken hakem: gizli değerlerle Claude hakem kararı biçiminde sonuç üretir.
 *  score = slot başına ortalama değer (boş yer 0) — 0–100 arası; kazanan en yüksek toplam. */
export function degerKarari(oyun, paketId = null) {
  const id = paketId ?? Object.keys(DEGERLER).find((k) => PAKET_ADLARI[k] === oyun.tur?.kategori) ?? null;
  const boy = oyun.ayar.takimBoyu;
  const takimlar = oyun.oyuncular.map((p) => ({ p, ...takimDegeri(id, p.takim) }));
  const enYuksek = Math.max(...takimlar.map((t) => t.toplam));
  const kazanan = takimlar.find((t) => t.toplam === enYuksek);
  return {
    winner: kazanan.p.ad,
    summary: `Gizli değerler açıldı: ${takimlar.map((t) => `${t.p.ad} ${t.toplam}`).join(', ')}. En güçlü takım ${kazanan.p.ad}.`,
    teams: takimlar.map((t) => ({
      player: t.p.ad,
      score: Math.round(t.toplam / boy),
      comments: t.kalemler.map((x) => ({ pick: x.secenek, note: `değeri ${x.deger} · ${x.fiyat} TL'ye alındı` })),
    })),
  };
}
