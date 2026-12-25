// Güncel kulüp armalarını ESPN API'sinden indirir, 256 piksele küçültüp src/arma-veri.js dosyasına gömer (tek dosyalık sürüm dışarıdan resim yükleyemez).
// Kullanım: node araclar/lig/arma.mjs (curl ve ffmpeg ister). Yeniden çalıştırınca armalar tazelenir; biri bile eksikse dosyaya dokunmaz.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESPN } from './espn.mjs';
const al = (u) => execFileSync('curl', ['-sSf', '--retry', '2', '-m', '20', u], { maxBuffer: 8e6 });
const takim = new Map(JSON.parse(al('https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams')).sports[0].leagues[0].teams.map(({ team }) => [Number(team.id), team]));
const l = {}; for (const [k, id] of Object.entries(ESPN)) {
  const u = takim.get(id)?.logos?.[0]?.href; if (!u?.startsWith('https://a.espncdn.com/')) throw new Error(`${k}: arma adresi yok`); const b = al(u); if (b.readUInt32BE(0) !== 0x89504e47) throw new Error(`${k}: PNG değil`);
  const w = execFileSync('ffmpeg', ['-v', 'error', '-f', 'png_pipe', '-i', 'pipe:0', '-vf', 'scale=256:256:force_original_aspect_ratio=decrease:flags=lanczos', '-c:v', 'libwebp', '-quality', '90', '-f', 'webp', 'pipe:1'], { input: b, maxBuffer: 4e6 }); l[k] = `data:image/webp;base64,${w.toString('base64')}`; console.log(k, takim.get(id).displayName, b.length, w.length);
}
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../src/oyunlar/lig/arma-veri.js'), `// Garaj Ligi — kulüp armaları, ESPN. araclar/arma.mjs üretir (${new Date().toISOString().slice(0, 10)}); elle düzenleme.\nexport const ARMA_LIG = ${JSON.stringify(l)};\n`);
