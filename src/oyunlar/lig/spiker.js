// Garaj Ligi — maç spikeri. Garaj'ın insan sesiyle (Yusuf), o yoksa cihazın kendi Türkçe sesiyle konuşur; hiç ses yoksa susar, anlatım ekranda yazılı kalır.
import { KULUPLER } from './kadro.js';
import { karma } from './ortak.js';
import { kisaAd } from './anlatim.js';

const SOZ = {
  basla: ['{e}, {d} karşısında. {h} düdüğü çalıyor!', 'Koltuklar dolu, çaylar hazır. {e}, {d}. Başlıyoruz!', 'İyi akşamlar. {e} ile {d} sahada. {h} düdüğü çalıyor!'],
  gol: { pas: ['Ne güzel paslaştılar!', 'Sabırla geldiler, sonunu getirdiler!'], kontra: ['Üç pasta kaleye indiler!', 'Savunma yakalandı!'], kanat: ['Kanattan geldi, içeride bitti!', 'Orta tam yerineydi!'], uzun: ['Uzun top savunmayı aştı!', 'Seken topta en hızlı oydu!'], sut: ['Uzaktan ne vurdu öyle!', 'Kaleci uzandı, yetişemedi!'] },
  frikik: ['Frikikten, barajın üstünden!', 'Bu frikiğe kaleci ne yapsın!'], korner: ['Korner geldi, kafa vuruldu!', 'Köşe vuruşu tam yerineydi!'],
  penalti: ['Penaltıda şaşırmadı!', 'Beyaz noktadan köşeye!'], kurtaris: ['{o} vurdu, kaleci {o2} çıkardı!', 'Kurtarış! {o2} geçit vermedi!', '{o} denedi, {o2} son anda uzandı!'],
  direk: ['Direk! {o} çok yaklaştı!', '{o} vurdu, direkten döndü!'], kacti: ['{o} vurdu, dışarı!', '{o}! Olmadı, top auta gitti.', 'Kaçtı! {o} inanamıyor.'],
  sari: ['Sarı kart, {o}.', 'Hakem sarı kartını çıkardı: {o}.'], ikinci: ['İkinci sarıdan kırmızı! {o} oyun dışında!'], kirmizi: ['Kırmızı kart! {o} oyun dışında!'],
  sakat: ['{o} yerde, devam edemiyor.'], eksik: ['Değişiklik hakkı yok, {k} eksik oynayacak.'], degis: ['Oyuncu değişikliği. {o} oyunda.'],
  atak: ['Tehlikeli geliyorlar!', 'Kaleye yaklaştılar!', 'Pozisyon var!', 'Bakın şimdi!'], tekrar: ['Bir daha izleyelim.', 'Tekrarına bakalım.'],
  ara: ['{k} boşluk arıyor.', 'Topu {o} kullanıyor.', '{k} acele etmiyor.', 'Tribünler maçın içinde.', '{k} topu ayağında tutuyor.', 'Çaylar soğumasın, maç güzel.'],
  bitis: ['Son düdük!', 'Maç bitti!'],
};
/** Gol çığlığı ayrı sözlerdir: her biri öncekinden tiz okunur, cihaz sesi sönmez. */
const GOL = [['Gol!', 'Gol!', 'Gooooool!'], ['Vurdu!', 'Ve gol!', 'Gooooool!'], ['Gol!', 'Goool!', 'Gooooool!']];
export const CIGLIK = 4; // çığlık ve golü atanın adı: bitmeden kesilmez
/** Okunacak ad: kısaltma noktası varsa adın tamamı. */
export const soyAd = (ad) => (kisaAd(ad).includes('.') ? ad : kisaAd(ad));
const skorSozu = (m, sk) => `${KULUPLER[m.e].ad} ${sk[0]}, ${KULUPLER[m.d].ad} ${sk[1]}.`;
const koy = (s, v) => s.replace(/\{(\w+)\}/g, (_, a) => v[a]);
/** Olayın okunacak cümleleri. sk: olaydan sonraki skor. */
export function olaySozu(m, x, sk) {
  const k = [m.e, m.d]; const o = KULUPLER[k[x.t]].oyuncular; const o2 = (x.tur === 'kurtaris' ? KULUPLER[k[1 - x.t]].oyuncular : o)[x.o2]; const v = { o: soyAd(o[x.o].ad), o2: o2 ? soyAd(o2.ad) : '', k: KULUPLER[k[x.t]].ad };
  let l = x.n ? SOZ[x.n] : x.tur === 'gol' ? SOZ.gol[m.t[x.t].tarz] : SOZ[x.tur]; if (!o2) { const z = l.filter((c) => !c.includes('{o2}')); l = z.length ? z : ['{o} vurdu, kaleci çıkardı!']; } const c = koy(l[karma(`${m.h}|s|${x.dk}|${x.o}`) % l.length], v);
  return x.tur === 'gol' || x.tur === 'penalti' ? [...GOL[karma(`${m.h}|g|${x.dk}|${x.o}`) % GOL.length], `${v.o}!`, x.tur === 'gol' && o2 ? `${c} Pası veren ${v.o2}.` : c, skorSozu(m, sk)] : [c];
}
const TR = (s) => /^tr\b|^tr[-_]/i.test(s.lang); const kimlik = (s) => s.voiceURI || s.name; const SES_YER = 'garaj-spiker-ses2'; const TARZ_YER = 'garaj-spiker-tarz';
const secili = () => { try { return globalThis.localStorage?.getItem(SES_YER) || ''; } catch { return ''; } };
/** Anlatım tarzı: cihazda tek Türkçe ses olsa da spiker değişsin diye hız çarpanı, perde çarpanı ve coşku payı. */
export const TARZLAR = { cosku: ['Heyecanlı', 1, 1, 1], tok: ['Tok sesli', 0.95, 0.72, 1], sakin: ['Sakin', 0.93, 0.95, 0.35] };
/** Cihazdaki Türkçe sesler, okunur adlarıyla: [{id, ad}]. Aynı adlılar numaralanır. */
export function sesListesi(l) {
  const say = {}; const gor = new Set(); const y = l.filter((s) => TR(s) && !gor.has(kimlik(s)) && gor.add(kimlik(s))).map((s) => ({ id: kimlik(s), ad: s.name.replace(/^(Microsoft|Google|Apple)\s+/i, '').replace(/\s+Online\b/i, '').replace(/\((Natural|Enhanced|Premium|Geliştirilmiş)\)/gi, '').replace(/\s+-\s.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim() })).map((x) => ({ ...x, ad: !x.ad || /t[uü]rk|^tr[-_]/i.test(x.ad) ? 'Türkçe ses' : x.ad }));
  for (const x of y) say[x.ad] = (say[x.ad] ?? 0) + 1; const n = {}; return y.map((x) => (say[x.ad] > 1 ? { ...x, ad: `${x.ad} ${n[x.ad] = (n[x.ad] ?? 0) + 1}` } : x));
}
/** Türkçe seslerden en uygunu; uri verilirse ve cihazda duruyorsa o. null: cihazda Türkçe yok; undefined: liste henüz gelmedi, cihaz kendi seçsin. */
export function sesSec(l, uri = secili()) {
  if (!l.length) return undefined; const b = uri && l.find((s) => TR(s) && kimlik(s) === uri); if (b) return b; const puan = (s) => (s.insan ? 16 : 0) + (/ahmet|tolga|cem|yusuf|male|erkek/i.test(s.name) && !/female/i.test(s.name) ? 2 : 0) + (/natural|enhanced|premium/i.test(s.name) ? 1 : 0) + (s.localService ? 4 : 0);
  return l.filter(TR).sort((a, b) => puan(b) - puan(a))[0] ?? null;
}
const TON = [[1.05, 1], [1.1, 1.05], [1.12, 1.12], [1.15, 1.2]]; // önceliğe göre hız ve perde: ara söz, durum, pozisyon, bitiş
const COSKU = [[1.25, 1.35], [1.2, 1.55], [0.8, 1.8], [1.1, 1.6]]; // gol: hızlı iki söz, uzayan çığlık, golü atan
export function spikerKur({ motor = globalThis.speechSynthesis, Soz = globalThis.SpeechSynthesisUtterance, simdi = () => performance.now(), depo = globalThis.localStorage } = {}) {
  const oku = (a) => { try { return depo.getItem(a); } catch { return null; } }; const garajSesi = oku('garaj-ses') !== '0'; let acik = garajSesi && oku('garaj-spiker') !== '0';
  let su = null; let sira = null; let bos = 0; let no = 0; let once = {}; let say = 0; let sonAd = ''; const tut = new Set(); // tut: kimi tarayıcı okunan sözü bellekten atıp yarıda keser
  let uri = oku(SES_YER) ?? ''; let tarz = TARZLAR[oku(TARZ_YER)] ? oku(TARZ_YER) : 'cosku'; const yaz = (a, v) => { try { depo.setItem(a, v); } catch { /* gizli sekme */ } };
  const ton = ([h, p]) => { const [, hc, pc, pay] = TARZLAR[tarz]; return [(1 + (h - 1) * pay) * hc, (1 + (p - 1) * pay) * pc]; };
  const tonu = (onc, cigl, i) => (i < cigl ? COSKU[i] : TON[i && onc === 3 ? 1 : onc]);
  const varMi = () => { try { return !!motor && !!Soz && sesSec(motor.getVoices(), uri) !== null; } catch { return false; } };
  const kes = () => { no++; su = null; tut.clear(); try { motor?.cancel(); } catch { /* ses yok */ } };
  const sus = () => { sira = null; kes(); };
  const bitti = () => { su = null; bos = simdi(); const b = sira; sira = null; if (b && b.son > simdi()) soyle(b.l, b.onc); };
  function soyle(l, onc, cigl = 0, dene = false) {
    if (!(acik || dene) || !varMi()) return false; if (su && simdi() > su.son) bitti();
    if (su && onc <= su.onc) { if (onc >= 2 && onc >= (sira?.onc ?? 0)) sira = { l, onc, son: simdi() + 5000 }; return false; }
    if (su) kes(); const n = ++no; const ses = sesSec(motor.getVoices(), uri); su = { onc, son: simdi() + 2500 + l.join(' ').length * 130, ses: ses?.localService === false ? simdi() + 2500 : Infinity };
    try { l.forEach((c, i) => { const u = new Soz(c); u.lang = 'tr-TR'; if (ses) u.voice = ses; [u.rate, u.pitch] = ton(tonu(onc, cigl, i)); if (!onc) u.bekle = 1200; tut.add(u); u.onstart = () => { if (n === no) su.ses = Infinity; }; u.onend = u.onerror = () => { tut.delete(u); if (n !== no) return; if (i === l.length - 1) bitti(); else if (i >= cigl - 1) { su.onc = 1; if (sira) { kes(); bitti(); } } }; motor.speak(u); }); } catch { su = null; } return true;
  }
  const sec = (l) => l[say++ % l.length];
  /** Sıradaki dört olayı, maç sonunu ve sahadakilerin adlarını insan sesiyle önden indirir; söz tam vaktinde başlar. */
  const SONRAKI = 4; let hazirNo = -1;
  const hazirla = (m, dk) => {
    if (!acik || !motor?.hazirla) return; const ol = m.olay ?? []; const n = ol.filter((x) => x.dk <= dk).length; if (n === hazirNo) return; const ses = sesSec(motor.getVoices(), uri); if (!ses?.insan) return; const ilk = hazirNo < 0; hazirNo = n;
    const l = []; const koyTon = (c, t) => { const [rate, pitch] = ton(t); l.push({ text: c, voice: ses, rate, pitch }); }; const sk = [0, 0];
    ol.forEach((x, i) => { const g = x.tur === 'gol' || x.tur === 'penalti'; if (g) sk[x.t]++; if (i >= n && i < n + SONRAKI) olaySozu(m, x, sk).forEach((c, j) => koyTon(c, tonu(g ? 3 : 2, g ? CIGLIK : 0, j))); });
    if (n + SONRAKI >= ol.length) { SOZ.bitis.forEach((c) => koyTon(c, TON[3])); koyTon(skorSozu(m, sk), TON[1]); }
    if (ilk) (m.on ?? []).forEach((on, t) => on.forEach((i) => { const o = KULUPLER[[m.e, m.d][t]].oyuncular[i]; if (o) koyTon(`${soyAd(o.ad)}.`, TON[0]); })); motor.hazirla(l);
  };
  return {
    acik: () => acik, var: varMi, sus, konusuyor: () => !!su && simdi() <= su.son,
    degistir() { acik = !acik; if (garajSesi) try { depo.setItem('garaj-spiker', acik ? '1' : '0'); } catch { /* gizli sekme */ } if (!acik) sus(); return acik; },
    /** Seçim ekranı için: cihazdaki sesler, seçili ses ve tarz. */
    secim: () => { let l = []; try { l = sesListesi(motor.getVoices()); } catch { /* ses yok */ } return { l, ses: l.some((x) => x.id === uri) ? uri : '', tarz }; },
    sesSecildi(v) { uri = v; yaz(SES_YER, v); }, tarzSecildi(v) { if (TARZLAR[v]) { tarz = v; yaz(TARZ_YER, v); } },
    dene() { sus(); return soyle([...GOL[1], 'Ne gol ama!', 'Garaj Ligi’nde top ağlarda.'], 3, CIGLIK, true); },
    /** Dokunuşun içinde çağrılır: iPhone ilk sözü ancak böyle okur. */
    basla(m) { sus(); hazirNo = -1; once = {}; bos = simdi(); say = karma(`${m.h}|${m.e}|${m.d}`) % 60; soyle([koy(sec(SOZ.basla), { e: KULUPLER[m.e].ad, d: KULUPLER[m.d].ad, h: m.hakem })], 1); hazirla(m, 0); },
    kare(b, { m, sk, ozet = false }) {
      if (su && simdi() > su.ses) { kes(); bitti(); } // internetten gelen ses gecikti
      hazirla(m, b.dk);
      for (const x of b.yeni) { const g = x.tur === 'gol' || x.tur === 'penalti'; soyle(olaySozu(m, x, sk), g ? 3 : 2, g ? CIGLIK : 0); }
      const o = once; once = { dk: b.dk, kam: b.kam, tekrar: b.tekrar, ad: b.ad ? `${b.ad.t}|${b.ad.i}` : o.ad }; if (b.acilis || b.yeni.length) return;
      if (b.tekrar && !o.tekrar) { soyle([sec(SOZ.tekrar)], 1); return; } if (b.kam === 'hucum' && o.kam !== 'hucum' && !b.tekrar) { soyle([sec(SOZ.atak)], 1); return; }
      for (const d of [45, 75]) if (o.dk < d && b.dk >= d) { soyle([`${d === 45 ? 'İlk yarı geride kaldı' : 'Son çeyrek'}. ${skorSozu(m, sk)}`], 1); return; }
      if (ozet || !b.ad || b.kam || once.ad === o.ad || (su ? simdi() <= su.son : simdi() - bos < 900)) return;
      const k = KULUPLER[[m.e, m.d][b.ad.t]]; const v = { k: k.ad, o: soyAd(k.oyuncular[b.ad.i].ad) }; if (say % 3 !== 2 && v.o === sonAd) return; sonAd = v.o; soyle([say % 3 === 2 ? koy(SOZ.ara[Math.floor(say++ / 3) % SOZ.ara.length], v) : (say++, `${v.o}.`)], 0);
    },
    bitis(m, sk) { soyle([sec(SOZ.bitis), skorSozu(m, sk)], 3); },
  };
}
