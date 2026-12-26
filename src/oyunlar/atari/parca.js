// Garajı Döşe
export const PARCALAR = ['Şeker', 'Çay', 'Çekirdek', 'Deste', 'Tavla', 'Hoparlör', 'Abajur', 'Puf', 'Berjer', 'Kanepe', 'Garaj'];
export const HEDEF = PARCALAR.length;

export function parcaEkle(s, rast = Math.random) {
  const dolu = new Set(s.taslar.map((t) => t.yer)); const bos = Array.from({ length: 16 }, (_, i) => i).filter((i) => !dolu.has(i)); if (!bos.length) return null;
  const t = { id: ++s.sonId, k: rast() < 0.9 ? 1 : 2, yer: bos[Math.floor(rast() * bos.length)] }; s.taslar.push(t); return t;
}
export function parcaKur(rast = Math.random) { const s = { taslar: [], sonId: 0, puan: 0, seri: 0, geri: 3, gecmis: null, enUst: 1 }; parcaEkle(s, rast); parcaEkle(s, rast); s.enUst = Math.max(...s.taslar.map((t) => t.k)); return s; }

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

export function hamle(s, yon, rast = Math.random) {
  // kaydir yeni taş nesneleri kurar, eski dizi geri alma için yeterli.
  const { taslar, sonId, puan, seri } = s;
  const sonuc = kaydir(s, yon); if (!sonuc) return null;
  s.gecmis = { taslar, sonId, puan, seri };
  s.seri = sonuc.yeni.length ? seri + 1 : 0;
  const kat = Math.max(0, Math.min(5, s.seri - 2));
  s.puan += Math.floor((s.puan - puan) * kat / 10);
  const eklenen = parcaEkle(s, rast);
  const ust = Math.max(...s.taslar.map((t) => t.k));
  if (ust > s.enUst) {
    s.geri = Math.min(3, s.geri + Math.max(0, ust - Math.max(6, s.enUst)));
    s.enUst = ust;
  }
  return { ...sonuc, eklenen, kazanc: s.puan - puan, seri: s.seri };
}

export function geriAl(s) {
  if (!s.geri || !s.gecmis) return false;
  Object.assign(s, s.gecmis); s.gecmis = null; s.geri--; return true;
}
