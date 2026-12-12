// Kapış! — Claude hakem istemleri ve cevap ayrıştırma.

const anahtar = (s) => String(s).trim().toLocaleLowerCase('tr');

/** Metnin içindeki ilk JSON değerini (nesne veya dizi) çıkarır. */
function jsonCikar(metin, ac, kapa) {
  const s = String(metin ?? '');
  const bas = s.indexOf(ac);
  const son = s.lastIndexOf(kapa);
  if (bas < 0 || son <= bas) throw new Error('JSON yok');
  return JSON.parse(s.slice(bas, son + 1));
}

export function hakemIstemi(oyun) {
  const { kategori } = oyun.tur;
  const boy = oyun.ayar.takimBoyu;
  const takimlar = oyun.oyuncular.map((p) => {
    const satirlar = p.takim.length
      ? p.takim.map((t) => `  - ${t.secenek} (${t.fiyat} TL)`).join('\n')
      : '  (hiç seçim yok)';
    const eksik = boy - p.takim.length;
    return `${p.ad}${eksik > 0 ? ` — ${eksik} yer eksik` : ''}:\n${satirlar}`;
  }).join('\n\n');

  return `Bir arkadaş grubunun "açık artırma" parti oyununda hakemsin.
Her oyuncu eşit bütçeyle açık artırmaya katılıp "${kategori}" kategorisinden ${boy} kişilik/öğelik bir takım kurdu.

Takımlar:
${takimlar}

Kurallar:
- Her takıma 0-100 arası tamsayı puan ver: seçimlerin bu kategoriye göre gücü, kalitesi ve uyumu belirler.
- Harcanan para puanı ETKİLEMEZ; sadece takımın gücüne bak.
- Takımı eksik olan oyuncu, her eksik yer için belirgin puan kaybeder.
- Bilgini en güncel haliyle kullan (ör. futbolcular için güncel form ve kulüp).
- Türkçe yaz; esprili ve samimi ol ama adil kal. Her seçime en fazla bir cümle yorum.
- Eşitlik olursa yine de tek kazanan seç.

Yalnızca şu JSON'u döndür, başka hiçbir şey yazma:
{"teams":[{"player":"<oyuncu adı>","score":<0-100>,"comments":[{"pick":"<seçim>","note":"<kısa yorum>"}]}],"winner":"<oyuncu adı>","summary":"<2-3 cümlelik eğlenceli genel değerlendirme>"}`;
}

export function hakemCevabiniCoz(metin, oyuncuAdlari) {
  try {
    const d = jsonCikar(metin, '{', '}');
    if (!Array.isArray(d.teams)) throw new Error();
    const beklenen = new Set(oyuncuAdlari.map(anahtar));
    const gorulen = new Set();
    const teams = d.teams.map((t) => {
      const k = anahtar(t?.player ?? '');
      if (!beklenen.has(k) || gorulen.has(k)) throw new Error();
      gorulen.add(k);
      if (!Number.isInteger(t.score) || t.score < 0 || t.score > 100) throw new Error();
      const ad = oyuncuAdlari.find((a) => anahtar(a) === k);
      const comments = Array.isArray(t.comments)
        ? t.comments.filter((c) => c && c.pick != null).map((c) => ({ pick: String(c.pick), note: String(c.note ?? '') }))
        : [];
      return { player: ad, score: t.score, comments };
    });
    if (gorulen.size !== beklenen.size) throw new Error();
    const winner = oyuncuAdlari.find((a) => anahtar(a) === anahtar(d.winner ?? ''));
    if (!winner) throw new Error();
    return { teams, winner, summary: String(d.summary ?? '') };
  } catch {
    throw new Error('Hakem cevabı okunamadı');
  }
}

export function secenekIstemi(kategori, adet = 15) {
  return `Bir "açık artırma" parti oyunu için "${kategori}" kategorisinde ${adet} seçenek üret.
- Seçenekler EN GÜNCEL halleriyle olsun: kişiyse bugün aktif olanlar (ör. futbolcu ise şu an oynayanlar, güncel kulübüyle), emekli/vefat etmiş/geçmişte kalmış isimleri koyma — kategori açıkça geçmişi istemiyorsa.
- Güçlü ve zayıf seçenekler karışık olsun ki artırma heyecanlı geçsin; birkaç tartışmalı seçenek ekle.
- Kısa yaz: kişi adı veya kısa ad; gerekirse parantez içinde 1-3 kelime (ör. kulüp).
- Türkiye'deki bir arkadaş grubunun tanıyacağı seçenekleri öne al.

Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: ["...","..."]`;
}

export function ekSecenekIstemi(kategori, mevcut, adet) {
  return `Bir "açık artırma" parti oyununda "${kategori}" kategorisi için ${adet} EK seçenek üret.
Şunlar zaten listede, bunları ve bunların aynısını TEKRARLAMA: ${mevcut.join(', ')}.
- Seçenekler en güncel halleriyle olsun; mevcut listeyle aynı tarzda ve kısa yaz.
- Güçlü ve zayıf seçenekler karışık olsun.

Yalnızca JSON dizisi döndür, başka hiçbir şey yazma: ["...","..."]`;
}

export function secenekCevabiniCoz(metin, enAz = 8) {
  let liste;
  try { liste = jsonCikar(metin, '[', ']'); } catch { throw new Error('Seçenek listesi okunamadı'); }
  if (!Array.isArray(liste)) throw new Error('Seçenek listesi okunamadı');
  const gorulen = new Set();
  const temiz = [];
  for (const x of liste) {
    const t = String(x ?? '').trim();
    if (t && !gorulen.has(anahtar(t))) { gorulen.add(anahtar(t)); temiz.push(t); }
  }
  if (temiz.length < enAz) throw new Error('Yeterli seçenek gelmedi');
  return temiz;
}
