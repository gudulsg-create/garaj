// Garaj — Antep Turu (2–6 kişi, saf): Gaziantep'i gez, mekân al, pansiyon, konak, otel dik, kira topla, son turda en zengin ol.
// Zar ve haber, hamlenin sunucu zamanından çıkar: kimse önceden bilemez, sonradan değiştiremez. Para birimi: fıstık.
import { karma, bol } from './ortak.js';

export const GRUPLAR = ['Lezzet', 'Çarşı', 'Müze', 'Gezi'];
/** 24 durak. Mekân: [ad, grup (0–3), fiyat]; diğerleri: [ad, tür]. Aynı grubun mekânları yola dağılmıştır. */
const HAM = [
  ['Antep Kalesi', 'kale'], ['Beyrancı', 0, 120], ['Almacı Pazarı', 1, 130], ['Haber', 'haber'], ['Oyuncak Müzesi', 2, 140], ['Masal Park', 3, 150],
  ['Fıstıklık', 'bahce'], ['Katmerci', 0, 170], ['Hamam Müzesi', 2, 180], ['Tahmis Kahvesi', 'kahve'], ['Gümrük Hanı', 1, 190], ['Erikçe Ormanı', 3, 200],
  ['Haber', 'haber'], ['Bayazhan', 2, 220], ['Kebapçı', 0, 230], ['Tramvay', 'tramvay'], ['Dülük', 3, 240], ['Zincirli Bedesten', 1, 250],
  ['Haber', 'haber'], ['Baklavacı', 0, 280], ['Bakırcılar Çarşısı', 1, 290], ['Fıstıklık', 'bahce'], ['Rumkale', 3, 310], ['Zeugma Müzesi', 2, 330],
];
export const DURAK = HAM.map(([ad, x, fiyat]) => (typeof x === 'number' ? { ad, tur: 'mekan', grup: x, fiyat } : { ad, tur: x }));
export const MEKAN = DURAK.map((d, i) => (d.tur === 'mekan' ? i : -1)).filter((i) => i >= 0);
export const BAS_PARA = 1000;
export const BINA = ['arsa', 'pansiyon', 'konak', 'otel'];
const UCRET = [0.25, 0.6, 1.15, 2.1]; // kira, mekân fiyatının kaç katı (binaya göre)
const HASILAT = [0.1, 0.2, 0.32, 0.46]; // kaleden her geçişte mekân başına
const ZINCIR = [1, 1.3, 1.7, 2.2]; // aynı gruptan 1, 2, 3, 4 mekânı olana
const on = (x) => Math.round(x / 5) * 5;
export const binaFiyati = (i) => on(DURAK[i].fiyat * 0.6);
/** Mekânın bugünkü değeri: fiyatı ve binalara harcanan. */
export const degeri = (s, i) => DURAK[i].fiyat + (s.yer[i]?.k ?? 0) * binaFiyati(i);
export const zincir = (s, i) => MEKAN.filter((j) => DURAK[j].grup === DURAK[i].grup && s.yer[j]?.o === s.yer[i]?.o).length;
export const ucret = (s, i, k = s.yer[i].k, z = zincir(s, i)) => on(DURAK[i].fiyat * UCRET[k] * ZINCIR[Math.max(0, z - 1)]);
export const devirFiyati = (s, i) => on(degeri(s, i) * 1.5);
export const hasilat = (s, o) => MEKAN.reduce((t, i) => t + (s.yer[i]?.o === o ? on(DURAK[i].fiyat * HASILAT[s.yer[i].k]) : 0), 0);
export const servet = (s, o) => s.para[o] + MEKAN.reduce((t, i) => t + (s.yer[i]?.o === o ? degeri(s, i) : 0), 0);
export const mekanlari = (s, o) => MEKAN.filter((i) => s.yer[i]?.o === o);

export const HABERLER = [
  ['Tur otobüsü geldi, mekânların doldu', 'para', 150], ['Çarşıda hediyelik aldın', 'para', -60], ['Bakır cezveni iyi fiyata sattın', 'para', 80], ['Düğüne takı taktın', 'para', -110],
  ['Komşu kahveni ısmarladı, paran cebinde kaldı', 'para', 60], ['Baklavalar senden', 'herkese', 30], ['Doğum günün, herkes zarf getirdi', 'herkesten', 40],
  ['Gastronomi festivali, mekân başına kazanç', 'mekan', 35], ['Sıcaktan kimse dışarı çıkmadı, mekân başına zarar', 'mekan', -20], ['Ruhsat çıktı, bir bina bedava', 'bina', 1], ['Misafir kartı: sıradaki kiran bizden', 'muaf', 1], ['Kaleye çağırıyorlar', 'git', 0],
];

