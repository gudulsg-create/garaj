// Güncel Bilgi Yarışı — Claude'dan ek soru isteme ve cevabı ayrıştırma.

const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export function soruIstemi(konu, adet = 10, mevcut = []) {
  return `Türkiye'deki bir arkadaş grubu için "${konu}" konusunda ${adet} çoktan seçmeli bilgi yarışması sorusu yaz.
- Sadece cevabından kesinlikle emin olduğun soruları yaz; emin değilsen o soruyu yazma. Zamanla değişebilecek bilgilerde yılı soruda belirt.
- Her soruda 1 doğru, 3 inandırıcı yanlış şık olsun; şıklar birbirinden farklı ve aynı türden olsun.
- Kısa, net sorular; zorluk karışık; taraflı siyaset yok.
${mevcut.length ? `- Şu sorular zaten var, tekrarlama: ${mevcut.slice(0, 120).join(' | ')}\n` : ''}
Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: [{"soru":"...","dogru":"...","yanlis":["...","...","..."]}]`;
}

export function soruCevabiniCoz(metin, kategori) {
  let liste;
  try {
    const s = String(metin ?? '');
    liste = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
  } catch { throw new Error('Sorular okunamadı'); }
  if (!Array.isArray(liste)) throw new Error('Sorular okunamadı');
  const gorulen = new Set();
  const sonuc = [];
  for (const q of liste) {
    const soru = typeof q?.soru === 'string' ? q.soru.trim() : '';
    const dogru = typeof q?.dogru === 'string' ? q.dogru.trim() : '';
    const yanlis = Array.isArray(q?.yanlis) ? q.yanlis.map((y) => (typeof y === 'string' ? y.trim() : '')) : [];
    const hepsi = [dogru, ...yanlis];
    if (!soru || soru.length > 200 || yanlis.length !== 3 || hepsi.some((x) => !x || x.length > 80)) continue;
    if (new Set(hepsi.map(anahtar)).size !== 4 || gorulen.has(anahtar(soru))) continue;
    gorulen.add(anahtar(soru));
    sonuc.push({ kategori, soru, dogru, yanlis, claude: true });
  }
  if (sonuc.length < 5) throw new Error('Sorular okunamadı');
  return sonuc;
}
