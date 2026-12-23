// Garaj — borç kuralları (saf). Kayıt: borc/{id} = {a: alan, v: veren, n: tutar, y: yazan, m: not, z, ok, red, sil, o: {id: {n, z}}}
// İki taraf da yazabilir: alan yazarsa "istek", veren yazarsa "teklif". Karşı taraf onaylayınca coin el değiştirir. Faiz yok.
export const BORC_AZ = 10;
export const BORC_COK = 5000;

export function borcTutar(m, en = BORC_COK, az = BORC_AZ) { const s = String(m ?? '').trim().replace(/\./g, ''); return /^\d{1,5}$/.test(s) && Number(s) >= az && Number(s) <= en ? Number(s) : null; }

/** Tek kaydın durumu. hesap: defterin borç satırı ({gecerli, kalan, odenen}). */
export function borcDurumu(b, hesap) {
  if (b.red) return 'red'; if (!b.ok) return 'bekliyor'; if (!hesap?.gecerli) return 'gecersiz'; if (hesap.kalan <= 0) return 'odendi'; return b.sil ? 'silindi' : 'acik';
}

/** Üyenin borç sayfası: karşı tarafın cevabını bekleyen, kendi cevabı beklenen, borçları, alacakları, bitenler. */
export function borcOzeti(borc, hesaplar, u) {
  const s = { cevapla: [], giden: [], borcum: [], alacak: [], biten: [], toplamBorc: 0, toplamAlacak: 0 };
  for (const [id, b] of Object.entries(borc ?? {}).sort((x, y) => y[1].z - x[1].z)) {
    if (b.a !== u && b.v !== u) continue; const h = hesaplar?.[id]; const durum = borcDurumu(b, h); const x = { id, ...b, durum, kalan: h?.kalan ?? b.n, odenen: h?.odenen ?? 0, kim: b.a === u ? b.v : b.a, alan: b.a === u };
    if (durum === 'bekliyor') (b.y === u ? s.giden : s.cevapla).push(x); else if (durum === 'acik') { if (x.alan) { s.borcum.push(x); s.toplamBorc += x.kalan; } else { s.alacak.push(x); s.toplamAlacak += x.kalan; } } else s.biten.push(x);
  }
  return s;
}