/** Sırası sona kalan biraz fazla parayla başlar. */
export function antepKur({ n, ilk, bahis, ek, tohum }) {
  return { oyun: 'antep', n, ilk, bahis, tohum, turSayisi: ek, tur: 1, faz: 'zar', sira: ilk, aktif: Array(n).fill(true), kacirdi: Array(n).fill(0), para: Array.from({ length: n }, (_, i) => BAS_PARA + 20 * ((i - ilk + n) % n)), yerim: Array(n).fill(0), muaf: Array(n).fill(0), yer: {}, kahvekasa: 0, zar: null, binaDikti: false, olay: [], bitti: null };
}
const sans = (s, z, i) => Math.floor(karma(`${i}#${s.tohum}|${z}|${s.tur}|${s.sira}`) / 1024);
export const secenekler = (zar) => (zar ? [zar[0], zar[1], zar[0] + zar[1]].map((a, i) => ({ i, a })).filter((x, j, l) => l.findIndex((y) => y.a === x.a) === j) : []);
const yaz = (s, o, t) => { s.olay.push({ o, t }); if (s.olay.length > 8) s.olay.shift(); };

/** Ödeme: parası yetmezse en ucuz mekânından başlayarak yarı değerine satılır, yine yetmezse kalan silinir. */
function ode(s, o, tutar, kime = null) {
  while (s.para[o] < tutar) { const l = mekanlari(s, o).sort((a, b) => degeri(s, a) - degeri(s, b)); if (!l.length) break; s.para[o] += on(degeri(s, l[0]) / 2); yaz(s, o, `${DURAK[l[0]].ad} mekânını ${on(degeri(s, l[0]) / 2)} fıstığa elden çıkardı`); delete s.yer[l[0]]; }
  const v = Math.min(s.para[o], tutar); s.para[o] -= v; if (kime === 'kahve') s.kahvekasa += v; else if (kime !== null) s.para[kime] += v; return v;
}
const digerleri = (s, o) => s.aktif.map((a, j) => (a && j !== o ? j : -1)).filter((j) => j >= 0);
function haber(s, o, z) {
  const [t, k, v] = HABERLER[sans(s, z, 7) % HABERLER.length]; yaz(s, o, `haber: ${t}${k === 'para' || k === 'mekan' ? ` (${v > 0 ? '+' : '−'}${Math.abs(v)})` : ''}`);
  if (k === 'para') { if (v > 0) s.para[o] += v; else ode(s, o, -v, 'kahve'); }
  if (k === 'mekan') { const t2 = v * mekanlari(s, o).length; if (t2 > 0) s.para[o] += t2; else if (t2 < 0) ode(s, o, -t2, 'kahve'); }
  if (k === 'herkese') for (const j of digerleri(s, o)) ode(s, o, v, j);
  if (k === 'herkesten') for (const j of digerleri(s, o)) ode(s, j, v, o);
  if (k === 'bina') { const l = mekanlari(s, o).filter((i) => s.yer[i].k < 3).sort((a, b) => DURAK[b].fiyat - DURAK[a].fiyat); if (l.length) { s.yer[l[0]].k++; yaz(s, o, `${DURAK[l[0]].ad} arsasına bedava ${BINA[s.yer[l[0]].k]} dikti`); } else s.para[o] += 60; }
  if (k === 'muaf') s.muaf[o]++;
  if (k === 'git') { s.yerim[o] = 0; topla(s, o); }
}
function topla(s, o) { const h = 50 + hasilat(s, o); s.para[o] += h; yaz(s, o, `kaleden geçti, ${h} fıstık kazanç topladı`); }
/** Durağa varınca olanlar; ardından yapacak iş kaldıysa faz "is" olur. */
function var_(s, o, z) {
  const i = s.yerim[o]; const d = DURAK[i]; s.faz = 'is'; s.devir = null;
  if (d.tur === 'haber') haber(s, o, z);
  if (d.tur === 'bahce') { const v = 30 * (1 + (sans(s, z, 5) % 6)); s.para[o] += v; yaz(s, o, `Fıstıklıkta ${v} fıstık topladı`); }
  if (d.tur === 'kahve') { if (s.kahvekasa) { s.para[o] += s.kahvekasa; yaz(s, o, `Tahmis Kahvesi’nde biriken ${s.kahvekasa} fıstığı aldı`); s.kahvekasa = 0; } else yaz(s, o, 'Tahmis’te menengiç kahvesi içti'); }
  if (d.tur === 'tramvay') { s.faz = 'tramvay'; yaz(s, o, 'tramvaya bindi'); return; }
  if (d.tur === 'mekan' && s.yer[i] && s.yer[i].o !== o) {
    const k = s.yer[i].o; if (s.muaf[o]) { s.muaf[o]--; yaz(s, o, `${d.ad}: misafir kartıyla kira ödemedi`); } else { const v = ode(s, o, ucret(s, i), k); yaz(s, o, `${d.ad} için ${v} fıstık kira ödedi`); }
    if (s.yer[i]?.o === k && s.yer[i].k < 3) s.devir = i;
  }
  bosMu(s, o);
}
export const isler = (s, o) => {
  if (s.faz !== 'is' || s.sira !== o) return { al: false, devir: false, bina: [] }; const i = s.yerim[o];
  return { al: DURAK[i].tur === 'mekan' && !s.yer[i] && s.para[o] >= DURAK[i].fiyat, devir: s.devir !== null && s.para[o] >= devirFiyati(s, s.devir), bina: s.binaDikti ? [] : mekanlari(s, o).filter((j) => s.yer[j].k < 3 && s.para[o] >= binaFiyati(j)) };
};
const bosMu = (s, o) => { const x = isler(s, o); if (!x.al && !x.devir && !x.bina.length) ilerlet(s); };
function ilerlet(s) {
  s.faz = 'zar'; s.zar = null; s.binaDikti = false; s.devir = null;
  for (let a = 0; a < s.n; a++) { s.sira = (s.sira + 1) % s.n; if (s.sira === s.ilk) s.tur++; if (s.tur > s.turSayisi) { bitir(s); return; } if (s.aktif[s.sira]) return; }
}
function bitir(s) {
  const v = s.aktif.map((a, i) => (a ? servet(s, i) : -1)); const m = Math.max(...v); const kim = v.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0);
  s.tur = Math.min(s.tur, s.turSayisi); s.faz = 'son'; s.sira = -1; s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden: 'zengin' };
}
const git = (s, o, adim, z) => { const y = s.yerim[o] + adim; s.yerim[o] = y % DURAK.length; if (y >= DURAK.length) topla(s, o); var_(s, o, z); };

