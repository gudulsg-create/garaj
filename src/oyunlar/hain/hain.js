// Sitede Hain Var — kurallar (saf mantık). Durumu yalnız odayı kuranın telefonu değiştirir; ötekiler niyet yollar.
// Roller: komşu (görev yapar), muhtar (oyu iki sayılır), kapıcı (bodrumları kullanır), hain (kolonyayla bayıltır, arıza çıkarır).
import { GOREVLER, GECITLER, ARIZA, TOPLAN, gorevBul } from './harita.js';

export const HIZ = 6.6;
export const MENZIL = 2.6;
export const YAKIN = 2.4;
export const EN_AZ = 4;
export const EN_COK = 15;
export const RENK_AD = ['Kırmızı', 'Mavi', 'Sarı', 'Yeşil', 'Mor', 'Turuncu', 'Turkuaz', 'Pembe', 'Zeytin', 'Lacivert', 'Kiremit', 'Gök', 'Vişne', 'Çam', 'Lila'];
export const ROL = {
  komsu: { ad: 'Komşu', ne: 'Görevlerini bitir, haini bul ve oylamada siteden gönder.' },
  muhtar: { ad: 'Muhtar', ne: 'Komşusun. Toplantıda oyun iki sayılır; bunu kimse bilmez.' },
  kapici: { ad: 'Kapıcı', ne: 'Komşusun. Bodrumun anahtarı sende: bloklar arasında yeraltından geçersin.' },
  hain: { ad: 'Hain', ne: 'Yalnız yakaladığını kolonyayla bayılt, arıza çıkar, kimseye belli etme.' },
};
export const MODLAR = { hain: { ad: 'Hain avı', ne: 'Görev, toplantı ve oylama. Hain kendini gizler.' }, saklambac: { ad: 'Saklambaç', ne: 'Ebe bellidir. Süre bitene kadar saklan, yakalanma.' } };
export const SECENEK = { ses: ['yakin', 'toplanti', 'yok'], hain: [1, 2, 3], gorev: [3, 5, 7], bekleme: [15, 25, 40], sure: [45, 90, 150] };
export const VARSAYILAN = { mod: 'hain', hain: 1, gorev: 5, bekleme: 25, sure: 90, roller: true, bot: 0, ses: 'yakin' };
const ILK_BEKLE = 12000; const SONUC = 7000; const ROL_SURE = 6500; const ARIZA_BEKLE = 30000; const SU_SURE = 55000; const SAKLAMBAC = 210000; const EBE_BEKLE = 12000;

const sec = (l, v, y) => (l.includes(Number(v)) ? Number(v) : y);
export const ayarDuzelt = (a = {}) => ({ mod: MODLAR[a?.mod] ? a.mod : 'hain', hain: sec(SECENEK.hain, a?.hain, 1), gorev: sec(SECENEK.gorev, a?.gorev, 5), bekleme: sec(SECENEK.bekleme, a?.bekleme, 25), sure: sec(SECENEK.sure, a?.sure, 90), roller: a?.roller !== false, ses: SECENEK.ses.includes(a?.ses) ? a.ses : 'yakin', bot: Math.max(0, Math.min(9, Math.floor(Number(a?.bot) || 0))) });
/** Bu kadar kişiyle en çok kaç hain olabilir: komşular baştan çoğunlukta olmalı. */
export const enCokHain = (n) => Math.max(1, Math.min(3, Math.floor((n - 1) / 3)));
const karistir = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** oyuncular: [{id, ad, bot}]. Dönen durum gizli bilgileri de taşır; ekrana acik() ve kisisel() gider. */
export function kur(oyuncular, ayar, z, r = Math.random) {
  const a = ayarDuzelt(ayar); const n = oyuncular.length; if (n < EN_AZ) throw new Error(`En az ${EN_AZ} kişi gerekli. Eksikleri botla tamamlayabilirsin.`); if (n > EN_COK) throw new Error(`En çok ${EN_COK} kişi oynar.`);
  const s = karistir(oyuncular.map((o) => o.id), r); const say = a.mod === 'saklambac' ? 1 : Math.min(a.hain, enCokHain(n)); const rol = {}; s.forEach((id, i) => { rol[id] = i < say ? 'hain' : 'komsu'; });
  if (a.mod === 'hain' && a.roller) { if (n >= 5) rol[s[say]] = 'muhtar'; if (n >= 6) rol[s[say + 1]] = 'kapici'; }
  const gorev = {}; for (const id of s) { const l = karistir(GOREVLER, r); const yer = new Set(); const c = []; for (const g of l) if (c.length < a.gorev && !c.includes(g.id) && !yer.has(g.yer)) { c.push(g.id); yer.add(g.yer); } gorev[id] = c; }
  return { no: z, ayar: a, faz: 'rol', z, kisi: Object.fromEntries(oyuncular.map((o, i) => [o.id, { ad: o.ad, i, c: 1, ...(o.bot ? { b: 1 } : {}) }])), rol, gorev, biten: {}, bekle: {}, ceset: [], ariza: null, arizaZ: 0, zil: {}, top: null, oy: {}, sonuc: null, kazanan: null, son: null, is: {} };
}
const canli = (d, id) => !!d.kisi[id]?.c; const hainMi = (d, id) => d.rol[id] === 'hain';
export const canlilar = (d) => Object.keys(d.kisi).filter((id) => canli(d, id));
/** Görev ilerlemesi: [biten, toplam]; hainlerin ve gidenlerin görevi sayılmaz. */
export function ilerleme(d) { let b = 0; let t = 0; for (const [id, l] of Object.entries(d.gorev)) if (!hainMi(d, id) && !d.kisi[id].g) { t += l.length; b += Object.keys(d.biten[id] ?? {}).length; } return [b, t]; }
/** Herkesin görebileceği durum. */
export function acik(d) {
  const saklambac = d.ayar.mod === 'saklambac'; const goster = d.faz === 'bitti'; const [b, t] = ilerleme(d);
  return { no: d.no, ayar: d.ayar, faz: d.faz, z: d.z, kisi: d.kisi, ceset: d.ceset, ariza: d.ariza, arizaZ: d.arizaZ, zil: d.zil, top: d.top, oyVeren: d.faz === 'toplanti' ? Object.fromEntries(Object.keys(d.oy).map((k) => [k, 1])) : null, sonuc: d.sonuc, il: [b, t], kazanan: d.kazanan, son: d.son, bitis: d.bitis ?? null, ...(saklambac ? { ebe: Object.keys(d.rol).find((x) => hainMi(d, x)) } : {}), ...(goster ? { rol: d.rol } : {}) };
}
/** Yalnız o kişinin göreceği bilgi. */
export const kisisel = (d, id) => ({ no: d.no, rol: d.rol[id], ortak: hainMi(d, id) ? Object.keys(d.rol).filter((x) => x !== id && hainMi(d, x)) : [], gorev: d.gorev[id], biten: Object.keys(d.biten[id] ?? {}), bekle: d.bekle[id] ?? 0 });

