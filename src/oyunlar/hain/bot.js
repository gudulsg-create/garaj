// Sitede Hain Var — botlar: görevlerini gezer, gördüğünü hatırlar, toplantıda buna göre konuşur ve oy verir. Kimsenin rolünü bilmez.
import { MENZIL, canlilar } from './hain.js';
import { GOREVLER, ARIZA, gorevBul, yolBul, yuru, gorur, yerAdi } from './harita.js';

const HIZ = 5.4; const GORUS = 13;
export const BOT_AD = ['Çaycı Remzi', 'Kasap Nuri', 'Terzi Hatice', 'Berber Cemal', 'Simitçi Ali', 'Teyze Fatma', 'Öğrenci Ece', 'Şoför Kadir', 'Emekli Osman'];

export function botlar(d, { yer, niyet, soz, r = Math.random }) {
  const B = new Map(); let toplanti = null; let suclanan = {}; const rs = (a, b) => a + r() * (b - a); const sec = (l) => l[Math.floor(r() * l.length)]; const ad = (id) => d.kisi[id]?.ad?.split(' ')[0] ?? '?';
  const kur = () => { for (const [id, k] of Object.entries(d.kisi)) if (k.b && !B.has(id)) B.set(id, { yol: [], bekle: rs(0.3, 2), is: null, gorulen: {}, suphe: {}, bak: 0, hiz: HIZ * rs(0.92, 1.06) }); }; kur();
  const git = (b, id, x, z) => { const y = yer(id); b.yol = yolBul(y.x, y.z, x, z); b.yol.push([x, z]); b.takil = 0; };
  const gorebilir = (id, x, z, u = GORUS) => { const y = yer(id); return !!y && Math.hypot(y.x - x, y.z - z) < (d.ariza?.tur === 'elektrik' && d.rol[id] !== 'hain' ? 5 : u) && gorur(y.x, y.z, x, z); };
  const yakindaki = (id) => canlilar(d).filter((x) => x !== id && yer(x) && !yer(x).g && gorebilir(id, yer(x).x, yer(x).z));

  function yeniIs(id, b, z) {
    const hain = d.rol[id] === 'hain'; const canli = d.kisi[id].c; const saklambac = d.ayar.mod === 'saklambac'; b.is = null;
    if (d.ariza && canli && !hain && r() < (d.ariza.tur === 'su' ? 0.8 : 0.4)) { const l = ARIZA[d.ariza.tur].filter((p) => !d.ariza.tamam[p.id]); const p = sec(l); if (p) { b.is = { t: 'onar', v: p.id, sure: rs(2, 4) }; git(b, id, p.x, p.z); return; } }
    const kalan = hain ? [] : d.gorev[id].filter((g) => !d.biten[id]?.[g]); if (saklambac && !hain && r() < 0.35) { const g = sec(GOREVLER); b.is = { t: 'gez', sure: rs(2, 6) }; git(b, id, g.x, g.z); return; }
    if (kalan.length && r() < 0.78) { const y = yer(id); const l = kalan.map(gorevBul).sort((a, c) => Math.hypot(a.x - y.x, a.z - y.z) - Math.hypot(c.x - y.x, c.z - y.z)); const g = r() < 0.7 ? l[0] : sec(l); b.is = { t: 'gorev', v: g.id, sure: rs(8, 17) }; git(b, id, g.x, g.z); return; }
    const g = sec(GOREVLER); b.is = { t: 'gez', sure: rs(1.5, 6) }; git(b, id, g.x, g.z); if (hain && canli && !saklambac && !d.ariza && z > d.arizaZ && r() < 0.3) niyet(id, { t: 'ariza', v: r() < 0.6 ? 'elektrik' : 'su' }, z);
  }
  const yurut = (id, b, dt) => {
    const y = yer(id); let adim = b.hiz * dt; while (b.yol.length && adim > 0) { const [hx, hz] = b.yol[0]; const dx = hx - y.x; const dz = hz - y.z; const u = Math.hypot(dx, dz); if (u < 0.25) { b.yol.shift(); continue; } const a = Math.min(adim, u); const [nx, nz] = d.kisi[id].c ? yuru(y.x, y.z, (dx / u) * a, (dz / u) * a, 0.5) : [y.x + (dx / u) * a, y.z + (dz / u) * a]; const ger = Math.hypot(nx - y.x, nz - y.z); y.x = nx; y.z = nz; b.takil = ger < a * 0.3 ? b.takil + dt : Math.max(0, b.takil - dt); if (b.takil > 0.8) { b.yol.shift(); b.takil = 0; } break; }
  };
  /** Hain bot: tek yakaladığı komşuya yaklaşır; gören varken bir şey yapmaz. */
  function avlan(id, b, z) {
    const saklambac = d.ayar.mod === 'saklambac'; if (z < (d.bekle[id] ?? 0) - (saklambac ? 0 : 1500)) return false; const y = yer(id); const l = yakindaki(id).filter((x) => d.rol[x] !== 'hain'); if (!l.length || (!saklambac && l.length > (z - (d.bekle[id] ?? 0) > 20000 && r() < 0.12 ? 2 : 1))) return false;
    const v = l.sort((p, q) => Math.hypot(yer(p).x - y.x, yer(p).z - y.z) - Math.hypot(yer(q).x - y.x, yer(q).z - y.z))[0]; const h = yer(v); const u = Math.hypot(h.x - y.x, h.z - y.z); if (!saklambac && (b.sabir ??= rs(0, 1)) < 0.12) { if (r() < 0.02) b.sabir = null; return false; }
    if (u < MENZIL * 0.8) { if (niyet(id, { t: 'bayilt', v }, z)) { b.yol = []; b.is = null; b.bekle = rs(0.2, 0.6); b.sabir = null; } return true; } b.yol = [[h.x, h.z]]; b.is = { t: 'gez', sure: 0.1 }; return true;
  }
  function bakin(id, b, z) {
    const l = yakindaki(id); for (const x of l) b.gorulen[x] = { x: yer(x).x, z: yer(x).z, t: z }; const c = d.ceset.find((k) => gorebilir(id, k.x, k.z, 9)); if (!c || d.rol[id] === 'hain') return false;
    for (const x of l) if (Math.hypot(yer(x).x - c.x, yer(x).z - c.z) < 8) b.suphe[x] = (b.suphe[x] ?? 0) + 1; const y = yer(id); if (Math.hypot(y.x - c.x, y.z - c.z) < 4) { niyet(id, { t: 'bildir', v: c.id }, z); return true; } if (b.is?.t !== 'ceset') { b.is = { t: 'ceset', sure: 0 }; git(b, id, c.x, c.z); } return false;
  }
  function saklan(id, b) { const ebe = canlilar(d).find((x) => d.rol[x] === 'hain'); const e = yer(ebe); const y = yer(id); if (!e || Math.hypot(e.x - y.x, e.z - y.z) > 11 || !gorur(e.x, e.z, y.x, y.z) || b.kac > 0) return; b.kac = 1.6; const l = GOREVLER.map((g) => ({ g, p: Math.hypot(g.x - e.x, g.z - e.z) - Math.hypot(g.x - y.x, g.z - y.z) * 0.8 + r() * 12 })).sort((p, q) => q.p - p.p); b.is = { t: 'gez', sure: rs(1, 4) }; git(b, id, l[0].g.x, l[0].g.z); }

  // ---------- Toplantı ----------
  function toplantiKur(z) {
    const c = d.top.ceset; const kim = d.top.kim; const kisi = canlilar(d); toplanti = { z, plan: [] }; suclanan = {}; const S = d.ayar.sure * 1000; const konus = (t, id, f) => toplanti.plan.push({ t: z + t, id, f });
    for (const id of kisi) {
      const b = B.get(id); if (!b) continue; const hain = d.rol[id] === 'hain'; const l = kisi.filter((x) => x !== id);
      konus(rs(2500, 9000), id, () => (id === kim ? (c ? `Bayılanı ${b.yerim ?? 'yolda'} buldum.` : 'Zile ben bastım, konuşalım.') : `Ben ${b.yerim ?? 'site içinde'}${dim(b.yerim ?? 'site içinde')}.`));
      if (c && !hain) { const k = d.ceset.find((q) => q.id === c); for (const x of l) { const g = b.gorulen[x]; if (g && k && z - g.t < 26000 && Math.hypot(g.x - k.x, g.z - k.z) < 13) b.suphe[x] = (b.suphe[x] ?? 0) + 1; } }
      const s = Object.entries(b.suphe).filter(([x, v]) => l.includes(x) && v >= 1).sort((p, q) => q[1] - p[1])[0]; if (s && !hain) konus(rs(8000, 16000), id, () => { suclanan[s[0]] = (suclanan[s[0]] ?? 0) + (s[1] >= 4 ? 1.1 : 0.7); return s[1] >= 4 ? `${ad(s[0])} yaptı, gözümle gördüm!` : `${ad(s[0])} oradaydı, bence şüpheli.`; }); else if (hain && r() < 0.4 && l.length) { const x = sec(l.filter((q) => d.rol[q] !== 'hain')); if (x) konus(rs(9000, 18000), id, () => { suclanan[x] = (suclanan[x] ?? 0) + 0.4; return `${ad(x)} çok sessiz, ne diyorsunuz?`; }); } else if (r() < 0.4 && l.length) { const x = sec(l); if (b.gorulen[x] && z - b.gorulen[x].t < 20000) konus(rs(8000, 17000), id, () => `${ad(x)} ile beraberdim, o temiz.`); }
      toplanti.plan.push({ t: z + Math.min(S - 3000, rs(17000, 32000)), id, oy: true });
    }
    toplanti.plan.sort((a, b) => a.t - b.t);
  }
  function oyla(id, z) {
    const b = B.get(id); const hain = d.rol[id] === 'hain'; const l = canlilar(d).filter((x) => x !== id && !(hain && d.rol[x] === 'hain')); const p = l.map((x) => ({ x, p: (hain ? 0 : b.suphe[x] ?? 0) + (suclanan[x] ?? 0) + r() * 0.7 })).sort((a, c) => c.p - a.p)[0]; niyet(id, { t: 'oy', v: p && p.p > 0.95 ? p.x : 'pas' }, z);
  }
  let say = 0;
  return {
    faz(f) { kur(); if (f === 'toplanti') { toplanti = null; for (const [id, b] of B) { b.yerim = b.sonYer; void id; } } if (f === 'oyun') { toplanti = null; for (const b of B.values()) { b.yol = []; b.is = null; b.bekle = rs(0.2, 2.2); b.sabir = null; b.kac = 0; for (const x of Object.keys(b.suphe)) b.suphe[x] *= 0.5; } } },
    /** Biri bayıltıldı: o an gören botlar unutmaz. */
    gordu(kim, p) { for (const [id, b] of B) if (id !== kim && d.kisi[id].c && d.rol[id] !== 'hain' && gorebilir(id, p.x, p.z)) b.suphe[kim] = (b.suphe[kim] ?? 0) + 5; },
    /** İnsanların yazdığı da botları etkiler: adı geçen kişi biraz daha şüpheli olur, "temiz" denirse aklanır. */
    duydu(id, metin) { if (d.faz !== 'toplanti' || !d.kisi[id]?.c) return; const m = String(metin).toLocaleLowerCase('tr'); for (const x of canlilar(d)) if (x !== id && m.includes(ad(x).toLocaleLowerCase('tr'))) suclanan[x] = (suclanan[x] ?? 0) + (/temiz|değil|beraber/.test(m) ? -0.5 : 0.45); },
    adim(dt, z) {
      if (d.faz === 'toplanti') { if (!toplanti) toplantiKur(z); while (toplanti.plan.length && toplanti.plan[0].t <= z && d.faz === 'toplanti') { const p = toplanti.plan.shift(); if (!d.kisi[p.id].c) continue; if (p.oy) oyla(p.id, z); else soz(p.id, p.f()); } return; }
      const sira = [...B.keys()]; say++; for (let i = 0; i < sira.length; i++) {
        if (d.faz !== 'oyun') return; const id = sira[i]; const b = B.get(id); const k = d.kisi[id]; if (k.g) continue; const hain = d.rol[id] === 'hain'; const saklambac = d.ayar.mod === 'saklambac'; if (saklambac && hain && z < d.ebeZ) continue; b.kac = Math.max(0, (b.kac ?? 0) - dt);
        if (k.c && (say + i) % 10 === 0) { b.sonYer = yerde(yerAdi(yer(id).x, yer(id).z)); if (saklambac) { if (!hain) saklan(id, b); } else if (bakin(id, b, z)) continue; } if (k.c && hain && (say + i) % 6 === 0) avlan(id, b, z);
        if (b.yol.length) { yurut(id, b, dt); continue; } if (b.bekle > 0) { b.bekle -= dt; continue; }
        if (b.is) { if (b.is.sure > 0) { b.is.sure -= dt; continue; } if (b.is.v) niyet(id, { t: b.is.t, v: b.is.v }, z); b.is = null; if (d.faz !== 'oyun') return; b.bekle = rs(0.1, 0.7); continue; } yeniIs(id, b, z);
      }
    },
  };
}
/** Yer adına -de/-da eki; cümlede kullanılır. */
export function yerde(a) { const u = [...a.toLocaleLowerCase('tr')].filter((c) => 'aıoueiöü'.includes(c)).pop() ?? 'e'; if (/\d$/.test(a)) return `${a}'de`; const i = /ı|u|i|ü/.test(a.slice(-1)) && /(yolu|içi)$/.test(a) ? 'n' : ''; const s = 'fstkçşhp'.includes(a.slice(-1).toLocaleLowerCase('tr')) ? 't' : 'd'; const kesme = /(yol|yolu|içi)$/.test(a) ? '' : '\''; return `${a}${kesme}${i}${s}${'aıou'.includes(u) ? 'a' : 'e'}`; }

/** Bulunma ekinden sonra "-ydim": garajda + ydım. */
export const dim = (a) => (/a$/.test(a) ? 'ydım' : 'ydim');
