// Garaj Dövüşü — iki telefon arasındaki hat. Doğrudan bağlantı (WebRTC) kurulursa paketler oradan gider; kurulana kadar ya da hiç kurulamazsa Firebase'den.
// Herkes yalnız kendi yerine yazar: oylar/{kod}/m{no}/{üye} = { h: dövüşçüm, t: son haber, p: paket, s: tanışma }.
import { dinle, guncelle } from './bulut.js';

const SUNUCU_ARA = 66; const NABIZ = 3000; const TOPLA = 2000; const DENE = 9000; const EN_COK_DENEME = 3; const ZAMAN = { '.sv': 'timestamp' };
const SESSIZ = 500; // doğrudan hat bu kadar susarsa sunucu yolu da kullanılır
const BUZ = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

/** kuran: tanışmayı başlatan taraf (soldaki). al(paket): karşıdan gelen; tanit(h): karşının dövüşçüsü. */
export function hatKur({ yol, ben, karsi, kuran, ilk, al, tanit, sunucu = { dinle, guncelle } }) {
  let kapandi = false; let kes = null; let pc = null; let dc = null; let oturum = null; let cevaplanan = null; let deneme = 0; let saat = 0; let sonYaz = 0; let sonNabiz = Date.now(); let yolda = 0; let sonPaket = null; let sonT = null; let haber = 0; let sonDogru = 0; let duymuyor = 0; let sonH = null; const benim = `${yol}/${ben}`;
  const yazdir = (v) => { yolda++; return sunucu.guncelle(benim, v).catch(() => {}).finally(() => { yolda--; }); }; const acikMi = () => dc?.readyState === 'open';
  const isle = (m) => { let p; try { p = JSON.parse(m); } catch { return; } haber = Date.now(); if (p?.y) duymuyor = haber; al(p); };
  const birak = () => { clearTimeout(saat); const e = pc; dc = null; pc = null; try { e?.close(); } catch { /* zaten kapalı */ } };
  const kanal = (d) => { dc = d; d.onmessage = (e) => { if (kapandi) return; sonDogru = Date.now(); isle(e.data); }; d.onopen = () => { clearTimeout(saat); sonDogru = Date.now(); if (!kapandi) yazdir({ s: null, p: null }); }; d.onclose = () => { if (d === dc && !kapandi) { dc = null; if (kuran) basla(); } }; }; // tanışma bilgisi iş bitince silinir
  const topla = (c) => new Promise((r) => { if (c.iceGatheringState === 'complete') { r(); return; } const s = setTimeout(r, TOPLA); c.addEventListener('icegatheringstatechange', () => { if (c.iceGatheringState === 'complete') { clearTimeout(s); r(); } }); });
  const kurPc = () => { birak(); const c = new RTCPeerConnection(BUZ); pc = c; c.onconnectionstatechange = () => { if (c === pc && c.connectionState === 'failed' && !kapandi) { birak(); if (kuran) basla(); } }; return c; };
  async function basla() {
    if (kapandi || typeof RTCPeerConnection === 'undefined' || deneme >= EN_COK_DENEME) return; deneme++; const n = Math.random().toString(36).slice(2, 10); oturum = n;
    try { const c = kurPc(); kanal(c.createDataChannel('dovus', { ordered: false, maxRetransmits: 0 })); await c.setLocalDescription(await c.createOffer()); await topla(c); if (kapandi || pc !== c) return; await yazdir({ s: { t: 'o', n, d: c.localDescription.sdp } }); saat = setTimeout(() => { if (pc === c && !acikMi()) basla(); }, DENE); } catch { birak(); }
  }
  async function tanis(s) {
    try {
      if (kuran) { if (s.t === 'c' && s.n === oturum && pc?.signalingState === 'have-local-offer') await pc.setRemoteDescription({ type: 'answer', sdp: s.d }); return; }
      if (s.t !== 'o' || s.n === cevaplanan || typeof RTCPeerConnection === 'undefined') return; cevaplanan = s.n; const c = kurPc(); c.ondatachannel = (e) => kanal(e.channel); await c.setRemoteDescription({ type: 'offer', sdp: s.d }); await c.setLocalDescription(await c.createAnswer()); await topla(c); if (!kapandi && pc === c) await yazdir({ s: { t: 'c', n: s.n, d: c.localDescription.sdp } });
    } catch { /* sunucu üstünden sürer */ }
  }
  yazdir({ h: ilk, t: ZAMAN, p: null, s: null });
  sunucu.dinle(`${yol}/${karsi}`, (v) => {
    if (kapandi || !v) return; if (v.t !== sonT) { sonT = v.t; haber = Date.now(); }
    if (v.h && v.h.o !== sonH) { const once = sonH; sonH = v.h.o; tanit(v.h); if (kuran) { if (once !== null) deneme = 0; basla(); } } // karşı taraf geldi ya da sayfasını yeniledi
    if (v.s && typeof v.s.d === 'string') tanis(v.s); if (typeof v.p === 'string' && v.p !== sonPaket) { sonPaket = v.p; isle(v.p); }
  }, () => {}).then((k) => { if (kapandi) k(); else kes = k; }).catch(() => {});
  return {
    get dogrudan() { return acikMi(); }, get haber() { return haber; }, sifirla() { if (haber) haber = Date.now(); },
    /** Her karede çağrılır; sunucu yolunda seyrekleştirir. */
    gonder(paketAl) {
      const d = Date.now(); const yolla = (m) => { if (dc.bufferedAmount < 65536) { try { dc.send(m); } catch { /* kapanıyor */ } } }; const sustu = acikMi() && d - sonDogru > SESSIZ;
      if (acikMi() && !sustu && d - duymuyor > SESSIZ * 2) { yolla(JSON.stringify(paketAl())); if (d - sonNabiz > NABIZ) { sonNabiz = d; yazdir({ t: ZAMAN }); } return; }
      if (d - sonYaz < SUNUCU_ARA || yolda > 4) return; sonYaz = d; const m = JSON.stringify(sustu ? { ...paketAl(), y: 1 } : paketAl()); if (acikMi()) yolla(m); yazdir({ p: m, t: ZAMAN }); // hat açık görünüp susmuşsa iki yoldan da gider
    },
    kapat() { kapandi = true; kes?.(); birak(); },
  };
}
