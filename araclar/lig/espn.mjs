// ESPN API'si için ortak yardımcılar. İndirilenler bir önbellek klasöründe durur; klasörü silince her şey yeniden iner.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const KOK = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
export const ESPN = { gs: 432, fb: 436, bjk: 1895, ts: 997, ibfk: 7914, amed: 132335, kasimpasa: 6870, kocaeli: 995, rize: 7656, goztepe: 789, gencler: 996, konya: 7648, corum: 132334, erzurum: 19267, alanya: 9078, samsun: 11429, gaziantep: 20070, eyup: 20729 };
export const indir = (u) => execFileSync('curl', ['-sSf', '--compressed', '--retry', '3', '-m', '25', u], { maxBuffer: 3e7 });
export function oku(klasor, ad, yol) {
  mkdirSync(klasor, { recursive: true }); const f = join(klasor, `${ad}.json`); if (!existsSync(f)) { const b = indir(`${KOK}/${yol}`); JSON.parse(b); writeFileSync(f, b); }
  return JSON.parse(readFileSync(f, 'utf8'));
}
export const sade = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd');
export const parca = (s) => sade(s).split(/[^a-z]+/).filter((x) => x.length > 1);
export const ortak = (a, b) => { const p = parca(b); return parca(a).filter((x) => p.includes(x)).length; };
export const stat = (p, ad) => p.statistics?.splits?.categories?.flatMap((c) => c.stats).find((x) => x.name === ad)?.value ?? 0;
