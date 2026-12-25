// Garaj 3B — masa oyunlarının sahne yardımcıları: yalnız gerektiğinde çizen döngü ve taş hareketi.

/** Sahne durağanken çizmez, pil harcamaz. uyan(ms): o kadar süre her karede çizer. */
export function uyanik(tuval, ciz) {
  let no = 0; let bitis = 0; let kapandi = false; const kare = () => { no = 0; if (kapandi) return; ciz(performance.now()); if (!no && performance.now() < bitis) no = requestAnimationFrame(kare); };
  const uyan = (ms = 100) => { bitis = Math.max(bitis, performance.now() + ms); if (!no && !kapandi) no = requestAnimationFrame(kare); };
  const go = new ResizeObserver(() => uyan(150)); go.observe(tuval); document.fonts?.ready?.then(() => uyan(200)); tuval.addEventListener('webglcontextrestored', () => uyan(300));
  return { uyan, kapat: () => { kapandi = true; cancelAnimationFrame(no); go.disconnect(); } };
}
const yumusak = (t) => t * t * (3 - 2 * t);
/**
 * Taşların önceki ve yeni yerlerini eşleyip hareket ettirir. guncelle([{t: tür, p: [x, y, z], ...}]):
 * g verilirse yeni taş oradan gelir. Yerinde duran aynen kalır, kalanlar aynı türden en yakın boşalan yerden gelir, karşılığı olmayan küçülerek çıkar.
 * → anlik(n): [{...taş, p, o: ölçek}]
 */
export function hareketli({ sure = 280, zip = 0.5 } = {}) {
  let l = []; let ilk = true; const yer = (e, n) => { const u = Math.min(1, Math.max(0, (n - e.bas) / e.sure)); const y = yumusak(u); return [0, 1, 2].map((i) => e.a[i] + (e.p[i] - e.a[i]) * y + (i === 1 ? Math.sin(u * Math.PI) * e.zip : 0)); };
  return {
    guncelle(yeni, n = performance.now()) {
      const eski = l.filter((e) => !e.son); const giden = l.filter((e) => e.son && n < e.son); const bos = new Set(eski); const ayni = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-3; const es = new Map();
      for (const y of yeni) for (const e of bos) if (e.t === y.t && ayni(e.p, y.p)) { es.set(y, e); bos.delete(e); break; }
      let oynadi = false; const sonuc = yeni.map((y) => {
        const e = es.get(y); if (e) return { ...e, ...y }; let en = null; let u = Infinity; for (const x of bos) { if (x.t !== y.t) continue; const d = Math.hypot(x.p[0] - y.p[0], x.p[2] - y.p[2]); if (d < u) { u = d; en = x; } }
        oynadi = true; if (en) { bos.delete(en); return { ...y, a: yer(en, n), bas: n, sure: sure + Math.min(220, u * 30), zip: zip * Math.min(1, u / 2), dogus: en.dogus }; } if (y.g && !ilk) return { ...y, a: y.g, bas: n, sure: sure * 1.35, zip, dogus: 0 }; return { ...y, a: y.p, bas: n, sure: 1, zip: 0, dogus: ilk ? 0 : n + sure * 0.6 };
      });
      for (const e of bos) { oynadi = true; giden.push({ ...e, son: n + sure + 160 }); } l = [...sonuc, ...giden]; ilk = false; return oynadi;
    },
    anlik(n) { l = l.filter((e) => !e.son || n < e.son); return l.map((e) => ({ ...e, p: yer(e, n), o: e.son ? Math.min(1, (e.son - n) / 160) : e.dogus ? Math.min(1, Math.max(0, (n - e.dogus) / 160)) : 1 })); },
  };
}
