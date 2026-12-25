// Kim Farklı? — Claude'dan kelime çifti isteme ve cevabı ayrıştırma.

const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export function ciftIstemi(konu, adet = 15, mevcut = []) {
  return `Türkçe "imposter" kelime parti oyunu için "${konu}" konusunda ${adet} kelime çifti üret.
Oyunda çoğunluk bir kelimeyi, iki kişi (imposter) diğer kelimeyi alır; kimse kimin imposter olduğunu bilmez, herkes sırayla tek kelimelik ipucu verir.
- Çiftler hem KOMİK hem zor olsun: ilk ipuçları ikisine de uysun, konuştukça fark çıksın. İki tür karıştır: tanıdık anlar (örn. Aile grubu–Apartman grubu, Menemene soğan–Pizzaya ananas) ve ilgisiz görünüp aynı ipuçlarını paylaşanlar (örn. Penguen–Damat, Çamaşır makinesi–Gece kulübü).
- Eş anlamlı verme, tek kelimelik ipucuyla anlatılamayacak söz verme. Siyaset, din, cinsellik, beden ve ölüm konusu kullanma.
- Türkiye'deki bir arkadaş grubunun bileceği, güncel kelimeler seç; her kelime en fazla 3 sözcük ve 28 harf.
${mevcut.length ? `- Şunlar zaten var, tekrarlama: ${mevcut.slice(0, 150).join(', ')}.\n` : ''}
Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: [{"a":"...","b":"..."}]`;
}

export function ciftCevabiniCoz(metin) {
  let liste;
  try {
    const s = String(metin ?? '');
    liste = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
  } catch { throw new Error('Kelime çiftleri okunamadı'); }
  if (!Array.isArray(liste)) throw new Error('Kelime çiftleri okunamadı');
  const gorulen = new Set();
  const sonuc = [];
  for (const c of liste) {
    const a = typeof c?.a === 'string' ? c.a.trim() : '';
    const b = typeof c?.b === 'string' ? c.b.trim() : '';
    if (!a || !b || a.length > 30 || b.length > 30 || anahtar(a) === anahtar(b)) continue;
    const k = [anahtar(a), anahtar(b)].sort().join('|');
    if (gorulen.has(k)) continue;
    gorulen.add(k);
    sonuc.push([a, b]);
  }
  if (sonuc.length < 5) throw new Error('Kelime çiftleri okunamadı');
  return sonuc;
}