function bitir(d, kim, son, z) { d.faz = 'bitti'; d.kazanan = kim; d.son = son; d.z = z; d.ariza = null; }
function kazananBak(d, z) {
  if (d.faz === 'bitti') return; const l = canlilar(d); const h = l.filter((id) => hainMi(d, id)).length; const k = l.length - h;
  if (!h) { bitir(d, 'komsu', d.ayar.mod === 'saklambac' ? 'Ebe oyundan çıktı.' : 'Hainlerin hepsi siteden gönderildi.', z); return; }
  if (d.ayar.mod === 'saklambac') { if (!k) bitir(d, 'hain', 'Ebe herkesi yakaladı.', z); return; }
  if (h >= k) { bitir(d, 'hain', 'Hainler çoğunluğu ele geçirdi.', z); return; } const [b, t] = ilerleme(d); if (t && b >= t) bitir(d, 'komsu', 'Bütün görevler bitti.', z);
}
function oyunaDon(d, z) { d.faz = 'oyun'; d.z = z; d.top = null; d.sonuc = null; d.oy = {}; d.ceset = []; d.arizaZ = z + ARIZA_BEKLE / 2; for (const id of Object.keys(d.kisi)) if (hainMi(d, id)) d.bekle[id] = z + Math.max(ILK_BEKLE, d.ayar.bekleme * 600); }
function topla(d, kim, neden, ceset, z) { d.faz = 'toplanti'; d.z = z; d.ariza = null; d.oy = {}; d.top = { kim, neden, ceset: ceset ?? null, no: (d.tn = (d.tn ?? 0) + 1), bitis: z + d.ayar.sure * 1000 }; }
function oylamaBitir(d, z) {
  const say = {}; for (const [id, h] of Object.entries(d.oy)) say[h] = (say[h] ?? 0) + (d.rol[id] === 'muhtar' ? 2 : 1); const en = Math.max(0, ...Object.values(say)); const l = Object.keys(say).filter((h) => say[h] === en); const giden = l.length === 1 && l[0] !== 'pas' ? l[0] : null;
  if (giden) d.kisi[giden].c = 0; d.sonuc = { oy: d.oy, say, giden, hain: giden ? hainMi(d, giden) : null, kalan: canlilar(d).filter((id) => hainMi(d, id)).length, berabere: l.length > 1 }; d.faz = 'sonuc'; d.z = z;
}
const uzak = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.z - b.z) : Infinity);

/**
 * Bir oyuncunun niyetini uygular; geçersizse false döner ve hiçbir şey değişmez.
 * n: {t: tür, v: değer}. yer(id) → {x, z}: kurucunun bildiği son yer. Ağ gecikmesi için menzillere pay bırakılır.
 */
