// Firebase Realtime Database kurallarını taklit eden küçük sınayıcı (yalnız testler için).
/* eslint-disable no-extend-native */
String.prototype.matches = function m(r) { return r.test(this); };
String.prototype.contains = function c(x) { return this.includes(x); };
String.prototype.beginsWith = function b(x) { return this.startsWith(x); };
const parca = (p) => p.split('/').filter(Boolean);
const al = (kok, yol) => yol.reduce((o, k) => (o !== null && typeof o === 'object' ? o[k] ?? null : null), kok);
class Anlik {
  constructor(kok, yol) { this.k = kok; this.y = yol; }
  val() { return al(this.k, this.y); }
  exists() { return this.val() !== null; }
  child(p) { return new Anlik(this.k, [...this.y, ...parca(String(p))]); }
  parent() { if (!this.y.length) throw new Error('parent yok'); return new Anlik(this.k, this.y.slice(0, -1)); }
  hasChildren(l) { const v = this.val(); return v !== null && typeof v === 'object' && (l ?? []).every((x) => this.child(x).exists()); }
  isString() { return typeof this.val() === 'string'; }
  isNumber() { return typeof this.val() === 'number'; }
  isBoolean() { return typeof this.val() === 'boolean'; }
}
const temizle = (v) => { if (v === null || typeof v !== 'object') return v; const o = {}; for (const [k, x] of Object.entries(v)) { const y = temizle(x); if (y !== null && y !== undefined) o[k] = y; } return Object.keys(o).length ? o : null; };
const koy = (kok, yol, v) => { if (!yol.length) return v; const [k, ...a] = yol; const o = kok !== null && typeof kok === 'object' ? { ...kok } : {}; const y = koy(o[k] ?? null, a, v); if (y === null) delete o[k]; else o[k] = y; return Object.keys(o).length ? o : null; };

export class Benzetim {
  constructor(kurallar, veri = {}) { this.kural = kurallar; this.veri = veri; }
  bul(yol) { // [{dugum, degisken}] kökten yola
    let d = this.kural.rules; const deg = {}; const l = [{ d, deg: {} }];
    for (const k of yol) { if (d) { const j = Object.keys(d).find((x) => x[0] === '$'); if (k in d) d = d[k]; else if (j) { deg[j] = k; d = d[j]; } else d = null; } l.push({ d, deg: { ...deg } }); }
    return l;
  }
  hesapla(ifade, deg, uid, yol, yeni, now) {
    if (typeof ifade === 'boolean') return ifade;
    const ad = Object.keys(deg);
    try { return new Function('auth', 'now', 'root', 'data', 'newData', ...ad, `return (${ifade});`)(uid ? { uid } : null, now, new Anlik(this.veri, []), new Anlik(this.veri, yol), new Anlik(yeni, yol), ...ad.map((a) => deg[a])) === true; } catch { return false; }
  }
  oku(uid, p) { const yol = parca(p); return this.bul(yol).some(({ d, deg }, i) => d && d['.read'] !== undefined && this.hesapla(d['.read'], deg, uid, yol.slice(0, i), this.veri, Date.now())); }
  yaz(uid, p, v, now = Date.now()) {
    const yol = parca(p); const deger = temizle(JSON.parse(JSON.stringify(v), (k, x) => (x && typeof x === 'object' && x['.sv'] === 'timestamp' ? now : x))); const yeni = koy(this.veri, yol, deger) ?? {}; const iz = this.bul(yol);
    if (!iz.some(({ d, deg }, i) => d && d['.write'] !== undefined && this.hesapla(d['.write'], deg, uid, yol.slice(0, i), yeni, now))) return false;
    const dogrula = (d, deg, y) => { const x = al(yeni, y); if (x === null || !d) return true; if (d['.validate'] !== undefined && !this.hesapla(d['.validate'], deg, uid, y, yeni, now)) return false; return y.length < yol.length || x === null || typeof x !== 'object' || Object.keys(x).every((k) => { const j = Object.keys(d).find((q) => q[0] === '$'); return k in d ? dogrula(d[k], deg, [...y, k]) : j ? dogrula(d[j], { ...deg, [j]: k }, [...y, k]) : true; }); };
    if (!iz.every(({ d, deg }, i) => dogrula(d, deg, yol.slice(0, i)))) return false;
    this.veri = yeni; return true;
  }
}
