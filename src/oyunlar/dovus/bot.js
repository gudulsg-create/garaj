// Garaj Dövüşü — bot. Rakibi birkaç kare gecikmeyle görür; insan gibi geç kalır ve yanılır. Tuş basar, kuralları çiğneyemez.
import { TUS, HAREKET, GUC, uzunluk } from './dovus.js';

export const SEVIYE = {
  kolay: { gecikme: 24, savun: 22, ceza: 15, saldir: 38, ara: 26, zincir: 20, ozel: 12, uyum: 35 },
  orta: { gecikme: 16, savun: 62, ceza: 62, saldir: 58, ara: 13, zincir: 55, ozel: 30, uyum: 85 },
  zor: { gecikme: 10, savun: 84, ceza: 88, saldir: 74, ara: 5, zincir: 90, ozel: 50, uyum: 95 },
};
export function botKur(seviye, tohum = 1) { return { a: SEVIYE[seviye] ?? SEVIYE.orta, r: (tohum % 2147483646) + 1, plan: [], gor: [], sonT: '', huy: [] }; }
const zar = (b, n) => { b.r = (b.r * 16807) % 2147483647; return b.r % n; };

/** s: maç, i: botun sırası. → basılı tuşlar */
export function botTus(b, s, i) {
  const f = s.o[i]; const r = s.o[1 - i]; b.gor.push({ d: r.d, h: r.h, t: r.t, y: r.y, x: r.x }); if (b.gor.length > b.a.gecikme) b.gor.shift(); if (s.faz !== 'dovus') { b.plan = []; return 0; }
  const G = b.gor[0]; const { YUKARI, ASAGI, YUMRUK, TEKME } = TUS; const on = r.x > f.x ? TUS.SAG : TUS.SOL; const ar = on === TUS.SAG ? TUS.SOL : TUS.SAG; const u = Math.abs(r.x - f.x);
  // Rakibin huyu: son altı vuruşun çoğu yumruk ya da çelmeyse eğilerek savunur
  const huy = (l) => b.huy.filter((h) => l.includes(h)).length; const alcak = huy(['celme', 'yumruk', 'capraz']) >= 3 && huy(['havatek', 'havayum']) < 2; const egil = () => (alcak && zar(b, 100) < b.a.uyum ? ASAGI : 0);
  // Gördüğü saldırıya bir kez karar verir
  const an = G.d === 'vur' ? `${G.h}${s.k - G.t}` : ''; const yeniVurus = G.d === 'vur' && G.t < 4 && an !== b.sonT;
  if (yeniVurus && u < 1600) { b.sonT = an; b.huy.push(G.h); if (b.huy.length > 6) b.huy.shift(); if (zar(b, 100) < b.a.savun) { const alt = HAREKET[G.h].kat === 'alt'; b.plan = [[ar | (alt ? ASAGI : egil()), 20]]; } }
  else if (G.d === 'hava' && u < 1100 && G.y > 300 && b.plan.length < 2 && zar(b, 100) < b.a.ceza / 6) b.plan = [[ASAGI, 1], [ASAGI | YUMRUK, 3]];
  else if (G.d === 'vur' && !r.deg && G.t > HAREKET[G.h].bas + HAREKET[G.h].ak && u < 1250 && !b.plan.length && zar(b, 100) < b.a.ceza / 3) b.plan = [[0, 1], [u < 1000 ? YUMRUK : TEKME, 3]];
  // Vuruş yiyince ya da savununca: savunmada kal, sonra karşılık ver
  const acikta = r.d === 'vur' && r.y === 0 ? uzunluk(r.h) - r.t : 0; const ceza = () => { const e = alcak && zar(b, 100) < b.a.uyum; return [[e ? ASAGI : 0, 1], [e ? ASAGI | (u < 880 ? YUMRUK : TEKME) : u < 950 ? YUMRUK : TEKME, 3]]; };
  if (f.d === 'sersem' && f.t === 1) b.plan = zar(b, 100) < b.a.savun ? [[ar | egil(), f.ser + 8 + zar(b, 8)], ...(zar(b, 100) < b.a.ceza ? ceza() : [])] : [];
  if (f.d === 'blok' && f.t === 1) b.plan = [[ar | (f.egik || (['yumruk', 'capraz', 'celme'].includes(r.h) && zar(b, 100) < b.a.uyum) ? ASAGI : 0), acikta - f.ser > 6 && zar(b, 100) < b.a.ceza ? f.ser : f.ser + 10], ...(zar(b, 100) < b.a.ceza ? ceza() : [])];
  // Eğilince yumruk üstünden geçer: boşa savuranı çelmele
  if (f.d !== 'vur' && f.egik && ['yumruk', 'capraz'].includes(G.h) && u < 1150 && r.d === 'vur' && !r.deg && zar(b, 100) < b.a.ceza / 3) b.plan = [[ASAGI, 1], [ASAGI | (u < 880 ? YUMRUK : TEKME), 3]];
  if (f.d === 'vur' && f.deg && HAREKET[f.h].zincir && !b.devam) { b.devam = 1; if (zar(b, 100) < b.a.zincir) b.plan = [[0, 1], [f.h === 'yumruk' && zar(b, 2) ? YUMRUK : TEKME, 2], [0, 4]]; } else if (f.d !== 'vur') b.devam = 0;
  // Gelen penalti: savun ya da üstünden atla
  const m = s.mermi.find((q) => q.i !== i); if (!m) b.top = 0; else if (!b.top && m.t > b.a.gecikme / 2 && Math.abs(m.x - f.x) < 1300) { b.top = 1; if (zar(b, 100) < b.a.savun) b.plan = zar(b, 3) && Math.abs(m.x - f.x) > 700 ? [[0, Math.max(1, Math.floor((Math.abs(m.x - f.x) - 900) / 62))], [YUKARI, 3], [0, 20]] : [[ar, 26]]; }
  if (f.guc >= GUC && !['dus', 'yat', 'kalk', 'yenik'].includes(r.d) && r.y === 0 && f.y === 0) {
    const uygun = { penalti: u > 1100, koz: u < 880, kapis: u > 700 && u < 1900, duses: u < 1150 }[f.tip]; const firsat = G.d === 'vur' || (f.d === 'vur' && f.deg); if (uygun && zar(b, 1000) < b.a.ozel * (firsat ? 4 : 1)) b.plan = [[0, 1], [TUS.OZEL, 3], [0, 6]];
  }
  if (['sav', 'blok'].includes(G.d) && u < 800 && r.y === 0 && f.d !== 'vur' && zar(b, 100) < b.a.ceza / 7) b.plan = [[0, 1], [YUMRUK | TEKME, 3], [0, 8]];
  // Hep çelme atana karşı: çelme yerden gider, üstünden atlayıp tekmeler
  if (!b.plan.length && f.y === 0 && u > 600 && u < 1400 && huy(['celme']) >= 3 && !['dus', 'yat', 'kalk', 'yenik'].includes(r.d) && zar(b, 100) < b.a.uyum / 2) b.plan = [[u > 900 ? on | YUKARI : YUKARI, 2], [0, 16], [TEKME, 3], [0, 12]];
  if (!b.plan.length) {
    const z = zar(b, 100); const sal = zar(b, 100) < b.a.saldir; const bekle = [0, 4 + zar(b, b.a.ara + 1)];
    if (['dus', 'yat', 'yenik'].includes(r.d)) b.plan = u < 1300 ? [[ar, 14], bekle] : [bekle];
    else if (u > 1700) b.plan = z < 72 ? [[on, 12 + zar(b, 14)]] : z < 82 && sal ? [[on | YUKARI, 2], [on, 18], [TEKME, 3], [0, 8]] : z < 92 ? [bekle] : [[ar, 12]];
    else if (u > 1000) b.plan = sal ? (z < 34 && u < 1330 ? [[TEKME, 3], bekle] : z < 50 && u < 1250 ? [[ASAGI, 1], [ASAGI | TEKME, 3], bekle] : z < 86 ? [[on, 8 + zar(b, 6)]] : [[on | YUKARI, 2], [on, 12], [zar(b, 2) ? TEKME : YUMRUK, 3], [0, 8]]) : z < 45 ? [[ar, 10 + zar(b, 12)]] : z < 70 ? [[on, 8]] : [bekle];
    else b.plan = sal ? (z < 52 ? [[YUMRUK, 3], [0, 6]] : z < 68 ? [[ASAGI, 1], [ASAGI | TEKME, 3], bekle] : z < 80 ? [[ASAGI, 1], [ASAGI | YUMRUK, 3], bekle] : [[TEKME, 3], bekle]) : z < 55 ? [[ar, 14 + zar(b, 12)]] : z < 75 ? [[ar | ASAGI, 16]] : [bekle];
  }
  const p = b.plan[0]; if (--p[1] <= 0) b.plan.shift(); return p[0];
}
