// Garaj Online — sesli konuşma. Telefonlar sesi birbirine doğrudan yollar (WebRTC); sunucudan yalnız tanışma bilgisi geçer, ses kaydedilmez.
// Herkes yalnız kendi düğümüne yazar: {yol}/{üye} = { n: oturum, k: { karşı: tanışma } }. Küçük kimlikli taraf teklif eder.
import { dinle, guncelle, yaz } from './bulut.js';
import { mikrofonHatti, sesBaglami } from './kasa-sesi.js';

const BUZ = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
const TOPLA = 1500; const DENE = 9000; const EN_COK = 5; const YOK = 10000; const MIK = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } };
const kimlik = () => Math.random().toString(36).slice(2, 10); const topla = (c) => new Promise((r) => { if (c.iceGatheringState === 'complete') { r(); return; } const s = setTimeout(r, TOPLA); c.addEventListener('icegatheringstatechange', () => { if (c.iceGatheringState === 'complete') { clearTimeout(s); r(); } }); });
/** iPhone ses öğesinin seviyesini değiştirmeye izin vermez; orada seviye ses bağlamından ayarlanır. */
const seviyeOlur = () => { const a = new Audio(); a.volume = 0.5; return a.volume === 0.5; };

/**
 * gider(karşı): sesim ona gitsin mi; seviye(karşı): onu 0–1 ne kadar duyarım; kisiler(): odadaki öteki üyeler; degisti(): düğme yenilensin.
 * → {durum: 'kapali' | 'aciliyor' | 'acik' | 'sessiz' | 'dinliyor', bas(), konusan(id), bagli(), ayarla(), kapat()}
 */
