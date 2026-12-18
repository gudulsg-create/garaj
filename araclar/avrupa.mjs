// Garaj İddaa — Şampiyonlar Ligi, Avrupa Ligi ve Konferans Ligi maçlarını Vikipedi'den (CC BY-SA) okur, data/avrupa.json yazar.
// GitHub Actions çalıştırır: node araclar/avrupa.mjs
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gucHesapla, garajOrani } from '../src/platform/iddaa-mantik.js';

const SAAT = 3600_000; const GUN = 24 * SAAT;
export const SAYFALAR = { sl: 'UEFA Champions League', al: 'UEFA Europa League', kl: 'UEFA Conference League' };
const TR = { 'Bayern Munich': 'Bayern Münih', 'Inter Milan': 'Inter', 'AC Milan': 'Milan', 'Paris Saint-Germain': 'PSG', 'Manchester United': 'Man. United', 'Manchester City': 'Man. City', 'Red Star Belgrade': 'Kızılyıldız', Copenhagen: 'Kopenhag', 'Slavia Prague': 'Slavia Prag', 'Sparta Prague': 'Sparta Prag', 'Shakhtar Donetsk': 'Şahtar Donetsk', 'Dynamo Kyiv': 'Dinamo Kiev', Olympiacos: 'Olimpiakos', 'AEK Athens': 'AEK Atina', Marseille: 'Marsilya', 'Borussia Dortmund': 'Dortmund', 'Bayer Leverkusen': 'Leverkusen', 'VfB Stuttgart': 'Stuttgart', 'RB Leipzig': 'Leipzig', 'SC Freiburg': 'Freiburg', 'Sporting CP': 'Sporting', 'Brighton & Hove Albion': 'Brighton', 'Heart of Midlothian': 'Hearts', 'Universitatea Craiova': 'U. Craiova', Qarabağ: 'Karabağ', Ferencváros: 'Ferencváros' };

