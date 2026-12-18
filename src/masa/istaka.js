// Garaj — 101 ıstakası: iki katlı, 30 yuvalı raf. Taşlar yuvalarda durur, oyuncu yerlerini kendisi değiştirir.
export const YUVA = 30;

/** Eski düzeni eldeki taşlara uydurur: kalan yerinde durur, giden boşalır, yeni gelen ilk boş yuvaya girer. */
export function istakaGuncelle(duzen, refs) {
  const el = new Set(refs); const d = Array.from({ length: YUVA }, (_, i) => (duzen?.[i] && el.has(duzen[i]) ? duzen[i] : null));
  const var_ = new Set(d.filter(Boolean)); for (const r of refs) if (!var_.has(r)) { const k = d.indexOf(null); if (k < 0) break; d[k] = r; }
  return d;
}

/** Seçili taşları dokunulan yuvadan başlayarak sırayla ilk boş yuvalara koyar; yer kalmazsa baştan boş yuva arar. */
export function istakaTasi(duzen, secili, hedef) {
  const s = new Set(secili); const d = duzen.map((r) => (s.has(r) ? null : r));
  let k = hedef; for (const r of secili) { let n = 0; while (d[k % YUVA] !== null && n < YUVA) { k++; n++; } d[k % YUVA] = r; k++; }
  return d;
}

/** Perleri arada birer boşlukla, sonra kalan taşları dizer. Boşluklar sığmazsa boşluksuz dizer. */
export function istakaSirala(perler, kalan) {
  const hepsi = perler.flat().length + kalan.length; const bosluk = hepsi + perler.length <= YUVA;
  const l = []; for (const p of perler) { l.push(...p); if (bosluk) l.push(null); } l.push(...kalan);
  return Array.from({ length: YUVA }, (_, i) => l[i] ?? null);
}
