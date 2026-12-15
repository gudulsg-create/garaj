// Garaj — Haftanın 11'i için kadrolar (16 Aralık 2026). Mevki: K kaleci, D defans, O orta saha, F forvet; kanatlar hem O hem F olabilir.
// Transferleri yönetici uygulamadan ekler / gizler (onbir/kadro).
const L = (t, s) => s.trim().split('\n').map((x) => { const [no, ad, m] = x.split('|'); return { t, no: Number(no), ad, m }; });
export const TAKIM = { gs: 'Galatasaray', fb: 'Fenerbahçe', bjk: 'Beşiktaş' };
export const oyuncuId = (t, ad) => `${t}-${ad.toLocaleLowerCase('tr').replace(/[çğışöüâáéíóčýšž]/g, (c) => 'cgisouaaeiocysz'['çğışöüâáéíóčýšž'.indexOf(c)]).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}`;
export const KADRO = [...L('gs', `
1|Uğurcan Çakır|K
19|Günay Güvenç|K
24|Jankat Yılmaz|K
3|El-Chadaille Bitshiabu|D
4|Ismail Jakobs|D
6|Davinson Sánchez|D
17|Eren Elmalı|D
23|Kaan Ayhan|DO
42|Abdülkerim Bardakcı|D
88|Kazımcan Karataş|D
90|Wilfried Singo|D
91|Arda Ünyay|D
7|Roland Sallai|DOF
5|Eyüp Aydın|O
8|Gabriel Sara|O
18|Lesley Ugochukwu|O
20|İlkay Gündoğan|O
34|Lucas Torreira|O
73|Berat Luş|O
74|Renato Nhaga|O
83|Aleksey Batrakov|O
99|Mario Lemina|O
10|Leroy Sané|OF
11|Yunus Akgün|OF
29|Can Armando Güner|OF
53|Barış Alper Yılmaz|OF
27|Rafael Leão|OF
21|Deniz Gül|F
45|Victor Osimhen|F
62|Ada Yüzgeç|F`), ...L('fb', `
13|Tarık Çetin|K
31|Ederson|K
34|Mert Günok|K
3|Archie Brown|D
14|Yiğit Efe Demir|D
15|Nathan Aké|D
18|Mert Müldür|D
21|Kojo Oppong|D
22|Levent Mercan|D
24|Jayden Oosterwolde|D
27|Nélson Semedo|D
37|Milan Škriniar|D
77|Ognjen Mimović|D
5|İsmail Yüksek|O
6|Mattéo Guendouzi|O
8|Mert Hakan Yandaş|O
28|Bartuğ Elmaz|O
91|N'Golo Kanté|O
10|Marco Asensio|OF
17|İrfan Can Kahveci|OF
70|Oğuz Aydın|OF
7|Kerem Aktürkoğlu|OF
11|Mason Greenwood|OF
45|Dorgeles Nene|OF
9|Romelu Lukaku|F
19|Vedat Muriqi|F
30|Amara Diouf|F`), ...L('bjk', `
1|Alexander Nübel|K
80|Doğan Alemdar|K
96|Emir Yaşar|K
11|Kassoum Ouattara|D
12|Emmanuel Agbadou|D
22|Taylan Bulut|D
33|Rıdvan Yılmaz|D
35|Tiago Djaló|D
50|Ümit Akdağ|D
53|Emirhan Topçu|D
58|Yasin Özcan|D
62|Amir Murillo|D
4|Wilfred Ndidi|O
6|Salih Özcan|O
8|Kartal Kayra Yılmaz|O
10|Orkun Kökçü|O
15|Junior Olaitan|O
21|Fabio Miretti|O
7|Milot Rashica|OF
17|Ernest Poku|OF
18|Václav Černý|OF
19|Leandro Trossard|OF
29|İlhan Fakılı|OF
9|Oh Hyeon-gyu|F
23|Mustafa Hekimoğlu|F
28|Dušan Vlahović|F
90|Semih Kılıçsoy|F`)].map((o) => ({ ...o, id: oyuncuId(o.t, o.ad) }));
