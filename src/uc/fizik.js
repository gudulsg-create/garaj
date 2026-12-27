// Garaj — katı cisim fiziği: dönen kutu ve daireler, sürtünme, sekme, uyku. Koliye Düşür ve Yastık Sapanı kullanır.
// Y aşağı, açılar radyan. Temas normali a'dan b'ye bakar.
const sinirla = (x, r) => Math.max(-r, Math.min(r, x));
const PAY = 0.04;

export function dunyaKur({ g = 900, duvar } = {}) {
  const d = { g, cisim: [], temas: [], sonId: 0, sicak: new Map() };
  if (duvar) {
    const { sol, sag, alt, ust } = duvar;
    const ekle = (x, y, en, boy) => cisimEkle(d, { sekil: 'kutu', x, y, en, boy, yogunluk: 0 });
    if (sol != null) ekle(sol - 50, 0, 100, 20000);
    if (sag != null) ekle(sag + 50, 0, 100, 20000);
    if (alt != null) ekle(0, alt + 50, 20000, 100);
    if (ust != null) ekle(0, ust - 50, 20000, 100);
  }
  return d;
}

export function cisimEkle(d, o) {
  const { r, en, boy, yogunluk = 1 } = o; const yuvarlak = o.sekil === 'daire';
  const m = yogunluk ? yogunluk * (yuvarlak ? Math.PI * r * r : en * boy) : Infinity;
  const atalet = m * (yuvarlak ? r * r / 2 : (en * en + boy * boy) / 12);
  const c = { destek: false, ex: 0, ey: 0, u: 1, v: 0, aci: 0, vx: 0, vy: 0, va: 0, surtunme: 0.55, sekme: 0, sonum: 0, ...o,
    id: ++d.sonId, m, im: 1 / m, ia: 1 / atalet, uyku: false, sakin: 0 };
  d.cisim.push(c); return c;
}

function uyandir(c) { c.uyku = false; c.sakin = 0; }
export function cisimSil(d, c) {
  const i = d.cisim.indexOf(c); if (i < 0) return;
  d.cisim.splice(i, 1);
  for (const [k, p] of d.sicak) if (p.a === c || p.b === c) {
    uyandir(p.a === c ? p.b : p.a); d.sicak.delete(k);
  }
}
export function darbe(c, ix, iy, px = c.x, py = c.y) {
  if (!c.im) return;
  uyandir(c); c.vx += ix * c.im; c.vy += iy * c.im;
  c.va += ((px - c.x) * iy - (py - c.y) * ix) * c.ia;
}

function sinir(c) {
  if (c.sekil === 'daire') { c.ex = c.ey = c.r; return; }
  c.u = Math.cos(c.aci); c.v = Math.sin(c.aci);
  c.ex = (Math.abs(c.u) * c.en + Math.abs(c.v) * c.boy) / 2;
  c.ey = (Math.abs(c.v) * c.en + Math.abs(c.u) * c.boy) / 2;
}

function daire(a, b, ekle) {
  const dx = b.x - a.x; const dy = b.y - a.y;
  if (b.sekil === 'daire') {
    const r = a.r + b.r; const kare = dx * dx + dy * dy;
    if (kare > (r + PAY) ** 2) return;
    const l = Math.sqrt(kare); const nx = l ? dx / l : 1; const ny = l ? dy / l : 0;
    const uzak = a.r - (r - l) / 2;
    ekle(a, b, a.x + nx * uzak, a.y + ny * uzak, nx, ny, r - l, 0); return;
  }
  const x = -dx * b.u - dy * b.v; const y = dx * b.v - dy * b.u;
  const w = b.en / 2; const h = b.boy / 2;
  let i = sinirla(x, w) - x; let j = sinirla(y, h) - y;
  let l = Math.sqrt(i * i + j * j); if (l > a.r + PAY) return;
  if (l) { i /= l; j /= l; }
  else if (w - Math.abs(x) < h - Math.abs(y)) { i = x > 0 ? -1 : 1; l = Math.abs(x) - w; }
  else { j = y > 0 ? -1 : 1; l = Math.abs(y) - h; }
  const nx = i * b.u - j * b.v; const ny = i * b.v + j * b.u;
  ekle(a, b, a.x + nx * a.r, a.y + ny * a.r, nx, ny, a.r - l, 0);
}

