// Sitede Hain Var — oyunu yürüten taraf: kuralları işletir, botları oynatır. Online'da yalnız odayı kuranın telefonunda çalışır.
import { uygula, ilerlet, ayril, basYeri, canlilar } from './hain.js';
import { botlar } from './bot.js';

/** d: kur() çıktısı ya da saklanan durum. bagli(id): telefonu bağlı mı. soz(id, metin): bot sohbete yazdı. degisti(d): herkese yeni durum gitsin. */
export function yonetici(d, { bagli = () => true, degisti = () => {}, soz = () => {}, r = Math.random } = {}) {
  const yerler = new Map(); const dagit = () => { const l = Object.keys(d.kisi); l.forEach((id) => { yerler.set(id, { ...basYeri(d.kisi[id].i, l.length) }); }); }; dagit();
  const yer = (id) => yerler.get(id) ?? null; let faz = d.faz;
  const niyet = (id, n, z) => { const once = n?.t === 'bayilt' ? yer(n.v) : null; if (!uygula(d, id, n, yer, z)) return false; if (once) zeka.gordu(id, once); if (d.faz !== faz) fazDegisti(); degisti(d); return true; };
  const zeka = botlar(d, { yer, niyet, soz, r }); const fazDegisti = () => { faz = d.faz; if (faz === 'oyun' || faz === 'toplanti') dagit(); zeka.faz(faz); }; zeka.faz(faz);
  return {
    d, yer, niyet,
    /** Oyuncunun telefonundan gelen yer. */
    konum(id, k) { if (d.kisi[id] && !d.kisi[id].b && k) { const y = yerler.get(id) ?? {}; y.x = k.x; y.z = k.z; y.g = k.g ?? 0; yerler.set(id, y); } },
    soylendi: (id, metin) => zeka.duydu(id, metin),
    /** Zamanı ilerletir: süreler ve botlar. */
    adim(dt, z) { if (ilerlet(d, z, (id) => d.kisi[id].b || bagli(id))) { if (d.faz !== faz) fazDegisti(); degisti(d); } if (d.faz === 'oyun' || d.faz === 'toplanti') zeka.adim(dt, z); },
    cikar(id, z) { if (ayril(d, id, z)) { if (d.faz !== faz) fazDegisti(); degisti(d); } },
    canlilar: () => canlilar(d),
  };
}
