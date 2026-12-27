// Garaj — sesli odanın bağlantıları. Ses telefondan telefona gider (WebRTC); Firebase yalnız tanıştırır.
// Tanışma: {yol}/tanis/{alıcı}/{gönderen} = { t: 'o' teklif | 'c' cevap | 'r' yeniden dene | 'b' bıraktım, n, b: gönderenin oturumu, k: alıcının oturumu, d: bağlantı bilgisi, z }. Bağlanınca silinir.
import { dinle, yaz, sil } from './bulut.js';

const BUZ = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
const SURE = { topla: 2500, kopuk: 5000, deneme: 15000 }; const EN_COK_DENEME = 3; const ZAMAN = { '.sv': 'timestamp' };
const rastgele = () => Math.random().toString(36).slice(2, 10);

function caldir(akis) {
  const a = document.createElement('audio'); a.autoplay = true; a.setAttribute('playsinline', ''); a.hidden = true; a.srcObject = akis; document.body.append(a); a.play?.().catch(() => {});
  return { sustur: (s) => { a.muted = s; }, kapat: () => { a.srcObject = null; a.remove(); } };
}

/** akis: mikrofonum. degisti(): birinin durumu değişti. Adı alfabede önce gelen teklif eder. */
export function sesAgi({ yol, ben, oturum, akis, degisti, sunucu = { dinle, yaz, sil }, kur = () => new RTCPeerConnection(BUZ), cal = caldir, sure = SURE }) {
  let kapandi = false; let gelen = {}; let kes = null; const es = new Map(); const susuk = new Set();
  const giden = (id) => `${yol}/tanis/${id}/${ben}`; const temizle = (id) => sunucu.sil(giden(id)).catch(() => {});
  const gecerli = (p, pc) => !kapandi && es.get(p.id) === p && p.pc === pc;
  const durum = (p, d) => { if (p.durum === d) return; p.durum = d; degisti(); };
  const birak = (p) => { clearTimeout(p.saat); p.ses?.kapat(); p.ses = null; const e = p.pc; p.pc = null; try { e?.close(); } catch { /* zaten kapalı */ } };
  const topla = (pc) => new Promise((r) => { if (pc.iceGatheringState === 'complete') { r(); return; } const s = setTimeout(r, sure.topla); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(s); r(); } }); });
  const gonder = (p, t, n, d) => sunucu.yaz(giden(p.id), { t, n, b: oturum, k: p.o, d, z: ZAMAN });

  function koptu(p) { birak(p); if (p.kuran) { if (p.deneme >= EN_COK_DENEME) { durum(p, 'olmadi'); gonder(p, 'b', rastgele(), '').catch(() => {}); } else teklif(p); } else bekle(p); }
  /** Karşı tarafın teklifini bekler; denemeleri bitecek kadar sürede gelmezse bırakır. */
  function bekle(p) { clearTimeout(p.saat); durum(p, 'baglaniyor'); p.saat = setTimeout(() => { if (!kapandi && es.get(p.id) === p) { birak(p); durum(p, 'olmadi'); } }, sure.deneme * (EN_COK_DENEME + 0.5)); }
  function yeniPc(p) {
    birak(p); const pc = kur(); p.pc = pc; for (const t of akis.getAudioTracks()) pc.addTrack(t, akis);
    pc.ontrack = (e) => { if (!gecerli(p, pc)) return; p.ses?.kapat(); p.ses = cal(e.streams[0] ?? new MediaStream([e.track])); if (susuk.has(p.id)) p.ses.sustur(true); };
    pc.onconnectionstatechange = () => {
      if (!gecerli(p, pc)) return; const s = pc.connectionState;
      if (s === 'connected') { clearTimeout(p.saat); p.deneme = 0; durum(p, 'bagli'); temizle(p.id); } else if (s === 'failed') koptu(p);
      else if (s === 'disconnected') { clearTimeout(p.saat); durum(p, 'baglaniyor'); p.saat = setTimeout(() => gecerli(p, pc) && koptu(p), sure.kopuk); }
    };
    return pc;
  }
  async function teklif(p) {
    p.deneme++; p.n = rastgele(); durum(p, 'baglaniyor'); const { n } = p; let pc;
    try {
      pc = yeniPc(p); p.saat = setTimeout(() => gecerli(p, pc) && koptu(p), sure.deneme);
      await pc.setLocalDescription(await pc.createOffer()); await topla(pc); if (gecerli(p, pc)) await gonder(p, 'o', n, pc.localDescription.sdp);
    } catch { if (gecerli(p, pc)) { clearTimeout(p.saat); p.saat = setTimeout(() => gecerli(p, pc) && koptu(p), Math.min(3000, sure.deneme)); } }
  }
  async function cevapla(p, s) {
    if (p.n === s.n) return; p.n = s.n; let pc; bekle(p);
    try { const saat = p.saat; p.saat = 0; pc = yeniPc(p); p.saat = saat; await pc.setRemoteDescription({ type: 'offer', sdp: s.d }); await pc.setLocalDescription(await pc.createAnswer()); await topla(pc); if (gecerli(p, pc)) await gonder(p, 'c', s.n, pc.localDescription.sdp); } catch { /* karşı taraf yeniden dener */ }
  }
  async function isle(p, s) {
    if (!s || s.b !== p.o || s.k !== oturum) return; // eski oturumdan kalmış
    if (p.kuran && s.t === 'c' && s.n === p.n && p.pc?.signalingState === 'have-local-offer') { const { pc } = p; try { await pc.setRemoteDescription({ type: 'answer', sdp: s.d }); } catch { if (gecerli(p, pc)) koptu(p); } }
    else if (p.kuran && s.t === 'r' && s.n !== p.istek) { p.istek = s.n; if (p.durum === 'olmadi') { p.deneme = 0; teklif(p); } } else if (!p.kuran && s.t === 'b' && p.durum !== 'bagli') { birak(p); durum(p, 'olmadi'); } else if (!p.kuran && s.t === 'o') await cevapla(p, s);
  }
  sunucu.dinle(`${yol}/tanis/${ben}`, (v) => { if (kapandi) return; gelen = v ?? {}; for (const p of es.values()) isle(p, gelen[p.id]); }, () => {}).then((k) => { if (kapandi) k(); else kes = k; }).catch(() => {});

  return {
    /** Bağlı olunacak kişiler: [{ id, o }]. Listeden düşenin bağlantısı kapanır. */
    esler(l) {
      if (kapandi) return; for (const [id, p] of [...es]) if (l.find((x) => x.id === id)?.o !== p.o) { birak(p); es.delete(id); temizle(id); }
      for (const { id, o } of l) { if (es.has(id)) continue; const p = { id, o, kuran: ben < id, deneme: 0, durum: 'baglaniyor', saat: 0, pc: null, ses: null, n: null, istek: null }; es.set(id, p); if (p.kuran) teklif(p); else { bekle(p); isle(p, gelen[id]); } }
    },
    durum: (id) => es.get(id)?.durum ?? null,
    susukMu: (id) => susuk.has(id),
    sustur(id, s) { if (s) susuk.add(id); else susuk.delete(id); es.get(id)?.ses?.sustur(s); degisti(); },
    yenile(id) { const p = es.get(id); if (!p || p.durum !== 'olmadi') return; if (p.kuran) { p.deneme = 0; teklif(p); } else { bekle(p); gonder(p, 'r', rastgele(), '').catch(() => {}); } },
    /** Mikrofon yenilendi: bağlantılar bozulmadan yeni ses gönderilir. */
    mikrofon(yeni) { akis = yeni; const [t] = yeni.getAudioTracks(); for (const p of es.values()) for (const g of p.pc?.getSenders() ?? []) g.replaceTrack(t).catch(() => {}); },
    /** Gelen sesin o anki gücü (0-1). */
    seviye(id) { try { return es.get(id)?.pc?.getReceivers()[0]?.getSynchronizationSources?.()[0]?.audioLevel ?? 0; } catch { return 0; } },
    kapat() { if (kapandi) return; kapandi = true; kes?.(); for (const p of es.values()) { birak(p); temizle(p.id); } es.clear(); },
  };
}
