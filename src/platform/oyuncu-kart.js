// Garaj — oyuncu kartı (saf): haftanın maç istatistiğini kadrodaki oyuncuyla eşler, kart puanını hesaplar.

const sade = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const parcalar = (s) => sade(s).split(/[^a-z]+/).filter((x) => x.length > 1);

/** hafta: data/oyuncular.json içindeki bir haftanın kaydı. → {dk, gol, kk, sari, kir, ilk, rakip, evMi, at, ye, ve varsa as, sut, isb, faul, kur, tc, ak, kp, cal, ik, xg, xa} | null (oynamadı) | undefined (veri yok) */
export function haftaIstatistigi(o, hafta) {
  const t = hafta?.[o.t]; if (!t) return undefined; const p = parcalar(o.ad); const ortak = (x) => parcalar(x.ad).filter((y) => p.includes(y)).length;
  // Önce forma numarası ve adı birlikte tutan; numara değiştiyse adının en az iki parçası (tek adlıda biri) tutan
  const x = t.l.find((y) => y.no === o.no && ortak(y)) ?? t.l.find((y) => ortak(y) >= Math.min(2, p.length)); if (!x) return null;
  return { dk: x.dk, gol: x.gol, kk: x.kk, sari: x.sari, kir: x.kir, ilk: x.ilk, rakip: t.rakip, evMi: t.evMi, at: t.at, ye: t.ye, ...(t.ek?.[x.no] ?? {}) };
}

/** Kartın büyük sayısı (40–99): süre, maç sonucu, gol, gol yememe ve kartlardan. Oynamayanda null. */
export function kartPuani(s, m) {
  if (!s) return null; const kale = m.includes('K'); const def = !kale && m.startsWith('D'); let p = 60 + (s.dk / 90) * 8 + (s.at > s.ye ? 5 : s.at === s.ye ? 2 : 0) + s.gol * 9 - s.kk * 6 - s.sari * 3 - s.kir * 12;
  if (kale || def) p += s.ye === 0 && s.dk >= 60 ? (kale ? 12 : 8) : -Math.min(8, s.ye * 2) * (s.dk / 90); return Math.round(Math.min(99, Math.max(40, p)));
}
export const kartTuru = (p) => (p === null || p === undefined ? 'yok' : p >= 82 ? 'yildiz' : p >= 72 ? 'altin' : p >= 65 ? 'gumus' : 'bronz');

/** Sezonun bütün haftalarından toplam: {sezon: true, mac, ilk, dk, gol, kk, sari, kir, as, puan (ortalama), maclar: [{hafta, ...haftanın istatistiği, puan}]}. Hiç oynamadıysa null, veri yoksa undefined. */
export function sezonIstatistigi(o, haftalar) {
  const l = Object.entries(haftalar ?? {}).map(([h, x]) => [Number(h), haftaIstatistigi(o, x)]).filter(([, s]) => s !== undefined); if (!l.length) return undefined;
  const maclar = l.filter(([, s]) => s).sort((a, b) => a[0] - b[0]).map(([hafta, s]) => ({ hafta, ...s, puan: kartPuani(s, o.m) })); if (!maclar.length) return null;
  const top = (k) => maclar.reduce((t, x) => t + (Number(x[k]) || 0), 0); const asVar = maclar.some((x) => x.as !== undefined);
  return { sezon: true, mac: maclar.length, ilk: maclar.filter((x) => x.ilk).length, dk: top('dk'), gol: top('gol'), kk: top('kk'), sari: top('sari'), kir: top('kir'), ...(asVar ? { as: top('as') } : {}), puan: Math.round(top('puan') / maclar.length), maclar };
}
