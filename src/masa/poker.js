// Garaj — Texas Hold'em (2–6 kişi, saf). Kart düzeni batakla aynı. Herkes bahis kadar fişle oturur; el sayısı dolunca fişler coine döner.
export const pokerDagit = (s, karistir) => { const d = karistir(52); const e = {}; for (let i = 0; i < s.n; i++) e[i] = [d[i * 2], d[i * 2 + 1]]; return { e, p: d.slice(s.n * 2, s.n * 2 + 5) }; };
export const EL_ADI = ['Yüksek kart', 'Per', 'Döper', 'Üçlü', 'Kent', 'Renk', 'Full', 'Kare', 'Sıralı renk'];
function besli(l) {
  const d = l.map((c) => c % 13).sort((a, b) => b - a); const say = {}; for (const x of d) say[x] = (say[x] ?? 0) + 1;
  const g = Object.entries(say).map(([k, n]) => [n, Number(k)]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); const flos = l.every((c) => Math.floor(c / 13) === Math.floor(l[0] / 13));
  const tek = g.length === 5; const kent = tek && (d[0] - d[4] === 4 ? d[0] : d.join() === '12,3,2,1,0' ? 3 : -1); const k = g.map((x) => x[1]);
  const tur = kent !== false && kent >= 0 ? (flos ? 8 : 4) : g[0][0] === 4 ? 7 : g[0][0] === 3 && g[1][0] === 2 ? 6 : flos ? 5 : g[0][0] === 3 ? 3 : g[0][0] === 2 ? (g[1][0] === 2 ? 2 : 1) : 0;
  return tur === 8 || tur === 4 ? [tur, kent] : [tur, ...k];
}
export const karsilastir = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1); return 0; };
export function enIyiEl(l) { let iyi = null; const n = l.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) { const x = besli([l[a], l[b], l[c], l[d], l[e]]); if (!iyi || karsilastir(x, iyi) > 0) iyi = x; } return iyi; }

export function pokerKur({ n, ilk, bahis, ek }) { const fis = bahis || 200; const bb = Math.max(2, Math.floor(fis / 50)); return { oyun: 'poker', n, ilk, bahis, elSayisi: ek, el: 1, dugme: ilk, bb, sb: Math.floor(bb / 2), yigin: Array(n).fill(fis), kalkti: Array(n).fill(false), aktif: Array(n).fill(true), faz: 'dagit', sira: -1, icinde: Array(n).fill(false), katladi: Array(n).fill(false), tur: Array(n).fill(0), top: Array(n).fill(0), soz: Array(n).fill(false), tahta: 0, enYuksek: 0, artis: bb, sonEl: null, bitti: null, cope: Array(n).fill(false) }; }
const oyunda = (s) => s.yigin.map((y, i) => (y > 0 && !s.kalkti[i] ? i : -1)).filter((i) => i >= 0);
const canli = (s) => s.icinde.map((x, i) => (x && !s.katladi[i] ? i : -1)).filter((i) => i >= 0);
const koy = (s, i, m) => { const x = Math.min(m, s.yigin[i]); s.yigin[i] -= x; s.tur[i] += x; s.top[i] += x; };
const gez = (s, i, kosul) => { for (let k = 1; k <= s.n; k++) { const j = (i + k) % s.n; if (kosul(j)) return j; } return -1; };
const bitir = (s) => { const m = Math.max(...s.yigin); s.bitti = { pay: s.yigin.map((y) => (s.bahis ? y : 0)), kazanan: s.yigin.map((y, i) => (y === m ? i : -1)).filter((i) => i >= 0), neden: 'fis' }; s.sira = -1; s.faz = 'bitti'; };

/** Ortadakini yan potlarla dağıtır. guc: oyuncu → el gücü (katlayan / göstermeyen null). */
export function potDagit(top, guc, sira) {
  const pay = top.map(() => 0); const k = [...top];
  for (;;) {
    const v = k.filter((x) => x > 0); if (!v.length) return pay; const d = Math.min(...v); const ici = k.map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0); const pot = d * ici.length; ici.forEach((i) => { k[i] -= d; });
    let aday = ici.filter((i) => guc[i]); if (!aday.length) aday = sira.filter((i) => guc[i]); if (!aday.length) { ici.forEach((i) => { pay[i] += d; }); continue; }
    const iyi = aday.reduce((a, b) => (karsilastir(guc[b], guc[a]) > 0 ? b : a)); const kim = sira.filter((i) => aday.includes(i) && karsilastir(guc[i], guc[iyi]) === 0);
    kim.forEach((i, x) => { pay[i] += Math.floor(pot / kim.length) + (x < pot % kim.length ? 1 : 0); });
  }
}
const elBitti = (s, guc, kartlar) => { const pot = s.top.reduce((a, b) => a + b, 0); const sira = Array.from({ length: s.n }, (_, k) => (s.dugme + 1 + k) % s.n); const pay = potDagit(s.top, guc, sira); pay.forEach((p, i) => { s.yigin[i] += p; }); s.sonEl = { el: s.el, pay, top: [...s.top], pot, guc, kartlar, tahta: s.tahta }; s.el++; s.faz = 'dagit'; s.sira = -1; s.icinde.fill(false); };

