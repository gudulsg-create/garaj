// Garaj Ligi — günlük giriş serisi (saf): lige her gün giren menajerin takımı o akşamki maça daha hazır çıkar.
// Giriş, günün taktik kaydındaki g alanıdır (1: menajer karar verdi, 2: yalnız lige girdi). Alan bu özellikle geldi, eski kayıtlarda yoktur.

/** Üst üste gün sayısına göre etki: kondisyona eklenen ve oyuncu gücüne eklenen. */
export const GIRIS_BASAMAK = [{ gun: 1, kond: 4, guc: 0 }, { gun: 3, kond: 5, guc: 1 }, { gun: 7, kond: 7, guc: 2 }];
const TAVAN = GIRIS_BASAMAK.at(-1).gun;
/** Bir günü seriye işler. x: {n: üst üste gün, b: o gün girdi mi}. Kaçırılan gün seriyi bir alt basamağa düşürür. */
export function seriIlerle(x, girdi) { const n = x?.n ?? 0; if (girdi) return { n: Math.min(TAVAN, n + 1), b: true }; const y = GIRIS_BASAMAK.filter((z) => z.gun <= n); return { n: y.at(-2)?.gun ?? 0, b: false }; }
const basamagi = (n) => GIRIS_BASAMAK.filter((x) => x.gun <= n).at(-1);
/** Kulübün bugünkü etkisi; bugün girmeyen menajerin takımına işlemez. */
export function girisEtkisi(s, k) { const x = s.giris?.[k]; const y = x?.b ? basamagi(x.n) : null; return { kond: y?.kond ?? 0, guc: y?.guc ?? 0 }; }

const yaz = (x) => `+${x.kond} kondisyon${x.guc ? `, +${x.guc} güç` : ''}`;
/** Kulübüm ekranındaki kart: yedi basamaklı 3D merdiven, bu akşamki etki ve sıradaki basamak. */
export function seriKarti(s, k) {
  const x = s.giris?.[k] ?? { n: 0, b: false }; const e = girisEtkisi(s, k); const sonra = GIRIS_BASAMAK.find((y) => y.gun > x.n); const kup = Array.from({ length: TAVAN }, (_, i) => { const n = i + 1; const odul = GIRIS_BASAMAK.some((y) => y.gun === n); return `<i class="gs-kup${n <= x.n ? ' yan' : ''}${odul ? ' odul' : ''}" style="--n:${n}"><b></b><u></u><s></s>${odul ? `<em>${n}</em>` : ''}</i>`; }).join('');
  return `<section class="gseri" aria-label="Günlük giriş serisi"><div class="gs-sahne" aria-hidden="true"><div class="gs-merdiven">${kup}</div></div><div class="gs-yazi"><h3>Üst üste ${x.n} gün</h3><p class="gs-etki">${x.b ? `Bu akşam takımın ${yaz(e)} ile çıkıyor.` : 'Bugünkü girişin kaydediliyor.'}</p><p>${sonra ? `${sonra.gun - x.n} gün daha gir: ${yaz(sonra)}.` : 'En yüksek basamaktasın, her gün girerek koru.'}</p><small>Bir gün kaçırırsan seri bir basamak düşer. Yeni gün 20.30’da başlar.</small></div></section>`;
}
