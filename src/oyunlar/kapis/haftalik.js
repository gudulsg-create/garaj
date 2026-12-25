// Kapış! — haftanın 11'leri. Değer = oyuncunun o maçta aldığı puan × 10. Puanlar 25 Aralık 2026'da okundu:
//  - Süper Lig 16. hafta: Mackolik puanlarına göre haftanın 11'i (Türkgün, 22.12.2026)
//  - La Liga 17. hafta, Şampiyonlar Ligi 6. maç günü, Avrupa Ligi 6. maç günü: Flashscore puanlarına göre haftanın 11'i
// Yeni hafta gelince listeler buradan değişir; satır: Oyuncu (Takım)=puan
const HAFTA = [
  { id: 'hafta-superlig', ad: 'Süper Lig haftanın 11’i', hafta: '16. hafta, 18–21 Aralık', ham: `
Andreas Gianniotis (Kasımpaşa)=8.2
Tiago Djaló (Beşiktaş)=8.0
Chibuike Nwaiwu (Trabzonspor)=8.9
Thalisson (Gençlerbirliği)=8.6
Melih İbrahimoğlu (Konyaspor)=8.3
Junior Olaitan (Beşiktaş)=8.8
Lucas Torreira (Galatasaray)=8.5
Orkun Kökçü (Beşiktaş)=8.5
Gift Orban (Diyarbakırspor)=9.1
Dia Saba (Diyarbakırspor)=9.0
Dušan Vlahović (Beşiktaş)=8.9` },
  { id: 'hafta-sampiyonlar', ad: 'Şampiyonlar Ligi haftanın 11’i', hafta: '6. maçlar, 8–9 Aralık', ham: `
Joan García (Barcelona)=8.2
Gianni Stensness (Viking)=8.8
Alaa Ghram (Shakhtar)=8.6
Ismaëlo Ganiou (Lens)=8.4
Michael Olise (Bayern Münih)=9.1
Marlon Gomes (Shakhtar)=9.3
Henrik Bjørdal (Viking)=9.0
David Jurásek (Slavia Prag)=9.1
Florian Thauvin (Lens)=10
Kylian Mbappé (Real Madrid)=9.1
Ayoze Pérez (Villarreal)=9.4` },
  { id: 'hafta-avrupa', ad: 'Avrupa Ligi haftanın 11’i', hafta: '6. maçlar, 10 Aralık', ham: `
Mark Flekken (Leverkusen)=8.6
Zeki Çelik (Juventus)=8.2
Ozan Kabak (Hoffenheim)=8.2
Wesley Hoedt (AZ)=8.0
Mats Rots (Hoffenheim)=8.5
Takefusa Kubo (Real Sociedad)=9.5
Muamer Tanković (Omonia)=8.9
Aleix García (Leverkusen)=9.1
Randal Kolo Muani (Juventus)=9.3
Jeff Ekhator (Juventus)=9.9
Fisnik Asllani (Hoffenheim)=10` },
  { id: 'hafta-laliga', ad: 'La Liga haftanın 11’i', hafta: '17. hafta, 19–21 Aralık', ham: `
Thibaut Courtois (Real Madrid)=8.2
Marcos Llorente (Atlético Madrid)=8.0
Ibrahima Konaté (Real Madrid)=8.0
Cristian Romero (Atlético Madrid)=8.3
Robert Navarro (Athletic Bilbao)=8.5
Jon Guridi (Sevilla)=8.8
Rodri (Barcelona)=9.2
Arda Güler (Real Madrid)=8.8
Kylian Mbappé (Real Madrid)=8.9
Raphinha (Barcelona)=9.2
Georges Mikautadze (Villarreal)=9.3` },
];
const satirlar = (h) => h.ham.trim().split('\n').map((l) => { const i = l.lastIndexOf('='); return { ad: l.slice(0, i), puan: Number(l.slice(i + 1)) }; });
const secenek = (x) => `${x.ad} ★ ${x.puan.toLocaleString('tr-TR', { minimumFractionDigits: 1 })}`; const deger = (x) => Math.round(x.puan * 10);
const paket = (id, ad, hafta, l) => ({ id, ad, guncellik: hafta, haftalik: true, secenekler: l.map(secenek), degerler: Object.fromEntries(l.map((x) => [secenek(x), deger(x)])) });
/** Dört ligin hepsi; iki 11'e de giren oyuncu yüksek puanıyla bir kez. */
const karma = Object.values(HAFTA.flatMap(satirlar).reduce((o, x) => { if (!o[x.ad] || o[x.ad].puan < x.puan) o[x.ad] = x; return o; }, {}));
export const HAFTALIK = [...HAFTA.map((h) => paket(h.id, h.ad, h.hafta, satirlar(h))), paket('hafta-karma', 'Haftanın karması (4 lig)', 'Aralık 2026', karma)];
