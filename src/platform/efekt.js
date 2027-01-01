import { sesAcik, sesBaglami, sesCikisi } from './kasa-sesi.js';

// Gövde frekansı, süre, sürtünme payı, son perde, darbe aralıkları.
export const palet = {
  kart: [360,.16,.85], tas: [610,.12,.25], kumas: [170,.22,.96],
  metal: [980,.34,.15], file: [245,.33,.92,.6,[0,.026,.071]],
  top: [152,.22,.36,.32], duduk: [2090,.31,.12,1.08],
  tribun: [345,1.38,.96,1.48], ugultu: [216,.86,.96,.81], ooo: [310,1.18,.91,.57],
  zar: [790,.09,.25,1,[0,.087,.15,.2]], para: [1830,.28,.12,1,[0,.068,.17]],
  zil: [1225,.46,.07], sayfa: [460,.19,.94,1.6], perde: [230,.52,.91,.48],
  tik: [910,.056,.35], tak: [550,.065,.31], davul: [116,.43,.19,.38],
  adim: [134,.115,.68,.66], eldiven: [194,.18,.74,.43], tokmak: [280,.23,.31,.72],
  bilye: [1380,.075,.2], misket: [1610,.13,.21], patlama: [137,.56,.61,.24], ger: [235,.33,.38,2.1],
  firlat: [535,.19,.63,.33], zipla: [246,.18,.19,2.24], gecis: [740,.15,.66,1.65],
  teneke: [640,.29,.38,.81,[0,.061,.15]], birles: [670,.31,.18,1.51],
  hata: [172,.24,.31,.5], yasak: [255,.32,.25,.92,[0,.1]],
  dogru: [872,.24,.1,1.02,[0,.09]], sira: [590,.22,.14,1.12],
  kazan: [635,.43,.1,1.02,[0,.109,.24]], kaybet: [278,.54,.16,.48],
  beraber: [445,.27,.14,1,[0,.16]], rekor: [910,.44,.08,1.03,[0,.08,.17,.29]],
};
const son = new Map();
const etkin = new Set();
const bellek = new Map();

// Darbeleri ve oda yansımalarını tek kaynakta birleştir.
function uret(ctx, ad, gecikme) {
  const anahtar = gecikme ? ad + ':' + gecikme : ad;
  if (bellek.has(anahtar)) return bellek.get(anahtar);
  const [hz, sure, pay, hedef = 1, anlar = [0]] = palet[ad];
  const oran = ctx.sampleRate;
  const bos = Math.ceil(gecikme * oran);
  const b = ctx.createBuffer(1, bos + Math.ceil((sure + anlar.at(-1) + .095) * oran), oran);
  const d = b.getChannelData(0);
  const koro = ['tribun','ooo','ugultu'].includes(ad);
  const uzun = koro || ad === 'duduk' || pay > .8 || ad === 'ger';
  for (const [j, an] of anlar.entries()) {
    const bas = bos + Math.floor(an * oran);
    const f = hz * (['kazan','dogru','rekor'].includes(ad) ? [1,1.25,1.5,2][j] : 1 + .09 * Math.sin(5*j));
    let renk = 0;
    let faz = 0;
    for (let i = 0; i < sure * oran; i++) {
      const t = i / oran;
      const x = t / sure;
      const beyaz = Math.random() * 2 - 1;
      renk += (beyaz - renk) * (koro ? .12 : .54);
      faz += 2 * Math.PI * f / oran * (1 + (hedef - 1) * x);
      const govde = Math.sin(faz) + .42 * Math.sin(faz * 2.39) + .21 * Math.sin(faz * 3.74);
      const hava = koro ? renk * (2 + Math.sin(faz) + .5 * Math.sin(faz * 1.47)) : renk + .32 * beyaz;
      const zarf = uzun ? Math.sin(Math.PI * x ** .65) : Math.min(1, t * 1300) * (1-x) ** 3;
      const titreme = ad === 'duduk' ? .35 + .13 * Math.sin(t * 267) : 1;
      d[bas+i] += .16 * titreme * zarf * ((1-pay) * govde + pay * hava * (uzun ? 1 : (1-x) ** 7));
    }
  }
  for (const [ara, guc] of [[.037,.14],[.058,.07]]) {
    const n = Math.round(ara * oran);
    for (let i = d.length-1; i >= n; i--) d[i] += guc * d[i-n];
  }
  bellek.set(anahtar,b);
  return b;
}

export function efekt(ad, secenek = {}) {
  try {
    const ctx = sesBaglami();
    if (!sesAcik() || ctx?.state !== 'running' || document.hidden || !Object.hasOwn(palet,ad)) return;
    const an = Math.max(ctx.currentTime, secenek.an ?? 0);
    if (!Number.isFinite(an)) return;
    const once = son.get(ad) ?? [];
    if (etkin.size >= 24 || once.some(t => Math.abs(an-t) < .039999999)) return;
    const b = uret(ctx,ad,secenek.gecikme ?? 0);
    const k = ctx.createBufferSource();
    k.buffer = b;
    const hiz = secenek.gecikme ? 1 : Math.max(.35, Math.min(2, secenek.perde ?? 1)) * (.974 + Math.random() * .052);
    k.playbackRate.value = hiz;
    k.connect(sesCikisi());
    k.onended = () => { etkin.delete(k); try { k.disconnect(); } catch { /* Bağlantı kapanmış. */ } };
    k.start(an);
    k.stop(an + b.duration / hiz);
    etkin.add(k);
    son.set(ad,[...once.filter(t => t > ctx.currentTime - .04),an]);
    if (['kazan','kaybet','sira'].includes(ad)) navigator.vibrate?.(ad === 'sira' ? 16 : 32);
    return () => { try { k.stop(); } catch { /* Ses bitmiş. */ } };
  } catch { /* Sessiz devam et. */ }
}
