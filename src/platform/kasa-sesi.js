// İlk kullanıcı hareketinde ses çıkışını hazırla. Harici ses dosyası gerekmez.
let ses;
const calinan = new Set();
export function sesiHazirla() {
  function etkinlestir() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ses ??= new Audio();
      if (ses.state !== 'running') ses.resume().catch(() => {});
    } catch { /* Ses desteği oyun için zorunlu değil. */ }
  }
  for (const olay of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(olay, etkinlestir, { capture: true, passive: true });
}

export function kasaSesi(id, kazandi, yas = 0) {
  if (!kazandi || !Number.isFinite(yas) || Math.abs(yas) > 15000 || calinan.has(id)) return;
  calinan.add(id);
  try {
    if (!ses || ses.state !== 'running' || document.hidden) return;
    const an = ses.currentTime;
    function nota(t, hz, son, sure, seviye, tip) {
      const o = ses.createOscillator();
      const g = ses.createGain();
      o.type = tip;
      o.frequency.setValueAtTime(hz, an + t);
      o.frequency.exponentialRampToValueAtTime(son, an + t + sure);
      g.gain.setValueAtTime(0, an + t);
      g.gain.linearRampToValueAtTime(seviye, an + t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, an + t + sure);
      o.connect(g);
      g.connect(ses.destination);
      o.start(an + t);
      o.stop(an + t + sure);
    }
    // Çekmece tıkırtısı, ardından metalik çift zil ve bozuk para sesleri.
    nota(0, 520, 85, 0.09, 0.16, 'triangle');
    nota(0.055, 960, 160, 0.08, 0.08, 'square');
    for (const [t, hz] of [[0.09, 1318.5], [0.19, 1975.5]]) {
      nota(t, hz, hz, 0.65, 0.12, 'sine');
      nota(t, hz * 2.41, hz * 2.41, 0.22, 0.033, 'sine');
    }
    for (const [t, hz] of [[0.31, 2700], [0.39, 2250], [0.45, 3100], [0.5, 2500]]) {
      nota(t, hz, hz * 0.94, 0.09, 0.036, 'triangle');
    }
  } catch { /* Ses hatası sonuç ekranını engellemesin. */ }
}
