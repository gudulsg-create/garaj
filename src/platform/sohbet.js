// Garaj — sohbet kutusu (salon ve masa). Kendi alanını çizer; sayfa yeniden çizilse de yazılan yazı kaybolmaz.
import { haberVer } from './bildirim.js';
import { yaz, sil, dinleSon } from './bulut.js';
import { aktifUye, avatarHtml } from './online.js';
import { coinVerisi, simdi } from './coin.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMOJI = /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u; const mesajlar = {}; const SINIR = 200; const SON = 50;
const oku = (oda) => { try { return Number(localStorage.getItem(`garaj-sohbet-${aktifUye()?.id}-${oda}`)) || 0; } catch { return 0; } };
const isaretle = (oda) => { const z = mesajlar[oda]?.at(-1)?.z; try { if (z) localStorage.setItem(`garaj-sohbet-${aktifUye()?.id}-${oda}`, z); } catch { /* yok say */ } };
/** Son bakıştan beri başkalarının yazdığı mesaj sayısı. */
export const okunmayan = (oda) => { const z = oku(oda); const u = aktifUye()?.id; return (mesajlar[oda] ?? []).filter((m) => m.z > z && m.u !== u).length; };

const topla = (oda, v) => { mesajlar[oda] = Object.entries(v ?? {}).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.z - b.z); }; let izleyen = null;
/** Grup sohbetini sayfa açık değilken de izler; bildirim sayısı buradan çıkar. Bir kez bağlanır, üye çıkınca sohbetBirak ile kapanır. */
export function sohbetIzle(f) { if (izleyen) return; const s = dinleSon('sohbet/salon', SON, (v) => { topla('salon', v); f(); }, () => {}); izleyen = s; s.catch(() => { if (izleyen === s) izleyen = null; }); }
export function sohbetBirak() { izleyen?.then((k) => k()).catch(() => {}); izleyen = null; }
const saat = (z) => { const d = new Date(z); const s = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date(simdi()).toDateString() ? s : `${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} ${s}`; };

export function sohbetKur(yer, oda, { baslik, hazir = [], gorunur = () => true, yeni = () => {} }) {
  let kapandi = false; let kapat = null; const temizlik = new AbortController(); const olay = { signal: temizlik.signal };
  yer.innerHTML = `<section class="kart sh-kutu" aria-label="${esc(baslik || 'Grup sohbeti')}">${baslik ? `<h3>${esc(baslik)}</h3>` : ''}<ol class="sh-liste" aria-live="polite" tabindex="0"><li class="not">Yükleniyor…</li></ol>
    <div class="sh-hazir">${hazir.map((h) => `<button type="button" class="kucuk${EMOJI.test(h) ? ' sh-em' : ''}" data-hazir="${esc(h)}">${esc(h)}</button>`).join('')}</div>
    <p class="hata" role="alert" hidden></p><form><input maxlength="${SINIR}" autocomplete="off" enterkeyhint="send" placeholder="Mesaj yaz" aria-label="Mesaj"><button class="ana">Gönder</button></form></section>`;
  const $l = yer.querySelector('ol'); const $h = yer.querySelector('.hata'); const $i = yer.querySelector('input');
  const alta = () => { $l.scrollTop = $l.scrollHeight; };
  const hata = (m) => { $h.hidden = !m; $h.textContent = m; };

  /** Gönderilen emoji düğmesinden yukarı uçar. */
  function ucur(b) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = b.getBoundingClientRect(); for (let i = 0; i < 5; i++) { const e = document.createElement('span'); e.className = 'sh-ucan'; e.textContent = b.dataset.hazir; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top}px;--x:${(i - 2) * 22 + (Math.random() - 0.5) * 16}px;--y:${-120 - Math.random() * 110}px;--d:${(Math.random() - 0.5) * 50}deg;animation-delay:${i * 45}ms`; e.onanimationend = () => e.remove(); document.body.append(e); } }
  function ciz() {
    if (kapandi) return; const u = aktifUye(); const l = mesajlar[oda] ?? []; const altta = $l.scrollHeight - $l.scrollTop - $l.clientHeight < 60;
    $l.innerHTML = l.length ? l.map((m, i) => { const ben = m.u === u?.id; const ayni = l[i - 1]?.u === m.u && m.z - l[i - 1].z < 300000; const ad = coinVerisi().uyeler[m.u]?.ad ?? m.u;
      return `<li class="${ben ? 'ben' : ''} ${ayni ? 'ayni' : ''}">${ben || ayni ? '' : avatarHtml(m.u, ad)}<div>${ben || ayni ? '' : `<b>${esc(ad)}</b>`}<p${EMOJI.test(m.m) && m.m.length < 12 ? ' class="sh-buyuk"' : ''}>${esc(m.m)}</p><small>${saat(m.z)}${u?.yonetici ? ` <button type="button" data-sil="${esc(m.id)}" aria-label="Mesajı sil">Sil</button>` : ''}</small></div></li>`; }).join('') : '<li class="not">Henüz mesaj yok. İlk sen yaz.</li>';
    if (altta) alta(); if (gorunur()) isaretle(oda);
  }
  async function gonder(metin) {
    const m = metin.trim().slice(0, SINIR); const u = aktifUye(); if (!m || !u) return false;
    const id = `${Math.floor(simdi()).toString(36).padStart(9, '0')}${Math.random().toString(36).slice(2, 6)}`;
    hata(''); requestAnimationFrame(alta);
    try { await yaz(`sohbet/${oda}/${id}`, { u: u.id, m, z: { '.sv': 'timestamp' } }); haberVer('sohbet', oda, id); alta(); return true; } catch (e) { hata(/permission/i.test(e.message) ? 'Mesaj gitmedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : 'Mesaj gitmedi, bağlantını kontrol et.'); return false; }
  }
  yer.querySelector('form').addEventListener('submit', async (e) => { e.preventDefault(); const m = $i.value; if (!m.trim()) return; $i.value = ''; if (!(await gonder(m)) && !$i.value) $i.value = m; }, olay);
  yer.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b?.dataset.hazir) { gonder(b.dataset.hazir); if (EMOJI.test(b.dataset.hazir)) ucur(b); } if (b?.dataset.sil && confirm('Bu mesaj silinsin mi?')) sil(`sohbet/${oda}/${b.dataset.sil}`).catch(() => hata('Mesaj silinemedi.')); }, olay);
  yer.addEventListener('goster', () => { ciz(); alta(); }, olay); yer.addEventListener('oku', () => { if (gorunur()) isaretle(oda); }, olay);
  // Liste büyüyüp küçülürken son mesaj görünür kalır
  let dipte = true; $l.addEventListener('scroll', () => { dipte = $l.scrollHeight - $l.scrollTop - $l.clientHeight < 60; }, { ...olay, passive: true }); const boyut = new ResizeObserver(() => { if (dipte) alta(); }); boyut.observe($l);
  dinleSon(`sohbet/${oda}`, SON, (v) => { topla(oda, v); ciz(); yeni(); }, () => { $l.innerHTML = '<li class="not">Sohbet açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.</li>'; })
    .then((k) => { if (kapandi) k(); else kapat = k; }).catch(() => hata('Sohbete bağlanılamadı.'));
  return () => { kapandi = true; temizlik.abort(); boyut.disconnect(); kapat?.(); };
}