export function uygula(d, kim, n, yer, z) {
  const k = d.kisi[kim]; if (!k || k.g || !n) return false; const ben = yer(kim); const hain = hainMi(d, kim); const PAY = 2.2; const v = n.v;
  if (n.t === 'oy') { if (d.faz !== 'toplanti' || !k.c || d.oy[kim] || !(v === 'pas' || canli(d, v))) return false; d.oy[kim] = v; return true; }
  if (d.faz !== 'oyun') return false; const saklambac = d.ayar.mod === 'saklambac';
  if (n.t === 'gorev') { if (hain || !d.gorev[kim].includes(v) || d.biten[kim]?.[v] || uzak(ben, gorevBul(v)) > YAKIN + PAY * 2) return false; (d.biten[kim] ??= {})[v] = 1; if (saklambac && k.c) d.bitis -= 3000; else kazananBak(d, z); return true; }
  if (!k.c) return false;
  if (n.t === 'bayilt') {
    if (!hain || !canli(d, v) || hainMi(d, v) || z < (d.bekle[kim] ?? 0) || uzak(ben, yer(v)) > MENZIL + PAY) return false; const p = yer(v); d.kisi[v].c = 0; d.bekle[kim] = z + (saklambac ? 3000 : d.ayar.bekleme * 1000); if (!saklambac) d.ceset.push({ id: v, x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 }); kazananBak(d, z); return true;
  }
  if (saklambac) return false;
  if (n.t === 'bildir') { const c = d.ceset.find((x) => x.id === v); if (!c || uzak(ben, c) > 5 + PAY) return false; topla(d, kim, 'ceset', v, z); return true; }
  if (n.t === 'zil') { if (d.zil[kim] || d.ariza?.tur === 'su' || uzak(ben, TOPLAN) > TOPLAN.r + PAY) return false; d.zil[kim] = 1; topla(d, kim, 'zil', null, z); return true; }
  if (n.t === 'ariza') { if (!hain || !ARIZA[v] || d.ariza || z < d.arizaZ) return false; d.ariza = { tur: v, z, tamam: {}, ...(v === 'su' ? { bitis: z + SU_SURE } : {}) }; return true; }
  if (n.t === 'onar') { const l = ARIZA[d.ariza?.tur]; const p = l?.find((x) => x.id === v); if (!p || d.ariza.tamam[v] || uzak(ben, p) > YAKIN + PAY * 2) return false; d.ariza.tamam[v] = 1; if (l.every((x) => d.ariza.tamam[x.id])) { d.ariza = null; d.arizaZ = z + ARIZA_BEKLE; } return true; }
  return false;
}
/** Süresi dolan işleri yürütür. bagli(id): kopan oyuncunun oyu beklenmez. Değiştiyse true. */
export function ilerlet(d, z, bagli = () => true) {
  const g = z - d.z; if (d.faz === 'rol' && g >= ROL_SURE) { oyunaDon(d, z); if (d.ayar.mod === 'saklambac') { d.bitis = z + SAKLAMBAC; for (const id of Object.keys(d.rol)) if (hainMi(d, id)) d.bekle[id] = z + EBE_BEKLE; d.ebeZ = z + EBE_BEKLE; } return true; }
  if (d.faz === 'toplanti' && (z >= d.top.bitis || (g > 3000 && canlilar(d).every((id) => d.oy[id] || !bagli(id))))) { oylamaBitir(d, z); return true; }
  if (d.faz === 'sonuc' && g >= SONUC) { kazananBak(d, z); if (d.faz !== 'bitti') oyunaDon(d, z); return true; }
  if (d.faz === 'oyun') { if (d.ariza?.bitis && z >= d.ariza.bitis) { bitir(d, 'hain', 'Su kesintisi giderilemedi, siteyi su bastı.', z); return true; } if (d.bitis && z >= d.bitis) { bitir(d, 'komsu', 'Süre doldu, saklananlar kazandı.', z); return true; } }
  return false;
}
/** Odadan çıkan ya da çıkarılan oyuncu: görevleri sayılmaz, oyu silinir. */
export function ayril(d, id, z) { const k = d.kisi[id]; if (!k || k.g || d.faz === 'bitti') return false; k.g = 1; k.c = 0; delete d.oy[id]; for (const [a, h] of Object.entries(d.oy)) if (h === id) delete d.oy[a]; if (d.faz !== 'sonuc') kazananBak(d, z); return true; }
/** Bodrumu kim kullanır */
export const gecitli = (rol) => rol === 'hain' || rol === 'kapici';
export const gecitKomsu = (id) => { const g = GECITLER.find((x) => x.id === id); return GECITLER.filter((x) => x.grup === g.grup && x.id !== id); };
export const EBE_SURE = EBE_BEKLE;
export const ARIZA_SURE = ARIZA_BEKLE;
export const ROL_GOSTER = ROL_SURE;
/** Toplantı ve başlangıçta garajın önünde halka. */
export const basYeri = (i, n) => { const a = (i / Math.max(1, n)) * Math.PI * 2; const r = 2.2 + (n > 9 ? 0.6 : 0); return { x: TOPLAN.x + Math.cos(a) * r, z: TOPLAN.z + Math.sin(a) * r }; };
