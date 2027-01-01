// Spikerin insan sesi. Cümleyi Speechify seslendirir; üretilen ses saklanır, aynı cümle bir daha satın alınmaz.
// Anahtar Worker sırrıdır (SPEECHIFY_API_KEY); üyenin kimliği servise gitmez, yalnız okunacak cümle gider.
import { DurableObject } from 'cloudflare:workers';
import { hakVar, ayAdi } from './ses-hak.mjs';

const SESLER = ['yusuf', 'elif']; const EN_UZUN = 400; const SAKLA = 45 * 86400000; const UYE_GUNLUK = 25000;
const kacis = (m) => m.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const yuzde = (n) => `${n > 0 ? '+' : ''}${n}%`;
export const gecerli = ({ m, s, h, p }) => typeof m === 'string' && !!m.trim() && m.length <= EN_UZUN && SESLER.includes(s) && [h, p].every((n) => Number.isInteger(n) && Math.abs(n) <= 40);
/** Hız ve perde yüzdeyle verilir; sıfırsa etiket konmaz. */
export const ssml = ({ m, h, p }) => { const e = [h && `rate="${yuzde(h)}"`, p && `pitch="${yuzde(p)}"`].filter(Boolean).join(' '); return `<speak>${e ? `<prosody ${e}>${kacis(m)}</prosody>` : kacis(m)}</speak>`; };
const hata = (kod, durum) => Object.assign(new Error(kod), { kod, durum });

export class Ses extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.surenler = new Map(); this.uyeler = new Map(); this.dur = null; this.acik = 0; this.bekleyen = []; this.yazilan = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS klip (k TEXT PRIMARY KEY, v BLOB, z INTEGER)'); this.sql.exec('CREATE TABLE IF NOT EXISTS sayac (k TEXT PRIMARY KEY, n INTEGER)');
  }
  sayi(k) { return this.sql.exec('SELECT n FROM sayac WHERE k = ?', k).toArray()[0]?.n ?? 0; }
  ekle(k, n) { this.sql.exec('INSERT INTO sayac VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n', k, n); }
  /** Firebase üyeliği; on dakika hatırlanır ki her cümlede yeniden sorulmasın. */
  async uye(uid, token) {
    const k = `${uid}|${token}`; const z = Date.now(); const e = this.uyeler.get(k); if (e && z - e.z < 600000) return e.u;
    const r = await fetch(`https://garaj-oyun-default-rtdb.europe-west1.firebasedatabase.app/uidler/${uid}.json?auth=${encodeURIComponent(token)}`, { redirect: 'manual' });
    if (!r.ok) throw hata(`firebase-${r.status}`, 401); const u = await r.json(); if (typeof u !== 'string' || !u) throw hata('uye', 403);
    if (this.uyeler.size > 200) this.uyeler.clear(); this.uyeler.set(k, { u, z }); return u;
  }
  /** Ücretsiz planda aynı anda en çok üç istek açık kalabilir. */
  async sirayla(is) {
    if (this.acik >= 3) await new Promise((r) => this.bekleyen.push(r)); else this.acik++;
    try { return await is(); } finally { const s = this.bekleyen.shift(); if (s) s(); else this.acik--; }
  }
  async uret(x, k, u) {
    const z = Date.now(); if (!this.env.SPEECHIFY_API_KEY) throw hata('kapali', 503); if (this.dur && z < this.dur.z) throw hata(this.dur.kod, this.dur.durum);
    const ay = `ay|${ayAdi(z)}`; const gun = `uye|${new Date(z).toISOString().slice(0, 10)}|${u}`; const n = x.m.length;
    if (!hakVar(x.s, this.sayi(ay), n, z)) throw hata(hakVar('yusuf', this.sayi(ay), n, z) ? 'haber-hak' : 'hak', 402); if (this.sayi(gun) + n > UYE_GUNLUK) throw hata('sinir', 429);
    this.ekle(ay, n); this.ekle(gun, n);
    const geri = (e) => { this.ekle(ay, -n); this.ekle(gun, -n); return e; };
    const gonder = () => fetch('https://api.speechify.ai/v1/audio/speech', { method: 'POST', headers: { Authorization: `Bearer ${this.env.SPEECHIFY_API_KEY}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ input: ssml(x), voice_id: x.s, model: 'simba-3.5', language: 'tr-TR', output_format: 'mp3_24000_64', options: { loudness_normalization: true } }) });
    try {
      let r = await gonder(); if (r.status === 429) { await r.body?.cancel(); await new Promise((t) => setTimeout(t, Math.min(3, Number(r.headers.get('Retry-After')) || 1) * 1000)); r = await gonder(); }
      if ([401, 402, 403].includes(r.status)) { this.dur = { z: z + 3600000, kod: r.status === 402 ? 'hak' : 'kapali', durum: r.status === 402 ? 402 : 503 }; throw hata(this.dur.kod, this.dur.durum); }
      if (!r.ok) throw hata(`servis-${r.status}`, 502);
      const v = Uint8Array.from(atob((await r.json()).audio_data), (c) => c.charCodeAt(0));
      this.sql.exec('INSERT OR REPLACE INTO klip VALUES (?, ?, ?)', k, v, z); if (++this.yazilan % 200 === 1) { this.sql.exec('DELETE FROM klip WHERE z < ?', z - SAKLA); this.sql.exec("DELETE FROM sayac WHERE k LIKE 'uye|%' AND k < ?", `uye|${new Date(z - 2 * 86400000).toISOString().slice(0, 10)}`); }
      return v;
    } catch (e) { throw geri(e.kod ? e : hata('servis', 502)); }
  }
  async al(x, u) {
    const k = `${x.s}|${x.h}|${x.p}|${x.m}`; const e = this.sql.exec('SELECT v, z FROM klip WHERE k = ?', k).toArray()[0];
    if (e) { if (Date.now() - e.z > 86400000) this.sql.exec('UPDATE klip SET z = ? WHERE k = ?', Date.now(), k); return e.v; }
    if (!this.surenler.has(k)) this.surenler.set(k, this.sirayla(() => this.uret(x, k, u)).finally(() => this.surenler.delete(k))); return this.surenler.get(k);
  }
  /** Yanıt başlıklarını worker.mjs ekler. */
  async fetch(req) {
    try {
      if (req.method !== 'POST' || Number(req.headers.get('Content-Length')) > 4096) throw hata('istek', 400);
      const x = await req.json().catch(() => null); const token = req.headers.get('Authorization')?.split(' ')[1]; if (!x || typeof x.uid !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(x.uid) || !token) throw hata('istek', 400);
      if (!gecerli(x)) throw hata('istek', 400); const u = await this.uye(x.uid, token);
      return new Response(await this.al({ m: x.m.trim(), s: x.s, h: x.h, p: x.p }, u), { headers: { 'Content-Type': 'audio/mpeg' } });
    } catch (e) { return Response.json({ error: e.kod ?? 'hata' }, { status: e.durum ?? 500 }); }
  }
}
