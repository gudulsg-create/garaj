// İlk kullanıcı hareketinde ses çıkışını hazırla. Harici ses dosyası gerekmez.
let ses;
let cikis;
let acik = true;
try { acik = localStorage.getItem('garaj-ses') !== '0'; } catch { /* Gizli sekme. */ }
const dinleyen = new Set();
export const sesAcik = () => acik;
export const sesCikisi = () => cikis;
export const sesBaglami = () => ses;
export function sesDinle(f) {
  dinleyen.add(f);
  return () => dinleyen.delete(f);
}
function bildir() { for (const f of dinleyen) try { f(); } catch { /* Diğerlerini bildir. */ } }
export function sesDegistir() {
  acik = !acik;
  try { localStorage.setItem('garaj-ses', acik ? '1' : '0'); } catch { /* Gizli sekme. */ }
  if (cikis) cikis.gain.value = acik ? 1 : 0;
  if (!acik) try { window.speechSynthesis?.cancel(); } catch { /* Konuşma yok. */ } // insan sesi bu çıkıştan çalar, kazançla susar
  bildir();
  return acik;
}
/** Sesli bir düğmeye basıldı: kapalı Garaj sesini açar, yoksa düğme yanar ama hiçbir şey duyulmaz. Kapalıysa true. */
export function sesiAc() { if (acik) return false; sesDegistir(); return true; }
const mikrofonlar = new Set();
function hat(tur) { try { const h = window.navigator?.audioSession; if (h && h.type !== tur) h.type = tur; } catch { /* eski tarayıcı */ } }
/** iPhone sessiz moddayken sayfadaki sesleri susturur; konuşma medya sayılırsa yine duyulur. Mikrofon açıkken hatta dokunulmaz. */
export function konusmaHatti() { if (!mikrofonlar.size) hat('playback'); }
/** Mikrofon açılmadan önce ve kapanınca çağrılır. */
export function mikrofonHatti(kim, acik_) { if (acik_) mikrofonlar.add(kim); else if (!mikrofonlar.delete(kim)) return; if (!mikrofonlar.size || acik_) hat('auto'); }
let yedekAcik = false;
/** iPhone kendi konuşma sesini ancak bir dokunuşun içinde başlatılınca açar; sonra internet sesi gelmezse o konuşabilir. */
function yedekSesiAc() { if (yedekAcik) return; yedekAcik = true; try { const u = new window.SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); } catch { /* konuşma yok */ } }
const calinan = new Set();
/** belge: dokunuşların dinleneceği sayfa. Lig kendi çerçevesinde çalıştığı için oradaki dokunuşlar ana sayfaya ulaşmaz, çerçeve ayrıca bağlanır. */
export function sesiHazirla(belge = document) {
  function etkinlestir(e) {
    if (e?.type !== 'pointerdown') yedekSesiAc(); // iPhone basışı değil, parmağın kalkmasını dokunuş sayar
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ses) {
        ses = new Audio();
        cikis = ses.createGain();
        cikis.gain.value = acik ? 1 : 0;
        cikis.connect(ses.destination);
        ses.addEventListener('statechange', bildir);
        bildir();
      }
      if (ses.state !== 'running') ses.resume().catch(() => {});
    } catch { /* Ses desteği oyun için zorunlu değil. */ }
  }
  for (const olay of ['pointerdown', 'touchend', 'keydown']) belge.addEventListener(olay, etkinlestir, { capture: true, passive: true });
}

