// Garaj — tavla kuralları (saf). Her oyuncunun hanesi kendi gözünden sayılır: 1–24 hane, 25 kırık taş, 0 toplanan.
// Zar, önceki hamlenin sunucu zamanından türetilir: iki telefon da aynı zarı bulur, kimse önceden bilemez ve seçemez.

/** Metinden 53 bitlik karma (cyrb53). */
export function karma(metin) {
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

export function zarAt(masaId, n, zaman) {
  for (let i = 0; ; i++) {
    const k = karma(`${masaId}|${n}|${zaman}|${i}`) % 36; const z = [1 + Math.floor(k / 6), 1 + (k % 6)];
    if (n > 0 || z[0] !== z[1]) return z; // açılış zarı çift gelmez
  }
}

const dizilis = () => { const p = Array(26).fill(0); p[24] = 2; p[13] = 5; p[8] = 3; p[6] = 5; return p; };
const zarListesi = ([a, b]) => (a === b ? [a, a, a, a] : [a, b]);

export function tavlaKur(masaId, zaman) {
  return { p: [dizilis(), dizilis()], sira: 0, n: 0, masaId, zar: zarAt(masaId, 0, zaman), bitti: null, son: null };
}

function tekAdim(ben, rakip, a, zar) { // → [ben, rakip] ya da null
  if (!ben[a] || (ben[25] && a !== 25)) return null;
  const b = a - zar;
  if (b <= 0) {
    for (let i = 7; i <= 25; i++) if (ben[i]) return null;
    if (b < 0) for (let i = a + 1; i <= 6; i++) if (ben[i]) return null;
  } else if (rakip[25 - b] > 1) return null;
  const x = [...ben]; let y = rakip; x[a]--; x[Math.max(0, b)]++;
  if (b > 0 && rakip[25 - b] === 1) { y = [...rakip]; y[25 - b] = 0; y[25]++; }
  return [x, y];
}

const eksilt = (z, d) => { const y = [...z]; y.splice(y.indexOf(d), 1); return y; };
function enCok(ben, rakip, zarlar, bellek) { // bu zarlarla en çok kaç adım oynanabilir
  if (!zarlar.length) return 0;
  const k = `${ben.join()}|${zarlar.join()}`; if (bellek.has(k)) return bellek.get(k);
  let iyi = 0;
  for (const d of new Set(zarlar)) {
    for (let a = 25; a >= 1 && iyi < zarlar.length; a--) { const s = tekAdim(ben, rakip, a, d); if (s) iyi = Math.max(iyi, 1 + enCok(s[0], s[1], eksilt(zarlar, d), bellek)); }
  }
  bellek.set(k, iyi); return iyi;
}

/** Yolu (["24:6", …]) oynayıp ara durumu verir; kural dışı adımda hata. Bütün oynanabilir zarlar kullanılmak zorundadır. */
export function tavlaAra(s, yol) {
  let [ben, rakip] = [s.p[s.sira], s.p[1 - s.sira]]; let kalan = zarListesi(s.zar); const bellek = new Map();
  const hedef = enCok(ben, rakip, kalan, bellek);
  // Tek zar oynanabiliyorsa ve ikisi de olabiliyorsa büyük zar oynanır
  const buyuk = Math.max(...kalan);
  const buyukZorunlu = hedef === 1 && kalan.length === 2 && Array.from({ length: 25 }, (_, i) => i + 1).some((a) => tekAdim(ben, rakip, a, buyuk));
  const secenek = (yapilan) => {
    const l = []; if (yapilan >= hedef) return l;
    for (const d of new Set(kalan)) {
      if (buyukZorunlu && d !== buyuk) continue;
      for (let a = 25; a >= 1; a--) { const x = tekAdim(ben, rakip, a, d); if (x && yapilan + 1 + enCok(x[0], x[1], eksilt(kalan, d), bellek) === hedef) l.push({ a, b: Math.max(0, a - d), zar: d, kod: `${a}:${d}` }); }
    }
    return l;
  };
  let adim = secenek(0);
  yol.forEach((k, i) => {
    const x = adim.find((y) => y.kod === k); if (!x) throw new Error('Kural dışı hamle');
    [ben, rakip] = tekAdim(ben, rakip, x.a, x.zar); kalan = eksilt(kalan, x.zar); adim = secenek(i + 1);
  });
  return { ben, rakip, kalan, hedef, adim, tamam: yol.length === hedef };
}

/** kod: "24:6,13:5" ya da oynanacak taş yoksa "-". zaman: bu hamlenin sunucu zamanı (sonraki zarı belirler). */
export function tavlaUygula(s, kod, zaman) {
  if (s.bitti) throw new Error('Oyun bitti');
  const yol = kod === '-' ? [] : kod.split(','); const ara = tavlaAra(s, yol);
  if (!ara.tamam) throw new Error('Oynanabilir zar kaldı');
  const p = s.sira === 0 ? [ara.ben, ara.rakip] : [ara.rakip, ara.ben]; const n = s.n + 1;
  const bitti = ara.ben[0] === 15 ? { kazanan: s.sira, neden: ara.rakip[0] === 0 ? 'mars' : 'topladi' } : null;
  return { p, sira: 1 - s.sira, n, masaId: s.masaId, zar: zarAt(s.masaId, n, zaman), bitti, son: { kim: s.sira, yol, zar: s.zar } };
}