// Dört ayırıcı eksenden en sığ olanı seç, karşı kenarı yüz genişliğine kırp.
function kutular(a, b, ekle) {
  const dx = b.x - a.x; const dy = b.y - a.y;
  let enAz = Infinity; let nx; let ny; let yuz;
  for (let i = 0; i < 4; i++) {
    const c = i < 2 ? a : b; const diger = i < 2 ? b : a;
    const x = i % 2 ? -c.v : c.u; const y = i % 2 ? c.u : c.v;
    const mesafe = x * dx + y * dy;
    const pay = ((i % 2 ? c.boy : c.en) + Math.abs(x * diger.u + y * diger.v) * diger.en
      + Math.abs(y * diger.u - x * diger.v) * diger.boy) / 2 - Math.abs(mesafe);
    if (pay < -PAY) return;
    if (pay < enAz - 0.001) {
      enAz = pay; yuz = i; const yon = (mesafe < 0 ? -1 : 1) * (i < 2 ? 1 : -1);
      nx = x * yon; ny = y * yon;
    }
  }
  if (yuz >= 2) [a, b] = [b, a];
  const h = (yuz % 2 ? a.boy : a.en) / 2; const w = (yuz % 2 ? a.en : a.boy) / 2;
  const u = nx * b.u + ny * b.v; const v = ny * b.u - nx * b.v;
  const yan = Math.abs(u) > Math.abs(v);
  const e = (yan ? b.en : b.boy) / 2 * Math.sign(yan ? u : v);
  const r = (yan ? b.boy : b.en) / 2;
  const x = b.x - e * (yan ? b.u : -b.v); const y = b.y - e * (yan ? b.v : b.u);
  const tx = yan ? -b.v : b.u; const ty = yan ? b.u : b.v;
  const orta = -(x - a.x) * ny + (y - a.y) * nx; const kes = ty * nx - tx * ny;
  const p = (-w - orta) / kes; const q = (w - orta) / kes;
  const alt = Math.max(-r, Math.min(p, q)); const ust = Math.min(r, Math.max(p, q));
  if (alt > ust) return;
  for (let i = 0; i < 2; i++) {
    const t = i ? ust : alt; const px = x + t * tx; const py = y + t * ty;
    const derin = h - (px - a.x) * nx - (py - a.y) * ny;
    if (derin >= -PAY) ekle(a, b, px, py, nx, ny, derin, 2 * yuz + i);
    if (ust - alt < 0.01) break;
  }
}

function uygula(p, j, f) {
  const { a, b, nx, ny } = p; const x = nx * j - ny * f; const y = ny * j + nx * f;
  a.vx -= x * a.im; a.vy -= y * a.im; a.va -= (p.an * j + p.at * f) * a.ia;
  b.vx += x * b.im; b.vy += y * b.im; b.va += (p.bn * j + p.bt * f) * b.ia;
}
function normal(p) {
  const { a, b } = p;
  return (b.vx - a.vx) * p.nx + (b.vy - a.vy) * p.ny + b.va * p.bn - a.va * p.an;
}
function kayma(p) {
  const { a, b } = p;
  return (b.vy - a.vy) * p.nx - (b.vx - a.vx) * p.ny + b.va * p.bt - a.va * p.at;
}
function coz(p) {
  const j = Math.max(0, p.guc + (p.hedef - normal(p)) * p.mn);
  uygula(p, j - p.guc, 0); p.guc = j;
  const f = sinirla(p.f - kayma(p) * p.mt, j * p.mu);
  uygula(p, 0, f - p.f); p.f = f;
}