export function kasaSesi(id, kazandi, yas = 0) {
  if (!kazandi || !Number.isFinite(yas) || Math.abs(yas) > 15000 || calinan.has(id)) return;
  calinan.add(id);
  try {
    if (!acik || !ses || ses.state !== 'running' || document.hidden) return;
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
      g.connect(cikis);
      o.onended = () => { o.disconnect(); g.disconnect(); };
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

// İki zarın farklı zamanlarda seken kısa darbeleri. Gürültü ve gövde rezonansı.
export function zarSesi() {
  if (!acik || !ses || document.hidden) return;
  try {
    if (ses.state !== 'running') ses.resume().catch(() => {});
    const hz = ses.sampleRate;
    const sesler = ses.createBuffer(1, Math.ceil(hz * 0.66), hz);
    const dalga = sesler.getChannelData(0);
    for (const [bas, ton] of [[0, 880], [0.043, 1140]]) {
      let an = bas;
      for (const ara of [0.16, 0.12, 0.09, 0.065, 0.049, 0.035, 0.026]) {
        const ilk = Math.floor(an * hz);
        const f = ton * (0.86 + Math.random() * 0.28);
        const guc = 0.33 * Math.sqrt(ara / 0.16);
        for (let i = 0; i < hz * 0.055; i++) {
          const t = i / hz;
          const aci = 2 * Math.PI * f * t;
          const tik = (Math.random() * 2 - 1) * Math.exp(-490 * t);
          const govde = Math.sin(aci) + 0.45 * Math.sin(2.27 * aci) + 0.3 * Math.sin(0.38 * aci);
          dalga[ilk + i] += guc * (tik + govde * Math.exp(-126 * t));
        }
        an += ara;
      }
    }
    const kaynak = ses.createBufferSource();
    kaynak.buffer = sesler;
    kaynak.connect(cikis);
    kaynak.onended = () => kaynak.disconnect();
    kaynak.start();
  } catch { /* Ses desteklenmese de zar atılabilsin. */ }
}

// Kartın sürtünmesi ve masaya değmesi, taşın kısa ahşap vuruşu.
export function masaSesi(tur, adet = 1) {
  if (!acik || !ses || document.hidden || !adet) return;
  try {
    if (ses.state !== 'running') ses.resume().catch(() => {});
    const kart = tur === 'kart';
    const hz = ses.sampleRate;
    const n = Math.min(adet, 7);
    const ara = kart ? 0.092 : 0.115;
    const tampon = ses.createBuffer(1, Math.ceil(hz * (n * ara + 0.18)), hz);
    const d = tampon.getChannelData(0);
    for (let j = 0; j < n; j++) {
      const bas = Math.floor(j * ara * hz);
      const ton = (kart ? 365 : 675) * (0.91 + Math.random() * 0.18);
      let once = 0;
      for (let i = 0; i < hz * 0.16; i++) {
        const t = i / hz;
        const beyaz = Math.random() * 2 - 1;
        const ince = beyaz - once;
        once = beyaz;
        if (kart && t < 0.102) d[bas+i] += 0.075 * ince * Math.sin(Math.PI * t / 0.102) ** 2;
        const v = t - (kart ? 0.079 : 0);
        if (v < 0) continue;
        const a = 2 * Math.PI * ton * v;
        const darbe = Math.sin(a) + 0.54 * Math.sin(2.64 * a) + 0.32 * Math.sin(a * 0.49);
        d[bas+i] += (kart ? 0.105 : 0.245) * (darbe * Math.exp(-v * (kart ? 92 : 64)) + beyaz * Math.exp(-v * 390));
      }
    }
    const kaynak = ses.createBufferSource();
    kaynak.buffer = tampon;
    kaynak.connect(cikis);
    kaynak.onended = () => kaynak.disconnect();
    kaynak.start();
  } catch { /* Ses hatası hamleyi durdurmasın. */ }
}

export function dagitimSesi(oyun, eski, s, yeniHamle, kod) {
  if (!eski || !['pisti', 'batak', 'poker', 'yuzbir'].includes(oyun)) return;
  if (yeniHamle && ['batak','pisti'].includes(oyun) && kod?.startsWith('o|')) masaSesi('kart');
  if (s.faz === 'dagit') return;
  if (eski.faz === 'dagit' || eski.el !== s.el) {
    if (!s.bitti) masaSesi(oyun === 'yuzbir' ? 'tas' : 'kart', oyun === 'yuzbir' ? 4 : 6);
  } else if (oyun === 'poker' && s.tahta > eski.tahta) masaSesi('kart', s.tahta - eski.tahta);
  else if (yeniHamle && oyun === 'yuzbir' && s.tas?.some((el,i) => el.length !== eski.tas?.[i]?.length)) masaSesi('tas');
}
