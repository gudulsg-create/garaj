// Garaj Ligi — saha kenarındaki ışıklı panolar: yazılar, sırası ve akışı. Her ikinci pano ligin sponsorunundur.
const SPONSOR = [{ yazi: 'GARAJ LİGİ SPONSORU MÜRSEL AMCA', zemin: '#0b6b3a', renk: '#ffe45c', genis: true }, { yazi: 'MÜRSEL AMCA ALLAH RAZI OLSUN', zemin: '#ffffff', renk: '#b3122a', genis: true }];
const parlak = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
const TUR = 14; // yazının bir pano boyu kayması (sn)
const DEGIS = 7; // panoların bir sonraki yazıya geçmesi (sn)

/** Dokudaki satırlar. genis: yazı panoyu tek başına doldurur, değilse iki kez yazılır. */
export function panoYazilari(ev, lig, stat) {
  const l = [{ yazi: lig, zemin: '#fa407f', renk: '#fff' }, { yazi: ev.ad.toLocaleUpperCase('tr'), zemin: ev.renk[0], renk: parlak(ev.renk[0]) > 150 ? '#0a0912' : '#fff' }, { yazi: 'GARAJ LİGİ', zemin: '#ffbc00', renk: '#0a0912' }, { yazi: stat, zemin: '#18152a', renk: '#fff' }];
  return l.flatMap((x, i) => [x, SPONSOR[i % 2]]);
}
/** n. panonun z. saniyedeki satırı ve doku kesiti. Doku iki eş yarıdan oluşur: kesit yarı boyda kayar, başa dönünce fark edilmez. */
export function panoYeri(n, z, adet) { const sira = (((n + Math.floor(z / DEGIS)) % adet) + adet) % adet; return { sira, dk: [((z / TUR) % 1) * 0.5, sira / adet + 0.001, 0.5, 1 / adet - 0.002] }; }