const kimlik = (ad) => ad.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/đ/gi, 'd').replace(/æ/gi, 'ae').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** "[[KAA Gent|Gent]] {{fbaicon|BEL}}" → "Gent" */
const takimAdi = (s) => s.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/\{\{[^{}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}|<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
const takim = (ad) => ({ id: kimlik(ad), ad, kisa: TR[ad] ?? ad });

/** Orta Avrupa saati → ISO (yaz saati dahil). */
function ortaAvrupa(y, a, g, s, d) {
  for (const k of [1, 2]) { const t = Date.UTC(y, a - 1, g, s - k, d); const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(t); if (Number(p) % 24 === s % 24) return new Date(t).toISOString(); }
  return null;
}
/** {{goal|3||32|pen.|90+1}} → [3, 32, 90]; uzatma dakikası normal süreye sayılır */
function dakikalar(s) { return [...(s ?? '').matchAll(/\{\{\s*goal\s*\|([^{}]*)\}\}/gi)].flatMap((x) => x[1].split('|').filter((_, i) => i % 2 === 0)).map((x) => parseInt(x, 10)).filter((x) => x > 0); }

/** Vikipedi sayfasının kaynak metni → maçlar. faz: lig | eleme. skor: 90 dakikanın skoru (uzatma golleri sayılmaz). */
export function kutulariOku(metin, lig, faz) {
  const l = [];
  for (const p of metin.replace(/<!--[\s\S]*?-->/g, '').split(/\{\{\s*(?:#invoke:\s*)?Football box(?: collapsible)?\b/i).slice(1)) {
    const al = (k) => p.match(new RegExp(`\\n\\s*\\|\\s*${k}\\s*=[ \\t]*([\\s\\S]*?)(?=\\n\\s*\\||\\n\\}\\}|$)`))?.[1].trim() ?? '';
    const t = al('date').match(/(\d{4})\|(\d{1,2})\|(\d{1,2})/); const ev = takimAdi(al('team1')); const dep = takimAdi(al('team2'));
    if (!t || !ev || !dep || /winner|loser|\bTBD\b/i.test(`${ev} ${dep}`)) continue;
    const s = al('time').match(/^(\d{1,2}):(\d{2})/); const sk = al('score').match(/^(\d{1,2})\s*[–-]\s*(\d{1,2})(?!\d)/); let elle = false; let skor = sk ? { ev: Number(sk[1]), dep: Number(sk[2]) } : null;
    if (skor && /^(y|yes|1)/i.test(al('aet'))) { const a = dakikalar(al('goals1')); const b = dakikalar(al('goals2')); skor = a.length === skor.ev && b.length === skor.dep ? { ev: a.filter((x) => x <= 90).length, dep: b.filter((x) => x <= 90).length } : null; elle = !skor; }
    l.push({ lig, macId: `${lig}-${faz === 'lig' ? 'l' : 'e'}-${kimlik(ev)}-${kimlik(dep)}`, faz, ev: takim(ev), dep: takim(dep), tarih: s ? ortaAvrupa(Number(t[1]), Number(t[2]), Number(t[3]), Number(s[1]), Number(s[2])) : null, skor, ...(elle ? { elle } : {}) });
  }
  return l;
}

/**
 * Eski liste + okunan maçlar → yeni liste. Her ligin sıradaki maç haftası (ilk maçtan sonraki 4 gün) yayınlanır; yayınlanan oran değişmez.
 * Skor, maç bitecek kadar zaman geçince ve art arda iki okumada aynı görülünce yazılır. Başlayan maçın saati artık değişmez.
 */
export function listeKur(okunan, eski, simdi, ligler) {
  const liste = new Map((eski ?? []).map((m) => [m.macId, m]));
  for (const lig of ligler) {
    const f = okunan.filter((m) => m.lig === lig); if (!f.length) continue; const guc = gucHesapla(f);
    const gelecek = f.filter((m) => !m.skor && !m.iade && m.tarih && Date.parse(m.tarih) > simdi); const ilk = Math.min(...gelecek.map((m) => Date.parse(m.tarih)));
    for (const m of gelecek) if (!liste.has(m.macId) && Date.parse(m.tarih) < ilk + 4 * GUN) liste.set(m.macId, { lig: m.lig, macId: m.macId, faz: m.faz, ev: m.ev, dep: m.dep, tarih: m.tarih, skor: null, oran: garajOrani(guc, m.ev.id, m.dep.id) });
    for (const m of f) {
      const e = liste.get(m.macId); if (!e || e.skor || e.iade) continue; const z = Date.parse(e.tarih); const y = { ...e };
      if (simdi < z && m.tarih && Date.parse(m.tarih) > simdi) y.tarih = m.tarih;
      if (m.iade) { y.iade = true; liste.set(m.macId, y); continue; }
      if (m.kesin) { if (m.skor && simdi > z) y.skor = m.skor; else if (simdi > z + 4 * GUN) y.iade = true; liste.set(m.macId, y); continue; } // resmî veri: ikinci okuma gerekmez
      if (simdi > z + (m.faz === 'lig' ? 2.1 : 3) * SAAT) {
        if (m.skor && e.aday && e.aday.ev === m.skor.ev && e.aday.dep === m.skor.dep) { y.skor = m.skor; delete y.aday; } else if (m.skor) y.aday = m.skor; else { delete y.aday; if (m.elle) y.elle = true; else if (simdi > z + 4 * GUN) y.iade = true; }
      }
      liste.set(m.macId, y);
    }
  }
  return [...liste.values()].sort((a, b) => a.tarih.localeCompare(b.tarih) || a.macId.localeCompare(b.macId));
}

export const avrupaKur = (okunan, eski, simdi) => listeKur(okunan, eski, simdi, Object.keys(SAYFALAR));

/** Sezon adı: temmuzdan başlar. */
export const sezonAdi = (t) => { const d = new Date(t); const y = d.getUTCFullYear() - (d.getUTCMonth() < 6 ? 1 : 0); return `${y}–${String(y + 1).slice(2)}`; };
/** Vikipedi'yi boşuna yormamak için: skor bekleyen maç varsa her seferinde, yoksa 6 saatte bir. */
export const okumaZamani = (eski, son, simdi) => !son || simdi - Date.parse(son) > 6 * SAAT || (eski ?? []).some((m) => !m.skor && !m.iade && simdi > Date.parse(m.tarih) + 2.1 * SAAT);

async function sayfa(ad) {
  const r = await fetch(`https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(ad.replace(/ /g, '_'))}&action=raw`, { headers: { 'User-Agent': 'GarajMaclar/1.0 (https://github.com/gudulsg-create/garaj)' } });
  if (r.status === 404) return null; if (!r.ok) throw new Error(`${ad}: HTTP ${r.status}`); return r.text();
}

async function calistir() {
  const yol = new URL('../data/avrupa.json', import.meta.url); const eski = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : { okuma: null, maclar: [] }; const simdi = Date.now();
  if (!okumaZamani(eski.maclar, eski.okuma, simdi)) { console.log('Avrupa maçları güncel'); return; }
  const s = sezonAdi(simdi); const okunan = []; let hata = 0;
  for (const [lig, ad] of Object.entries(SAYFALAR)) {
    try { const a = await sayfa(`${s} ${ad} league phase`); await new Promise((r) => setTimeout(r, 1500)); const b = await sayfa(`${s} ${ad} knockout phase`); await new Promise((r) => setTimeout(r, 1500)); okunan.push(...(a ? kutulariOku(a, lig, 'lig') : []), ...(b ? kutulariOku(b, lig, 'eleme') : [])); } catch (e) { hata++; console.warn(e.message); }
  }
  if (!okunan.length) { if (hata) process.exitCode = 1; console.warn('Avrupa maçı okunamadı, eski liste duruyor'); return; }
  const maclar = avrupaKur(okunan, eski.maclar, simdi);
  writeFileSync(yol, `${JSON.stringify({ okuma: hata ? eski.okuma : new Date(simdi).toISOString(), kaynak: 'Vikipedi (CC BY-SA 4.0)', maclar }, null, 1)}\n`); console.log(`${okunan.length} maç okundu, ${maclar.length} maç yayında`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e); process.exit(1); });
