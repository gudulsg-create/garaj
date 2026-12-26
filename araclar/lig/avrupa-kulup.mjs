// Avrupa kupalarının lig aşamasındaki bütün kulüpler (2026-27), Türk kulüpleri hariç.
// Satır: ESPN kimliği|ad|kısa|renk|renk|düzey|Vikipedi'deki ad (farklıysa). Düzeyler Garaj Ligi'nin kendi puanıdır.
const oku = (s) => s.trim().split('\n').map((x) => { const [id, ad, kisa, a, b, duzey, viki] = x.split('|'); return { id: Number(id), ad, kisa, a: `#${a}`, b: `#${b}`, duzey: Number(duzey), viki: viki || ad }; });
export const KULUP = {
  sl: oku(`
86|Real Madrid|RMA|f4f4f4|c9a227|89
83|Barcelona|BAR|a50044|004d98|89
132|Bayern Münih|BAY|dc052d|ffffff|89|Bayern Munich
382|Manchester City|MCI|6cabdd|1c2c5b|88
364|Liverpool|LIV|c8102e|f6eb61|87
359|Arsenal|ARS|e20520|ffffff|89
160|Paris SG|PSG|004170|da291c|89|Paris Saint-Germain
110|Inter|INT|0068a8|111111|86|Inter Milan
114|Napoli|NAP|12a0d7|ffffff|84
1068|Atlético Madrid|ATM|cb3524|272e61|85
124|Dortmund|BVB|fde100|111111|83|Borussia Dortmund
104|Roma|ROM|8e1f2f|f0bc42|83
437|Porto|POR|00428c|ffffff|81
2250|Sporting|SCP|008057|ffffff|82|Sporting CP
362|Aston Villa|AVL|670e36|95bfe5|84
360|Manchester United|MUN|da020e|111111|85
148|PSV|PSV|ed1c24|ffffff|80|PSV Eindhoven
11420|Leipzig|RBL|ffffff|dd0741|82|RB Leipzig
244|Real Betis|BET|0bb363|ffffff|81
102|Villarreal|VIL|ffe667|005187|82
134|Stuttgart|VFB|ffffff|e32219|81|VfB Stuttgart
2572|Como|COM|1c4fa0|ffffff|82
175|Lens|RCL|e30613|fdd100|80
166|Lille|LIL|e01e13|20325f|80
142|Feyenoord|FEY|ffffff|e1001a|78
570|Club Brugge|BRU|0067b1|111111|78
494|Slavia Prag|SLA|d7141a|ffffff|77|Slavia Prague
2980|Bodø/Glimt|BOD|fcee33|111111|77
493|Şahtar Donetsk|SHK|f58113|111111|76|Shakhtar Donetsk
887|AEK Atina|AEK|fdd700|111111|75|AEK Athens
4411|LASK|LAS|111111|ffffff|73
521|Slovan Bratislava|SLO|5cb1e6|ffffff|71
510|Viking|VIK|0b2d6b|ffffff|72
21922|Sabah|SAB|111111|ff1493|69`),
  al: oku(`
103|Milan|MIL|c8102e|111111|82
131|Leverkusen|B04|e32221|111111|82|Bayer Leverkusen
111|Juventus|JUV|ffffff|111111|82
1929|Benfica|BEN|e2001a|ffffff|81
167|Lyon|OL|ffffff|1a3e8c|80
176|Marsilya|OM|ffffff|2faee0|80|Marseille
256|Celtic|CEL|018749|ffffff|76
435|Olympiakos|OLY|d01729|ffffff|77|Olympiacos
349|Bournemouth|BOU|da291c|111111|80
384|Crystal Palace|CRY|1b458f|c4122e|80
7911|Hoffenheim|TSG|1961b5|ffffff|79|TSG Hoffenheim
89|Real Sociedad|RSO|0067b1|ffffff|79
140|AZ Alkmaar|AZ|db0021|ffffff|76|AZ
2790|Salzburg|RBS|ffffff|d2003c|75|Red Bull Salzburg
433|Sparta Prag|SPA|8b1a2b|ffffff|75|Sparta Prague
366|Sunderland|SUN|eb172b|ffffff|79
85|Celta Vigo|CLT|8ac3ee|ffffff|79
169|Rennes|REN|e13327|111111|79
5807|Union Saint-Gilloise|USG|ffe600|0b4ea2|77
147|NEC Nijmegen|NEC|c8102e|00843d|75|NEC
441|Anderlecht|AND|5b2c83|ffffff|75
597|Dinamo Zagreb|DZG|0a4ea2|ffffff|75
622|Ferencváros|FER|0a8f4a|ffffff|74
11706|Viktoria Plzeň|PLZ|0a3d91|d7141a|74
3746|Sturm Graz|STU|111111|ffffff|73
2990|Lech Poznań|LEC|004b92|ffffff|73
11505|Jagiellonia|JAG|ffed00|d81921|72|Jagiellonia Białystok
13083|Hapoel Beer Şeva|HBS|d7141a|ffffff|71|Hapoel Be'er Sheva
490|Levski Sofya|LEV|0a4ea2|ffffff|71|Levski Sofia
617|Omonia|OMO|00843d|ffffff|71
1010|OFI|OFI|111111|ffffff|71
987|Lillestrøm|LSK|f7d417|111111|70
3362|Celje|CEJ|f7d417|0a3d91|71
21615|Torreense|TOR|8e1f2f|293d87|69
20024|Ararat-Armenia|ARA|0a2a5e|c60000|68`),
  kl: oku(`
174|Monaco|MON|e63031|ffffff|80
139|Ajax|AJA|ffffff|d2122e|77
105|Atalanta|ATA|1e71b8|111111|81
331|Brighton|BHA|0057b8|ffffff|81|Brighton & Hove Albion
126|Freiburg|SCF|d1121b|111111|79|SC Freiburg
443|Panathinaikos|PAO|00703c|ffffff|75
2290|Kızılyıldız|KYL|d7141a|ffffff|76|Red Star Belgrade
2994|Braga|BRA|dc0a15|ffffff|78
909|Kopenhag|KOP|ffffff|013a81|75|Copenhagen
152|Twente|TWE|e30613|ffffff|75
2922|Getafe|GET|005999|ffffff|76
3611|Gent|GNT|0a4ea2|ffffff|74
489|Hajduk Split|HAJ|ffffff|c8102e|72
572|Midtjylland|MID|111111|e4002b|75
22281|Pafos|PAF|3e8ddd|ffffff|73
936|Sint-Truiden|STV|ffe600|0a3d91|74
262|Hearts|HOM|8e003b|ffffff|74|Heart of Midlothian
3101|Nordsjælland|FCN|d7141a|f7d417|73
7853|AGF Aarhus|AGF|ffffff|0a3d91|73|AGF
620|Brann|BRN|d7141a|ffffff|72
8089|Universitatea Craiova|CRA|0a4ea2|ffffff|72
3024|Thun|THU|d7141a|ffffff|72
7672|Lugano|LUG|111111|ffffff|72
20301|Mjällby|MJA|f7d417|111111|71|Mjällby AIF
10834|CSKA Sofya|CSK|d7141a|ffffff|71|CSKA Sofia
7922|Jablonec|JAB|00703c|ffffff|71
2528|Kairat|KAI|ffe600|111111|70
8169|KuPS|KUP|f7d417|111111|68
20710|Borac Banja Luka|BOR|d7141a|0a3d91|69
19246|Riga|RIG|00a3e0|ffffff|68
20028|Kauno Žalgiris|KAU|00703c|ffffff|67
21943|Egnatia|EGN|0a4ea2|ffffff|67
20025|Iberia 1999|IBE|d7141a|ffffff|67
17856|Lincoln Red Imps|LRI|d7141a|111111|65
20703|Inter d'Escaldes|IDE|0a4ea2|111111|64|Inter Club d'Escaldes`),
};