/** z: zar at; g|0..2: birinci zar, ikinci zar ya da toplam; c|durak: tramvayla git; al; dv: devral; i|durak: bina dik; b: sırayı bitir. */
export function antepUygula(s, o, h, deger, z) {
  if (s.sira !== o) throw new Error('Sıra onda değil'); const [k, v] = h.split('|'); const n = Number(v); s.kacirdi[o] = 0;
  if (k === 'z' && s.faz === 'zar') { s.zar = [1 + (sans(s, z, 0) % 6), 1 + (sans(s, z, 1) % 6)]; s.faz = 'sec'; return; }
  if (k === 'g' && s.faz === 'sec') { if (![0, 1, 2].includes(n)) throw new Error('Geçersiz seçim'); git(s, o, n === 2 ? s.zar[0] + s.zar[1] : s.zar[n], z); return; }
  if (k === 'c' && s.faz === 'tramvay') { if (!DURAK[n] || DURAK[n].tur === 'tramvay') throw new Error('Geçersiz durak'); git(s, o, (n - s.yerim[o] + DURAK.length) % DURAK.length, z); return; }
  if (s.faz === 'is') {
    const x = isler(s, o); const i = s.yerim[o];
    if (k === 'b') { ilerlet(s); return; }
    if (k === 'al' && x.al) { s.para[o] -= DURAK[i].fiyat; s.yer[i] = { o, k: 0 }; yaz(s, o, `${DURAK[i].ad} mekânını aldı`); bosMu(s, o); return; }
    if (k === 'dv' && x.devir) { const f = devirFiyati(s, s.devir); const e = s.yer[s.devir].o; s.para[o] -= f; s.para[e] += f; s.yer[s.devir].o = o; yaz(s, o, `${DURAK[s.devir].ad} mekânını ${f} fıstığa devraldı`); s.devir = null; bosMu(s, o); return; }
    if (k === 'i' && x.bina.includes(n)) { s.para[o] -= binaFiyati(n); s.yer[n].k++; s.binaDikti = true; yaz(s, o, `${DURAK[n].ad} arsasına ${BINA[s.yer[n].k]} dikti`); bosMu(s, o); return; }
  }
  throw new Error('Geçersiz hamle');
}
export const ANTEP_KACIRMA = 3;
/** Süresi dolanın sırasını tamamlar: zar atılır, toplam kadar gidilir, bir şey alınmaz. Üst üste üçüncüde masadan kalkmış sayılır (true). */
export function antepGec(s, o, z) {
  const k = s.kacirdi[o] + 1; if (k >= ANTEP_KACIRMA) { antepDus(s, o); return true; } const tur = s.tur; const benim = () => !s.bitti && s.sira === o && s.tur === tur;
  if (s.faz === 'zar') antepUygula(s, o, 'z', null, z); if (s.faz === 'sec') antepUygula(s, o, 'g|2', null, z); if (benim() && s.faz === 'tramvay') antepUygula(s, o, 'c|0', null, z); if (benim() && s.faz === 'is') antepUygula(s, o, 'b', null, z);
  s.kacirdi[o] = k; return false;
}
/** Kalkanın mekânları boşa çıkar; tek kişi kalırsa o kazanır. */
export function antepDus(s, o) {
  if (!s.aktif[o]) return; s.aktif[o] = false; for (const i of mekanlari(s, o)) delete s.yer[i]; yaz(s, o, 'masadan kalktı, mekânları boşa çıktı');
  const l = digerleri(s, o); if (l.length === 1) { s.faz = 'son'; s.sira = -1; s.bitti = { pay: bol(s.n * s.bahis, l, s.n), kazanan: l, neden: 'kalan' }; return; }
  if (s.sira === o) ilerlet(s);
}
