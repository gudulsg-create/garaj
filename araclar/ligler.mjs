// Garaj İddaa — Premier Lig, La Liga, Serie A, Bundesliga ve Ligue 1 maçlarını football-data.org'dan okur, data/ligler.json yazar.
// Anahtar yalnızca GitHub'ın gizli ayarında durur (FOOTBALL_DATA_KEY), depoya yazılmaz. Anahtar yoksa hiçbir şey yapmaz.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { listeKur, okumaZamani } from './avrupa.mjs';

export const KODLAR = { pl: 'PL', ll: 'PD', sa: 'SA', bl: 'BL1', l1: 'FL1' };
const TR = { Bayern: 'Bayern Münih', Barça: 'Barcelona', Atleti: 'Atlético Madrid', 'Paris SG': 'PSG', Marseille: 'Marsilya', 'Man City': 'Man. City', 'Man United': 'Man. United', Frankfurt: 'Frankfurt', "M'gladbach": 'Mönchengladbach' };
const takim = (t) => { const k = t.shortName || t.name; return { id: String(t.id), ad: t.name, kisa: TR[k] ?? k }; };

/** football-data.org yanıtı → maçlar. Saati kesinleşmemiş maçın tarihi boş kalır; skor yalnız maç bitince gelir. */
export function liginMaclari(yanit, lig) {
  return (yanit.matches ?? []).filter((m) => m.homeTeam?.id && m.awayTeam?.id).map((m) => {
    const { home, away } = m.score?.fullTime ?? {}; const skor = m.status === 'FINISHED' && Number.isInteger(home) && Number.isInteger(away) ? { ev: home, dep: away } : null;
    return { lig, macId: `${lig}-${m.id}`, faz: 'lig', ev: takim(m.homeTeam), dep: takim(m.awayTeam), tarih: m.status === 'SCHEDULED' ? null : m.utcDate, skor, kesin: true, ...(['POSTPONED', 'CANCELLED', 'AWARDED'].includes(m.status) ? { iade: true } : {}) };
  });
}

async function calistir() {
  const anahtar = process.env.FOOTBALL_DATA_KEY; if (!anahtar) { console.log('FOOTBALL_DATA_KEY yok, lig maçları atlandı'); return; }
  const yol = new URL('../data/ligler.json', import.meta.url); const eski = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : { okuma: null, maclar: [] }; const simdi = Date.now();
  if (!okumaZamani(eski.maclar, eski.okuma, simdi)) { console.log('Lig maçları güncel'); return; }
  const okunan = []; let hata = 0;
  for (const [lig, kod] of Object.entries(KODLAR)) {
    try { const r = await fetch(`https://api.football-data.org/v4/competitions/${kod}/matches`, { headers: { 'X-Auth-Token': anahtar } }); if (!r.ok) throw new Error(`${kod}: HTTP ${r.status}`); okunan.push(...liginMaclari(await r.json(), lig)); } catch (e) { hata++; console.warn(e.message); }
    await new Promise((r) => setTimeout(r, 7000)); // dakikada en çok 10 istek
  }
  if (!okunan.length) { process.exitCode = 1; console.warn('Lig maçı okunamadı, eski liste duruyor'); return; }
  const maclar = listeKur(okunan, eski.maclar, simdi, Object.keys(KODLAR));
  writeFileSync(yol, `${JSON.stringify({ okuma: hata ? eski.okuma : new Date(simdi).toISOString(), kaynak: 'Football data provided by the Football-Data.org API', maclar }, null, 1)}\n`); console.log(`${okunan.length} maç okundu, ${maclar.length} maç yayında`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e.message); process.exit(1); });
