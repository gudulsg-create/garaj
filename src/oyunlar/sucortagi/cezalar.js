// Suç Ortağı — kaybeden tarafa ceza önerileri ve Claude'dan yeni öneri isteme.

const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export const CEZALAR = [
  'Bir sonraki turda herkese çay/kahve servisi yapar.',
  'Kazananların seçtiği bir şarkıyı nakaratıyla söyler.',
  '1 dakika boyunca tavuk gibi konuşur.',
  'Grubun ortak sohbetine kazananların yazdığı mesajı atar.',
  'Bir sonraki oyunun bütün kurulumunu tek başına yapar.',
  'Kazananlardan birini 30 saniye boyunca abartılı şekilde över.',
  '10 şınav çeker (veya 20 squat yapar).',
  'Bir sonraki oyuna kadar herkese "efendim" diye hitap eder.',
  'Telefonundaki son fotoğrafı gruba gösterir.',
  'Kazananların seçtiği bir aksanla 2 dakika konuşur.',
  'Masadaki boş bardakları toplar, ortalığı toparlar.',
  'Bir sonraki turda sadece soru sorarak konuşabilir.',
  'Bir ünlüyü taklit eder, diğerleri kim olduğunu bilmeye çalışır.',
  'Kazananlar için 1 dakikalık bir zafer konuşması yazıp okur.',
  'Bir sonraki buluşmada çerezleri o getirir.',
  'Kazananlardan birinin profil fotoğrafını 1 saat kullanır.',
  '30 saniye boyunca gülmeden herkesin gözüne bakar.',
  'En sevdiği yemeğin tarifini haber spikeri gibi sunar.',
  'Bir sonraki oyunda telefonu tutan moderatör olur.',
  'Kazananların seçtiği bir dans figürünü 15 saniye yapar.',
  'Annesine/babasına "Seni seviyorum" diye mesaj atar.',
  'Bir dakika boyunca her cümlesini kafiyeli kurar.',
  'Grubun bir sonraki planını organize etmekle görevlendirilir.',
  'Kazananların her birine birer iltifat eder.',
  'Bir sonraki tura kadar ayakta durur.',
  'En utanç verici çocukluk anısını anlatır.',
  'Bir sonraki oyunda kazananların yerine puan tutar.',
  'Kazananlar için sahte bir televizyon reklamı canlandırır.',
];

export function cezaIstemi(kaybeden, adet = 10, mevcut = []) {
  return `Türkiye'deki bir arkadaş grubu "Suç Ortağı" adlı gizli rol oyunu oynuyor. Oyunu ${kaybeden} kaybetti; kazananlar onlara eğlenceli bir ceza verecek.
${adet} farklı ceza önerisi yaz.
- Zararsız, komik, aynı ortamda hemen yapılabilir olsun; para harcatmasın, tehlikeli veya aşağılayıcı olmasın.
- Her öneri tek kısa cümle (en fazla 100 karakter).
${mevcut.length ? `- Şunlar zaten var, tekrarlama: ${mevcut.slice(0, 100).join(' | ')}\n` : ''}
Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: ["...","..."]`;
}

export function cezaCevabiniCoz(metin) {
  let liste;
  try {
    const s = String(metin ?? '');
    liste = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
  } catch { throw new Error('Cezalar okunamadı'); }
  if (!Array.isArray(liste)) throw new Error('Cezalar okunamadı');
  const gorulen = new Set();
  const sonuc = [];
  for (const c of liste) {
    if (typeof c !== 'string') continue;
    const t = c.trim();
    if (!t || t.length > 120 || gorulen.has(anahtar(t))) continue;
    gorulen.add(anahtar(t));
    sonuc.push(t);
  }
  if (sonuc.length < 3) throw new Error('Cezalar okunamadı');
  return sonuc;
}