function ilerlet(s, i) { // i oynadı: sıradaki, sonraki tur ya da el sonu
  const c = canli(s); if (c.length === 1) { const g = Array(s.n).fill(null); g[c[0]] = [0]; elBitti(s, g, null); return; }
  const oynar = c.filter((j) => s.yigin[j] > 0); const bekler = (j) => oynar.includes(j) && (!s.soz[j] || s.tur[j] < s.enYuksek);
  const j = gez(s, i, bekler); if (j >= 0 && !(oynar.length === 1 && s.tur[j] >= s.enYuksek)) { s.sira = j; return; }
  s.tur.fill(0); s.soz.fill(false); s.enYuksek = 0; s.artis = s.bb;
  if (s.tahta === 5 || oynar.length <= 1) { s.tahta = 5; s.faz = 'goster'; s.sira = -1; return; }
  s.tahta = s.tahta ? s.tahta + 1 : 3; s.sira = gez(s, s.dugme, (x) => oynar.includes(x));
}
export function pokerIlerle(s, { deste, deger }) {
  for (;;) {
    if (s.bitti) return;
    if (s.faz === 'goster') {
      const t = [0, 1, 2, 3, 4].map((j) => deger(s.el, `p-${j}`)); if (t.includes(null)) return; const guc = Array(s.n).fill(null); const kartlar = Array(s.n).fill(null);
      for (const i of canli(s)) { if (s.cope[i]) continue; const k = [deger(s.el, `${i}-0`), deger(s.el, `${i}-1`)]; if (k.includes(null)) return; guc[i] = enIyiEl([...k, ...t]); kartlar[i] = k; }
      elBitti(s, guc, kartlar); s.sonEl.acik = t; continue;
    }
    if (s.faz !== 'dagit') return;
    const o = oyunda(s); if (o.length < 2 || s.el > s.elSayisi) { bitir(s); return; } if (!deste(s.el)) return;
    if (s.el > 1) s.dugme = gez(s, s.dugme, (j) => o.includes(j)); else if (!o.includes(s.dugme)) s.dugme = gez(s, s.dugme, (j) => o.includes(j));
    for (const k of ['katladi', 'soz', 'cope']) s[k].fill(false); s.tur.fill(0); s.top.fill(0); o.forEach((i) => { s.icinde[i] = true; }); s.tahta = 0; s.faz = 'oyna'; s.artis = s.bb;
    const kucuk = o.length === 2 ? s.dugme : gez(s, s.dugme, (j) => o.includes(j)); const buyuk = gez(s, kucuk, (j) => o.includes(j)); koy(s, kucuk, s.sb); koy(s, buyuk, s.bb); s.enYuksek = s.bb; ilerlet(s, buyuk); continue; // körler herkesi all-in yaptıysa göster aşaması hemen işlensin (yoksa masa takılır)
  }
}
export const pokerSecenek = (s, i) => { const ver = Math.min(s.enYuksek - s.tur[i], s.yigin[i]); const enCok = s.tur[i] + s.yigin[i]; const enAz = Math.min(s.enYuksek + s.artis, enCok); return { ver, enAz, enCok, artir: enCok > s.enYuksek && canli(s).some((j) => j !== i && s.yigin[j] > 0) }; };
export function pokerUygula(s, i, h) {
  if (s.faz !== 'oyna' || s.sira !== i) throw new Error('Sıra onda değil'); const [k, v] = h.split('|'); const o = pokerSecenek(s, i); s.sonEl = null;
  if (k === 'f') s.katladi[i] = true; else if (k === 'k') koy(s, i, o.ver);
  else if (k === 'r') { const x = Number(v); if (!o.artir || !Number.isInteger(x) || x < o.enAz || x > o.enCok) throw new Error('Geçersiz artırma'); if (x - s.enYuksek >= s.artis) s.artis = x - s.enYuksek; s.enYuksek = x; koy(s, i, x - s.tur[i]); } else throw new Error('Geçersiz hamle');
  s.soz[i] = true; ilerlet(s, i);
}
/** Masadan kalkan elini bırakır, fişi kendisinde kalır. */
export function pokerDus(s, i) { if (s.kalkti[i]) return; s.kalkti[i] = true; s.aktif[i] = false; if (!s.icinde[i] || s.katladi[i]) return; if (s.faz === 'goster') { s.cope[i] = true; return; } s.katladi[i] = true; if (s.sira === i || canli(s).length === 1) ilerlet(s, i); }
export const pokerBekleyen = (s, deger) => (s.faz === 'goster' ? canli(s).filter((i) => !s.cope[i] && deger(s.el, `${i}-0`) === null) : s.sira >= 0 ? [s.sira] : []);
