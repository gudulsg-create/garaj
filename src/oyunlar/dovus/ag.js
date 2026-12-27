// Garaj Dövüşü online — geri sarmalı eşleme. Saf mantık: iki telefon aynı kuralları yürütür, yalnız tuşlar yollanır.
// Rakibin tuşu gelmeden kare tahminle oynanır; tahmin tutmazsa kesinleşen son kareden yeniden hesaplanır.
import { macKur, adim } from './dovus.js';

/** Kural değişince artır: iki telefonda farklı sürüm varsa maç başlamaz. */
export const SURUM = 2;
export const GECIKME = 3;
export const EN_COK = 30; // rakibin tuşu en çok bu kadar kare tahminle beklenir, sonra oyun durur
const OZET_ARA = 120;
/** Maç bitişini odaya yazılacak değere çevirir: kazanan üyenin kimliği ya da 'berabere'. */
export const galipKimi = (kim, kazanan) => kim[kazanan] ?? 'berabere';
export const kopya = (s) => ({ ...s, olay: [], mermi: s.mermi.map((q) => ({ ...q })), o: s.o.map((f) => ({ ...f })) });
/** Durumun kısa özeti: iki telefonun ayrışıp ayrışmadığını gösterir. */
export function ozetle(s) { let h = 7; const kat = (v) => { h = (Math.imul(h, 31) + (v | 0)) | 0; }; [s.k, s.sure, s.ft, s.dur, s.raund, s.mermi.length].forEach(kat); for (const f of s.o) [f.x, f.y, f.vx, f.vy, f.can, f.guc, f.t, f.galip].forEach(kat); return h; }
const tus = (v) => (Number.isInteger(v) ? v & 127 : 0);

