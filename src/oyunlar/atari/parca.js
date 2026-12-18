// Garaj — Parça Birleştir: 4×4 tezgâhta parçalar kayar, aynı iki parça bir üst parçaya dönüşür.
export const PARCALAR = ['Vida', 'Somun', 'Yay', 'Buji', 'Dişli', 'Piston', 'Fren', 'Direksiyon', 'Motor', 'Araba', 'Garaj'];
export const HEDEF = PARCALAR.length;

export function parcaEkle(s, rast = Math.random) {
  const dolu = new Set(s.taslar.map((t) => t.yer)); const bos = Array.from({ length: 16 }, (_, i) => i).filter((i) => !dolu.has(i)); if (!bos.length) return null;
  const t = { id: ++s.sonId, k: rast() < 0.9 ? 1 : 2, yer: bos[Math.floor(rast() * bos.length)] }; s.taslar.push(t); return t;
}
export function parcaKur(rast = Math.random) { const s = { taslar: [], sonId: 0, puan: 0 }; parcaEkle(s, rast); parcaEkle(s, rast); return s; }

/** Bir satır/sütunun yuvaları, taşların yığıldığı uçtan başlayarak. */
const hat = (yon, n) => [0, 1, 2, 3].map((i) => (yon === 'sol' ? n * 4 + i : yon === 'sag' ? n * 4 + 3 - i : yon === 'yukari' ? i * 4 + n : (3 - i) * 4 + n));

/** Parçaları kaydırır. Hiçbir şey oynamazsa null; yoksa {giden: birleşip kaybolanlar (yeni yerleriyle), yeni: birleşenlerin id'leri}. */
export function kaydir(s, yon) {
  const yer = Object.fromEntries(s.taslar.map((t) => [t.yer, t])); const kalan = []; const giden = []; const yeni = []; let oynadi = false;
  for (let n = 0; n < 4; n++) {
    const h = hat(yon, n); const l = h.map((y) => yer[y]).filter(Boolean); let j = 0;
    for (let i = 0; i < l.length; i++) {
      const hedef = h[j++]; if (l[i].yer !== hedef) oynadi = true;
      if (l[i + 1]?.k === l[i].k) { giden.push({ ...l[i], yer: hedef }, { ...l[i + 1], yer: hedef }); const t = { id: ++s.sonId, k: l[i].k + 1, yer: hedef }; kalan.push(t); yeni.push(t.id); s.puan += 2 ** t.k; oynadi = true; i++; } else kalan.push({ ...l[i], yer: hedef });
    }
  }
  if (!oynadi) return null; s.taslar = kalan; return { giden, yeni };
}
export function parcaBitti(s) {
  if (s.taslar.length < 16) return false; const l = []; for (const t of s.taslar) l[t.yer] = t.k;
  return l.every((k, i) => (i % 4 === 3 || l[i + 1] !== k) && (i > 11 || l[i + 4] !== k));
}
