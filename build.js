// Garaj — küçük modül paketleyici. src/platform/index.html'i tek index.html dosyasına gömer.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMPORT = /^\s*import\s*\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"];?\s*$/;
const EXPORT_AD = /^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/;

/** Giriş dosyasından başlayıp göreli importları izler; `M` kayıt nesnesini kuran JS döner. */
export function paketle(giris) {
  const kok = dirname(resolve(giris));
  const sira = [];
  const goruldu = new Set();
  const ziyaret = (dosya) => {
    const tam = resolve(dosya);
    if (goruldu.has(tam)) return;
    goruldu.add(tam);
    const satirlar = readFileSync(tam, 'utf8').split(/\r?\n/);
    const govde = [];
    const adlar = [];
    for (const l of satirlar) {
      const im = l.match(IMPORT);
      if (im) {
        const hedef = resolve(dirname(tam), im[2]);
        ziyaret(hedef);
        govde.push(`const {${im[1].replace(/\s+as\s+/g, ': ')}} = M[${JSON.stringify(anahtar(hedef))}];`);
        continue;
      }
      if (/^\s*import\s/.test(l)) throw new Error(`Desteklenmeyen import (${tam}): ${l}`);
      const ex = l.match(EXPORT_AD);
      if (ex) adlar.push(ex[1]);
      else if (/^export\s/.test(l)) throw new Error(`Desteklenmeyen export (${tam}): ${l}`);
      govde.push(l.replace(/^export\s+/, ''));
    }
    sira.push(`M[${JSON.stringify(anahtar(tam))}] = (() => {\n${govde.join('\n')}\nreturn { ${adlar.join(', ')} };\n})();`);
  };
  const anahtar = (tam) => relative(kok, tam).split('\\').join('/');
  ziyaret(giris);
  return `const M = {};\n${sira.join('\n')}`;
}

/** Garaj Ligi ayrı dosyadır: yalnız #lig açılınca iner. Stili içindedir. */
function ligDerle(burasi) {
  const js = paketle(join(burasi, 'src', 'oyunlar', 'lig', 'ana.js')); const css = readFileSync(join(burasi, 'src', 'oyunlar', 'lig', 'stil.css'), 'utf8');
  const cikti = `{\nconst stil = document.createElement('style'); stil.textContent = ${JSON.stringify(css)}; document.head.append(stil);\n${js}\n}\n`;
  writeFileSync(join(burasi, 'lig.js'), cikti); console.log(`lig.js yazıldı (${(cikti.length / 1024).toFixed(1)} KB)`);
}

function derle() {
  const burasi = dirname(fileURLToPath(import.meta.url));
  const p = (...x) => join(burasi, 'src', ...x);
  const css = [p('platform', 'stil.css'), p('oyunlar', 'kapis', 'stil.css'), p('oyunlar', 'atari', 'stil.css'), p('oyunlar', 'kafatopu', 'stil.css'), p('oyunlar', 'dovus', 'stil.css'), p('oyunlar', 'hain', 'stil.css'), p('oyunlar', 'soyleme', 'stil.css'), p('oyunlar', 'sucortagi', 'stil.css'), p('oyunlar', 'kimfarkli', 'stil.css'), p('oyunlar', 'yarisma', 'stil.css'), p('oyunlar', 'pasaparolla', 'stil.css'), p('oyunlar', 'ucus', 'stil.css'), p('oyunlar', 'gece', 'stil.css')]
    .map((f) => { try { return readFileSync(f, 'utf8'); } catch { return ''; } }).join('\n');
  const js = paketle(p('platform', 'ana.js'));
  let html = readFileSync(p('platform', 'index.html'), 'utf8');
  if (!html.includes('<!--STIL-->') || !html.includes('<!--BETIK-->')) throw new Error('index.html yer tutucuları eksik');
  if (/<\/script|<!--|<script/i.test(js)) throw new Error('Betikte <script / <!-- geçiyor');
  if (/<\/style/i.test(css)) throw new Error('Stilde </style geçiyor');
  html = html.replace('<!--STIL-->', () => `<style>\n${css}</style>`).replace('<!--BETIK-->', () => `<script>\n{\n${js}\n}\n</script>`);
  writeFileSync(join(burasi, 'index.html'), html);
  writeFileSync(join(burasi, 'surum.json'), `${JSON.stringify({ surum: html.match(/Garaj (\d+\.\d+\.\d+)/)[1] })}\n`); // açık sayfalar yeni sürümü buradan öğrenir
  ligDerle(burasi);
  console.log(`index.html yazıldı (${(html.length / 1024).toFixed(1)} KB)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) derle();