/** ben: 0 sol, 1 sağ. */
export function agKur(tipler, ben) {
  let s = macKur(tipler); let onay = { k: 0, s: macKur(tipler) }; let kare = 0; let benim = new Array(GECIKME).fill(0); let onun = new Array(GECIKME).fill(0); let alindi = GECIKME;
  let kullanilan = []; let ayri = false; let avantaj = 0; let ozet = null; const ozetler = {}; const sonOlay = {}; let yeniOlay = []; let kesin = []; let kayit = []; let kayitBas = 0;
  const tahmin = (k) => onun[k] ?? onun[onun.length - 1] ?? 0; const oyna = (d, k, o) => adim(d, ben ? o : benim[k] ?? 0, ben ? benim[k] ?? 0 : o);
  const duyur = (d, k) => { for (const o of d.olay) { const a = `${o.ad}|${o.i}|${o.h}`; if (Math.abs(k - (sonOlay[a] ?? -99)) > 3) yeniOlay.push(o); sonOlay[a] = k; } };
  const ilerlet1 = (k) => { const o = tahmin(k); kullanilan[k] = o; oyna(s, k, o); duyur(s, k); };
  function duzelt() {
    let kirli = false; const son = Math.min(onun.length, kare);
    while (onay.k < son) { const k = onay.k; if (kullanilan[k] !== onun[k]) kirli = true; oyna(onay.s, k, onun[k]); kesin.push(...onay.s.olay); kayit.push(ben ? [onun[k], benim[k] ?? 0] : [benim[k] ?? 0, onun[k]]); onay.k++; if (onay.k % OZET_ARA === 0) { ozet = [onay.k, ozetle(onay.s)]; ozetler[onay.k] = ozet[1]; delete ozetler[onay.k - OZET_ARA * 6]; } }
    if (kirli) { s = kopya(onay.s); for (let k = onay.k; k < kare; k++) ilerlet1(k); }
  }
  return {
    get s() { return s; }, get kare() { return kare; }, get onayli() { return onay; }, get ayristi() { return ayri; }, get onde() { return avantaj; },
    /** Bir kare oynar. Rakip çok geride kaldıysa false döner, oyun bekler. */
    ilerlet(t) { duzelt(); if (kare - onun.length >= EN_COK) return false; if (benim.length <= kare + GECIKME) benim[kare + GECIKME] = tus(t); ilerlet1(kare); kare++; duzelt(); return true; },
    /** Karşıya gidecek paket: onun henüz almadığı tuşlarım. */
    paket() { return { k: kare, f: Math.round(kare - onun.length), a: onun.length, b: alindi, g: benim.slice(alindi, alindi + 150), ...(ozet ? { h: ozet } : {}) }; },
    al(p) {
      if (!p || !Array.isArray(p.g) || !Number.isInteger(p.b) || !Number.isInteger(p.a)) return; p.g.forEach((v, i) => { if (p.b + i === onun.length) onun.push(tus(v)); }); if (p.a > alindi && p.a <= benim.length) alindi = p.a;
      if (Number.isFinite(p.f)) avantaj += ((kare - onun.length - p.f) / 2 - avantaj) * 0.1; if (Array.isArray(p.h) && ozetler[p.h[0]] !== undefined && ozetler[p.h[0]] !== p.h[1]) ayri = true;
    },
    /** Önde giden telefon ara sıra bir kare bekler, iki saat eşitlenir. */
    beklesinMi() { if (avantaj > 1.2) { avantaj -= 1; return true; } return false; },
    olaylar() { const e = yeniOlay; yeniOlay = []; return e; }, kesinler() { const e = kesin; kesin = []; return e; },
    /** Seyirciler için kesinleşen kareler: { b: ilk kare, g: 'sol,sağ,adet;…' } */
    kayitAl(enAz = 60) { if (kayit.length < enAz || !kayit.length) return null; const r = { b: kayitBas, g: sikistir(kayit) }; kayitBas += kayit.length; kayit = []; return r; },
    /** Sayfasını yenileyen rakibe verilecek tam durum. */
    durum() { duzelt(); return { k: onay.k, s: { ...onay.s, olay: [] }, g: benim.slice(onay.k), o: onun.slice(onay.k) }; },
    yukle(d) {
      if (!d || !Number.isInteger(d.k) || d.s?.o?.length !== 2 || !Array.isArray(d.s.mermi) || !Array.isArray(d.g) || !Array.isArray(d.o)) return false; onay = { k: d.k, s: kopya(d.s) }; s = kopya(d.s); kare = d.k; const bos = () => new Array(d.k).fill(0); onun = [...bos(), ...d.g.map(tus)]; benim = [...bos(), ...d.o.map(tus)]; alindi = benim.length; while (benim.length < kare + GECIKME) benim.push(0); kullanilan = []; ayri = false; avantaj = 0; ozet = null; for (const k of Object.keys(ozetler)) delete ozetler[k]; kayit = []; kayitBas = d.k; yeniOlay = []; kesin = []; return true;
    },
  };
}
export function sikistir(l) { const c = []; for (const [a, b] of l) { const s = c[c.length - 1]; if (s && s[0] === a && s[1] === b) s[2]++; else c.push([a, b, 1]); } return c.map((x) => x.join(',')).join(';'); }
export function ac(g) { const l = []; for (const p of String(g ?? '').split(';')) { const [a, b, n] = p.split(',').map(Number); if (![a, b, n].every(Number.isInteger) || n < 1 || n > 1000) continue; for (let i = 0; i < n; i++) l.push([tus(a), tus(b)]); } return l; }

/** Seyirci: kayıtları sırayla oynatır, geride kaldıysa hızlanır. */
export function izleyiciKur(tipler) {
  const s = macKur(tipler); const sira = []; let gelen = 0;
  return {
    s, get kalan() { return sira.length; },
    ekle(r) { if (!r || r.b !== gelen) return; const l = ac(r.g); sira.push(...l); gelen += l.length; }, get gelen() { return gelen; },
    /** Bir ekran karesi; oynanan karelerin olaylarını döner. */
    ilerle() { const olay = []; const n = sira.length > 900 ? 60 : sira.length > 240 ? 3 : 1; for (let i = 0; i < n && sira.length; i++) { const [a, b] = sira.shift(); adim(s, a, b); if (n < 60 || !sira.length) olay.push(...s.olay); } return olay; },
  };
}
