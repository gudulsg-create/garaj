// Söyleme! — Claude'dan ek kart isteme ve cevabı ayrıştırma.

const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export function kartIstemi(konu, adet = 20, mevcut = []) {
  return `Türkçe bir "yasak kelime" anlatma parti oyunu için "${konu}" konusunda ${adet} kart üret.
Her kartta anlatılacak bir kelime ve onu anlatırken SÖYLENMESİ YASAK 5 kelime olsun.
- Yasak kelimeler, anlatıcının en çok kullanmak isteyeceği en bariz ipuçları olsun.
- Yasak kelimelerde anlatılacak kelimenin kendisi olmasın; 5 yasak kelime birbirinden farklı olsun.
- Türkiye'deki bir arkadaş grubunun bileceği, güncel kelimeler seç.
${mevcut.length ? `- Şu kelimeler zaten var, tekrarlama: ${mevcut.slice(0, 200).join(', ')}.\n` : ''}
Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: [{"kelime":"...","yasak":["...","...","...","...","..."]}]`;
}

export function kartCevabiniCoz(metin) {
  let liste;
  try {
    const s = String(metin ?? '');
    liste = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
  } catch { throw new Error('Kartlar okunamadı'); }
  if (!Array.isArray(liste)) throw new Error('Kartlar okunamadı');
  const gorulen = new Set();
  const kartlar = [];
  for (const k of liste) {
    const kelime = String(k?.kelime ?? '').trim();
    const yasak = Array.isArray(k?.yasak) ? k.yasak.map((y) => String(y ?? '').trim()) : [];
    const ya = yasak.map(anahtar);
    if (!kelime || gorulen.has(anahtar(kelime))) continue;
    if (yasak.length !== 5 || ya.some((y) => !y) || new Set(ya).size !== 5 || ya.includes(anahtar(kelime))) continue;
    gorulen.add(anahtar(kelime));
    kartlar.push({ kelime, yasak });
  }
  if (kartlar.length < 5) throw new Error('Kartlar okunamadı');
  return kartlar;
}
