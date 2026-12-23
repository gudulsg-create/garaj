import { kapaliMasa } from './kapali-masa.js';
// Garaj — ana sayfadaki "Seni bekleyenler": turnuva maçın, süren oyunların, boş koltuklar, işaretlenmemiş buluşma.
import { aktifUye } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { KMASA, kmasaDurumu, oturanlar, sinir } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI, masaDurumu } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { maclarim } from './turnuva-mantik.js';
import { surenBotlar } from './bot.js';
import { bulusmaDurumu } from './bulusma.js';
import { borcOzeti } from './borc-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SIM = { ...SIMGE, ...K_SIMGE }; const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;
export function bekleyenler() {
  const u = aktifUye(); const d = coinVerisi(); if (!u || !d.hazir) return ''; const t = simdi(); const ad = (x) => (d.uyeler[x]?.ad ?? x).split(' ')[0]; const l = []; const taze = (z) => t - z < 2 * 86400_000; const coin = (m) => (m.bahis ? `${m.bahis.toLocaleString('tr-TR')} coin` : 'coinsiz');
  for (const x of borcOzeti(d.borc, d.defter.borc, u.id).cevapla) l.push(['#borc', null, x.alan ? `${ad(x.kim)} sana borç vermek istiyor` : `${ad(x.kim)} senden borç istiyor`, `${x.n.toLocaleString('tr-TR')} coin${x.m ? `, “${x.m}”` : ''}`, 'Cevapla']);
  for (const { oyun, m } of maclarim(u.id, d.turnuva, d.masalar, d.kmasalar, t)) l.push(['#turnuva', oyun, 'Turnuva maçın var', `${oyunAdi(oyun)}, rakibin ${ad(m.a === u.id ? m.b : m.a)}`, 'Oyna']);
  for (const [id, m] of Object.entries(d.masalar)) { if (m.tur) continue; const s = masaDurumu(m); if (s === 'oyun' && [m.kurucu, m.katilim.uye].includes(u.id)) l.push([`#masa/${id}`, m.oyun, 'Oyunun sürüyor', `${oyunAdi(m.oyun)}, ${ad(m.kurucu === u.id ? m.katilim.uye : m.kurucu)} ile`, 'Devam et']); }
  for (const [id, m] of Object.entries(d.kmasalar)) { if (kapaliMasa(m.oyun) || m.tur || !KMASA[m.oyun]) continue; if (kmasaDurumu(m) === 'oyun' && oturanlar(m).some((x) => x.u === u.id)) l.push([`#oyun/${id}`, m.oyun, 'Oyunun sürüyor', `${oyunAdi(m.oyun)}, ${oturanlar(m).filter((x) => x.u !== u.id).map((x) => ad(x.u)).join(', ')} ile`, 'Devam et']); }
  const anket = bulusmaDurumu().bekler; if (anket) l.push(['#bulusma', null, anket, 'Anket açık, oyun bekleniyor', 'Oy ver']);
  for (const [id, m] of Object.entries(d.masalar)) if (!m.tur && masaDurumu(m) === 'acik' && m.kurucu !== u.id && taze(m.olusturma)) l.push([`#masa/${id}`, m.oyun, `${ad(m.kurucu)} rakip bekliyor`, `${oyunAdi(m.oyun)}, ${coin(m)}`, 'Otur']);
  for (const [id, m] of Object.entries(d.kmasalar)) { if (kapaliMasa(m.oyun) || m.tur || !KMASA[m.oyun] || kmasaDurumu(m) !== 'acik' || !taze(m.z)) continue; const o = oturanlar(m); if (!o.length || o.length >= sinir(m).en || o.some((x) => x.u === u.id)) continue; l.push([`#oyun/${id}`, m.oyun, `${ad(o[0].u)} oyuncu bekliyor`, `${oyunAdi(m.oyun)}, ${o.length}/${sinir(m).en} kişi, ${coin(m)}`, 'Otur']); }
  for (const [id, a] of surenBotlar()) l.push([`#bot/${id}`, a.masa[id].oyun, 'Bot oyunun yarım kaldı', oyunAdi(a.masa[id].oyun), 'Devam et']);
  if (!l.length) return ''; return `<section class="bekleyen"><h3>Seni bekleyenler</h3>${l.slice(0, 4).map(([h, o, b, m, e]) => `<a href="${h}">${o ? `<span class="sl-simge">${SIM[o] ?? ''}</span>` : '<span class="sl-simge takvim">?</span>'}<span><b>${esc(b)}</b><small>${esc(m)}</small></span><em>${e}</em></a>`).join('')}${l.length > 4 ? `<a class="hepsi" href="#salon">${l.length - 4} tane daha var, salona bak</a>` : ''}</section>`;
}
