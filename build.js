// Kapış! — src/ dosyalarını tek dist/index.html dosyasına gömer.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const oku = (f) => readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8');
const modul = (f) => oku(f)
  .split('\n')
  .filter((l) => !/^\s*import\s/.test(l))
  .map((l) => l.replace(/^export\s+/, ''))
  .join('\n');

// Her kütüphane modülü kendi kapsamında çalışır; yalnız dışa aktardıkları görünür.
const sarili = (f) => {
  const adlar = [...oku(f).matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  return `// ---- ${f} ----\nconst { ${adlar.join(', ')} } = (() => {\n${modul(f)}\nreturn { ${adlar.join(', ')} };\n})();`;
};
const js = [...['paketler.js', 'oyun.js', 'hakem.js'].map(sarili), `// ---- ui.js ----\n${modul('ui.js')}`].join('\n');
if (/^\s*(import|export)\s/m.test(js)) throw new Error('import/export satırı kaldı');

let html = oku('index.html')
  .replace('<link rel="stylesheet" href="stil.css">', () => `<style>\n${oku('stil.css')}</style>`)
  .replace('<script type="module" src="ui.js"></script>', () => `<script type="module">\n{\n${js}\n}\n</script>`);
if (html.includes('src="ui.js"') || html.includes('href="stil.css"')) throw new Error('gömme başarısız');

mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('./dist/index.html', import.meta.url), html);
console.log(`dist/index.html yazıldı (${(html.length / 1024).toFixed(1)} KB)`);
