// Garaj uygulama ikonlarını (PNG) üretir: node araclar/ikon.js
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const SARI = [0xff, 0xd2, 0x3f]; const SIYAH = [0x14, 0x12, 0x10]; const KIRMIZI = [0xe5, 0x35, 0x2b];

// 64 birimlik logo: ev gövdesi, kırmızı kapı, kapı çizgileri.
function renk(x, y) {
  const ev = y >= 30 && y <= 56 && x >= 6 && x <= 58;
  const cati = y < 30 && y >= 10 && Math.abs(x - 32) <= ((y - 10) / 20) * 26;
  if (!ev && !cati) return SARI;
  if (x >= 14 && x <= 50 && y >= 34 && y <= 56) {
    if ([40, 46, 52].some((c) => Math.abs(y - c) <= 1.25)) return SIYAH;
    return KIRMIZI;
  }
  return SIYAH;
}

const crcTablo = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTablo[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const parca = (tur, veri) => { const u = Buffer.alloc(4); u.writeUInt32BE(veri.length); const tv = Buffer.concat([Buffer.from(tur), veri]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(tv)); return Buffer.concat([u, tv, c]); };

function png(boyut, oran) {
  const ham = Buffer.alloc((boyut * 3 + 1) * boyut);
  const ss = 4; // kenar yumuşatma için alt örnekleme
  for (let py = 0; py < boyut; py++) {
    ham[py * (boyut * 3 + 1)] = 0;
    for (let px = 0; px < boyut; px++) {
      const t = [0, 0, 0];
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const u = ((px + (sx + 0.5) / ss) / boyut - 0.5) / oran * 64 + 32;
        const v = ((py + (sy + 0.5) / ss) / boyut - 0.5) / oran * 64 + 30;
        const r = renk(u, v); t[0] += r[0]; t[1] += r[1]; t[2] += r[2];
      }
      const o = py * (boyut * 3 + 1) + 1 + px * 3;
      for (let k = 0; k < 3; k++) ham[o + k] = Math.round(t[k] / (ss * ss));
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(boyut, 0); ihdr.writeUInt32BE(boyut, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), parca('IHDR', ihdr), parca('IDAT', deflateSync(ham)), parca('IEND', Buffer.alloc(0))]);
}

writeFileSync('ikon/ikon-192.png', png(192, 0.62));
writeFileSync('ikon/ikon-512.png', png(512, 0.62));
writeFileSync('ikon/apple-touch-icon.png', png(180, 0.7));
console.log('ikonlar yazıldı');