export function konusmaKur({ yol, ben, gider, seviye, kisiler, degisti = () => {}, sunucu = { dinle, guncelle, yaz } }) {
  let durum = 'kapali'; let akis = null; let oturum = null; let kes = null; let saat = null; let kapandi = false; let odada = {}; const es = new Map(); const olur = seviyeOlur(); const yer = `${yol}/${ben}`; const yazdir = (v) => sunucu.guncelle(yer, v).catch(() => {});
  const gec = (d) => { durum = d; degisti(); };
  const birak = (id) => { const e = es.get(id); if (!e) return; es.delete(id); clearTimeout(e.saat); e.pc?.close(); e.iz?.stop(); e.ses?.pause(); if (e.ses) e.ses.srcObject = null; e.kazanc?.disconnect(); };
  function kurPc(id, e) {
    clearTimeout(e.saat); e.pc?.close(); e.iz?.stop(); const c = new RTCPeerConnection(BUZ); e.pc = c; e.iz = akis ? akis.getAudioTracks()[0].clone() : null; if (e.iz) e.iz.enabled = false; // kime konuşacağın her kişi için ayrı açılıp kapanır
    c.ontrack = (o) => { if (e.pc !== c) return; const s = o.streams[0] ?? new MediaStream([o.track]); e.ses ??= new Audio(); e.ses.srcObject = s; e.ses.autoplay = true; e.ses.playsInline = true; const b = sesBaglami(); e.kazanc?.disconnect(); e.kazanc = null; if (!olur && b) { e.ses.muted = true; e.kazanc = b.createGain(); e.kazanc.gain.value = 0; b.createMediaStreamSource(s).connect(e.kazanc).connect(b.destination); } else e.ses.volume = 0; e.ses.play().catch(() => {}); ayarla(); };
    c.onconnectionstatechange = () => { if (e.pc !== c || kapandi) return; if (c.connectionState === 'connected') { clearTimeout(e.saat); e.deneme = 0; yazdir({ [`k/${id}`]: null }); degisti(); } else if (c.connectionState === 'failed' && ben < id) teklif(id); }; return c;
  }
  async function teklif(id) {
    const e = es.get(id); if (!e || kapandi || e.deneme >= EN_COK) return; e.deneme++; const n = kimlik(); e.n = n;
    try { const c = kurPc(id, e); if (e.iz) c.addTransceiver(e.iz, { direction: 'sendrecv', streams: [akis] }); else c.addTransceiver('audio', { direction: 'recvonly' }); await c.setLocalDescription(await c.createOffer()); await topla(c); if (e.pc !== c || kapandi) return; await yazdir({ [`k/${id}`]: { t: 'o', n, b: e.oturum, d: c.localDescription.sdp } }); e.saat = setTimeout(() => { if (e.pc === c && c.connectionState !== 'connected') teklif(id); }, DENE); } catch { e.saat = setTimeout(() => teklif(id), DENE); }
  }
  async function tanis(id, e, s) {
    try {
      if (s.b !== oturum) return; if (ben < id) { if (s.t === 'c' && s.n === e.n && e.pc?.signalingState === 'have-local-offer') await e.pc.setRemoteDescription({ type: 'answer', sdp: s.d }); return; }
      if (s.t !== 'o' || s.n === e.n) return; e.n = s.n; const c = kurPc(id, e); await c.setRemoteDescription({ type: 'offer', sdp: s.d }); const t = c.getTransceivers()[0]; if (t) { t.direction = e.iz ? 'sendrecv' : 'recvonly'; if (e.iz) await t.sender.replaceTrack(e.iz); } await c.setLocalDescription(await c.createAnswer()); await topla(c); if (e.pc === c && !kapandi) await yazdir({ [`k/${id}`]: { t: 'c', n: s.n, b: e.oturum, d: c.localDescription.sdp } });
    } catch { e.n = null; /* yeni teklif beklenir */ }
  }
  /** Sunucudaki tanışma düğümleri değişti. */
  function isle(v) {
    if (kapandi || !oturum) return; odada = v ?? {}; if (odada[ben]?.n !== oturum) yazdir({ n: oturum }); // yeni oyunda düğüm silinir, yeniden yazılır
    for (const [id, k] of Object.entries(odada)) { if (id === ben || !k?.n) continue; let e = es.get(id); if (e && e.oturum !== k.n) { birak(id); e = null; } if (!e) { e = { oturum: k.n, deneme: 0, gor: Date.now(), son: 0 }; es.set(id, e); if (ben < id) teklif(id); } e.gor = Date.now(); const s = k.k?.[ben]; if (s && typeof s.d === 'string') tanis(id, e, s); }
  }
  function ayarla() {
    const t = Date.now(); const l = new Set(kisiler()); for (const [id, e] of es) {
      if (odada[id]?.n === e.oturum) e.gor = t; if (!l.has(id) || (t - e.gor > YOK && e.pc?.connectionState !== 'connected')) { birak(id); continue; } if (e.iz) e.iz.enabled = durum === 'acik' && !!gider(id);
      const s = Math.max(0, Math.min(1, seviye(id))); if (e.kazanc) e.kazanc.gain.setTargetAtTime(s, sesBaglami().currentTime, 0.06); else if (e.ses) e.ses.volume = s; if (s > 0.05 && (e.pc?.getReceivers()[0]?.getSynchronizationSources?.()[0]?.audioLevel ?? 0) > 0.012) e.son = t;
    }
  }
  async function ac() {
    gec('aciliyor'); if (typeof RTCPeerConnection === 'undefined') { gec('kapali'); return 'Bu tarayıcı sesli konuşmayı desteklemiyor.'; } let hata = null; mikrofonHatti('oyun', true); try { akis = await navigator.mediaDevices.getUserMedia(MIK); } catch { akis = null; hata = 'Mikrofon izni yok. Yalnız dinliyorsun.'; } if (!akis || kapandi) mikrofonHatti('oyun', false); if (kapandi) { akis?.getTracks().forEach((t) => t.stop()); return null; }
    oturum = kimlik(); await sunucu.yaz(yer, { n: oturum }).catch(() => {}); const k = await sunucu.dinle(yol, isle, () => {}).catch(() => null); if (kapandi) { k?.(); return null; } kes = k; saat = setInterval(ayarla, 120); gec(akis ? 'acik' : 'dinliyor'); return hata;
  }
  return {
    get durum() { return durum; }, ayarla, konusan: (id) => (id === ben ? durum === 'acik' : Date.now() - (es.get(id)?.son ?? 0) < 350), bagli: () => [...es.values()].filter((e) => e.pc?.connectionState === 'connected').length, katilan: () => es.size,
    /** Düğme: ilk basışta katılır, sonra mikrofonu açıp kapatır. → gösterilecek uyarı ya da null */
    async bas() { if (durum === 'kapali') return ac(); if (durum === 'acik') gec('sessiz'); else if (durum === 'sessiz') gec('acik'); else if (durum === 'dinliyor') return 'Konuşmak için tarayıcı ayarlarından mikrofona izin ver, sonra sayfayı yenile.'; ayarla(); return null; },
    kapat() { if (kapandi) return; kapandi = true; clearInterval(saat); kes?.(); for (const id of [...es.keys()]) birak(id); akis?.getTracks().forEach((t) => t.stop()); mikrofonHatti('oyun', false); if (oturum) sunucu.yaz(yer, null).catch(() => {}); },
  };
}