function adim(d, dt) {
  const l = d.cisim; const liste = []; const sicak = new Map();
  for (const c of l) {
    if (c.im && !c.uyku) {
      const carpan = 1 / (1 + c.sonum * dt);
      c.vx *= carpan; c.vy *= carpan; c.va *= carpan;
      c.x += c.vx * dt; c.y += (c.vy + (c.destek ? 0 : d.g * dt / 2)) * dt; c.destek = false; c.aci += c.va * dt; c.vy += d.g * dt;
    }
    sinir(c);
  }
  function ekle(a, b, x, y, nx, ny, derin, no) {
    const ax = x - a.x; const ay = y - a.y; const bx = x - b.x; const by = y - b.y;
    const an = ax * ny - ay * nx; const bn = bx * ny - by * nx;
    const at = ax * nx + ay * ny; const bt = bx * nx + by * ny;
    const m = a.im + b.im;
    const mn = 1 / (m + an * an * a.ia + bn * bn * b.ia);
    const mt = 1 / (m + at * at * a.ia + bt * bt * b.ia);
    const anahtar = (a.id * 1000000 + b.id) * 8 + no;
    const eski = d.sicak.get(anahtar);
    const oran = eski && eski.nx * nx + eski.ny * ny > 0.98 ? Math.min(1, dt / eski.dt) : 0;
    const p = { anahtar, a, b, x, y, nx, ny, an, bn, at, bt, mn, mt, dt, derin, mu: Math.sqrt(a.surtunme * b.surtunme),
      guc: oran ? eski.guc * oran : 0, f: oran ? eski.f * oran : 0, hedef: 0, kayma: 0 };
    const v = normal(p);
    if (v < -Math.max(1, Math.abs(d.g) * dt * 3)) {
      // İç içe geçen mesafede yerçekiminden kazanılan hızı sekmeye katma.
      const ivme = d.g * ny * ((a.im ? 1 : 0) - (b.im ? 1 : 0));
      p.hedef = Math.sqrt(Math.max(0, v * v - 2 * Math.max(0, derin * ivme))) * Math.max(a.sekme, b.sekme);
    }
    if (a.im && b.im && a.uyku !== b.uyku) uyandir(a.uyku ? a : b);
    liste.push(p); sicak.set(anahtar, p);
  }
  for (let i = 0; i < l.length; i++) {
    const a = l[i];
    for (let j = i + 1; j < l.length; j++) {
      const b = l[j];
      if ((!a.im && !b.im) || Math.abs(a.x - b.x) > a.ex + b.ex + PAY || Math.abs(a.y - b.y) > a.ey + b.ey + PAY) continue;
      if (a.sekil === 'daire') daire(a, b, ekle);
      else if (b.sekil === 'daire') daire(b, a, ekle);
      else kutular(a, b, ekle);
    }
  }
  d.sicak = sicak;
  const etkin = liste.filter(({ a, b }) => (a.im && !a.uyku) || (b.im && !b.uyku));
  for (const p of etkin) uygula(p, p.guc, p.f);
  const tur = etkin.some((p) => p.a.sekil === 'kutu') ? (etkin.length >= 16 ? 40 : 14) : 7;
  for (let i = 0; i < tur; i++) for (const p of etkin) coz(p);
  for (const p of etkin) {
    const { a, b, nx, ny } = p; p.kayma = kayma(p);
    if (p.guc > 0 && !p.hedef) {
      if (ny * d.g > 0) a.destek = true;
      if (ny * d.g < 0) b.destek = true;
    }
    if (a.sekil === 'daire' && b.sekil === 'daire') { // ağırların arasında kalan küçük, ezilmeden onları aralasın
      const u = Math.sqrt(a.im); const v = Math.sqrt(b.im); const j = Math.max(0, p.derin - 0.015) * 0.65 / (u + v);
      a.x -= nx * j * u; a.y -= ny * j * u; b.x += nx * j * v; b.y += ny * j * v;
    } else {
      const j = Math.max(0, p.derin - 0.015) * p.mn * 0.65;
      a.x -= nx * j * a.im; a.y -= ny * j * a.im; a.aci -= j * p.an * a.ia;
      b.x += nx * j * b.im; b.y += ny * j * b.im; b.aci += j * p.bn * b.ia;
    }
    d.temas.push(p);
  }
  for (const c of l) if (c.im && !c.uyku) {
    if (c.vx ** 2 + c.vy ** 2 < 0.36 && Math.abs(c.va) < 0.025) c.sakin += dt;
    else c.sakin = 0;
  }
  // Birbirine yaslanan cisimler birlikte uyur. Sabit zemin grupları bağlamaz.
  if (!l.some((c) => !c.uyku && c.sakin >= 0.45)) return;
  const grup = new Map();
  function kok(c) {
    while (grup.has(c)) c = grup.get(c);
    return c;
  }
  for (const { a, b } of etkin) if (a.im && b.im) {
    const x = kok(a); const y = kok(b);
    if (x !== y) grup.set(x.sakin < y.sakin ? y : x, x.sakin < y.sakin ? x : y);
  }
  for (const c of l) if (c.im && kok(c).sakin >= 0.45) {
    c.uyku = true; c.vx = c.vy = c.va = 0;
  }
}

export function fizikAdim(d, dt) {
  d.temas = []; let altAdim = 0;
  const n = Math.ceil(dt * 120);
  for (let i = 0; i < n; i++) {
    let hiz = 0; let boy = Infinity; let aktif = false;
    for (const c of d.cisim) if (c.im && !c.uyku) {
      aktif = true;
      const daire = c.sekil === 'daire';
      boy = Math.min(boy, daire ? c.r : Math.min(c.en, c.boy) / 2);
      hiz = Math.max(hiz, Math.sqrt(c.vx ** 2 + c.vy ** 2) + (daire ? 0 : Math.abs(c.va) * (c.en + c.boy) / 2));
    }
    if (!aktif) break;
    const adet = Math.max(1, Math.ceil(hiz * dt / (n * boy * 0.85)));
    altAdim += adet;
    for (let j = 0; j < adet; j++) adim(d, dt / (n * adet));
  }
  if (altAdim > 1 && d.temas.length > 1) {
    const toplam = new Map();
    for (const p of d.temas) {
      const eski = toplam.get(p.anahtar);
      toplam.set(p.anahtar, eski ? { ...p, guc: eski.guc + p.guc } : p);
    }
    d.temas = [...toplam.values()];
  }
}
