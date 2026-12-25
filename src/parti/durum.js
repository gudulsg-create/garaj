// Garaj 3B parti — oyun durumundan sahne durumuna geçiş (saf fonksiyonlar). Kural: rol, kelime ve taraf oyunun kendisi açıklamadan sahneye girmez.
import { ipucuSirasi } from '../oyunlar/kimfarkli/oyun.js';
import { kotuMu, ROL_ADI } from '../oyunlar/sucortagi/oyun.js';

export const mmss = (sn) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
const KIRMIZI = '#ff9a86'; const YESIL = '#9fe0b4';
const kurulumKisi = (adlar) => adlar.map((a, i) => ({ id: `${i}`, renk: i, ad: String(a ?? '').trim() || `${i + 1}`, gri: !String(a ?? '').trim() }));
const kaldi = (k, ust, alt, aday) => (k == null ? { ust, buyuk: 'Oylayın', alt } : k === 0 ? { ust, buyuk: 'Süre doldu!', alt: 'Oylayın', acil: true } : { ust, buyuk: mmss(k), alt: aday ? 'tekrar oylama' : '', acil: k <= 15, sayac: true });

/** Kim Farklı? ve Ajan Sensin, tek telefon. kart: açık kartın yazısı ({ust, buyuk, alt}) ya da null; k: kalan saniye. */
export function kelimeDurumu(S, { tema, kotu, k = null, kart = null }) {
  const o = S.oyun; if (!o || S.ekran === 'kurulum') return { tema, boy: 'kurulum', kisiler: kurulumKisi(S.taslak.adlar), tabela: null };
  const sir = !o.kazanan && S.ekran !== 'dagitim' && o.faz !== 'oylama' ? ipucuSirasi(o) : null; const dagit = S.ekran === 'dagitim' && !o.kazanan; const masum = o.kazanan === 'masum'; const oy = S.ekran === 'oyun' && o.faz === 'oylama' && !o.kazanan;
  const kisiler = o.oyuncular.map((p, i) => {
    const b = { id: `${i}`, renk: i, ad: p.ad, cikti: !p.canli }; if (dagit) { const g = S.dagitim.gorulen.includes(i); return { ...b, kart: g ? 'tamam' : 'bak', alt: g ? 'baktı ✓' : '', altR: YESIL }; }
    if (o.kazanan) { const kazandi = p.imposter !== masum; return { ...b, cikti: !p.canli && !kazandi, zip: kazandi, sapka: p.imposter ? 'fotr' : kazandi ? 'tac' : null, alt: p.imposter ? kotu : 'masum', altR: p.imposter ? KIRMIZI : YESIL, saskin: !kazandi }; }
    if (!p.canli) return { ...b, sapka: p.imposter ? 'fotr' : null, alt: p.imposter ? kotu : 'masum', altR: p.imposter ? KIRMIZI : YESIL };
    if (sir) { const n = sir.indexOf(p.ad); return { ...b, alt: n === 0 ? 'başlar' : `${n + 1}.`, kart: 'tamam' }; }
    return { ...b, kart: 'tamam', aday: oy && o.adaylar ? o.adaylar.includes(i) : undefined, sec: S.secili === i || (S.esitlikModu && S.esitSecim.includes(i)) };
  });
  if (dagit) return { tema, kisiler, acik: kart && S.dagitim.acik != null ? { kim: `${S.dagitim.acik}`, ...kart } : null, tabela: { ust: `${S.dagitim.gorulen.length} / ${kisiler.length} baktı`, buyuk: 'Adına dokun', alt: 'kelimene bak' } };
  if (o.kazanan) return { tema, kisiler, konfeti: true, tabela: { ust: 'Oyun bitti', buyuk: masum ? 'Masumlar kazandı!' : `${kotu === 'ajan' ? 'Ajanlar' : 'İmposter\'lar'} kazandı!` } };
  if (sir) { const son = o.son == null ? null : o.oyuncular[o.son]; return { tema, kisiler, odak: `${o.oyuncular.findIndex((p) => p.ad === sir[0])}`, tabela: son ? { ust: `${son.ad} elendi`, buyuk: son.imposter ? `${kotu === 'ajan' ? 'Ajandı' : 'İmposter\'dı'}!` : 'Masumdu', alt: son.imposter ? `geriye ${o.oyuncular.filter((p) => p.canli && p.imposter).length} ${kotu} kaldı` : `${o.tur}. tur · tek kelime` } : { ust: `${o.tur}. tur`, buyuk: 'Sırayla tek kelime', alt: `${sir[0]} başlar` } }; }
  return { tema, kisiler, tabela: S.secili != null ? { ust: 'Emin misiniz?', buyuk: `${o.oyuncular[S.secili].ad} elensin mi?` } : kaldi(k, `${o.tur}. tur · oylama`, S.esitlikModu ? 'berabere kalanlara dokun' : 'en çok oyu alana dokun', !!o.adaylar) };
}

/** Suç Ortağı, tek telefon. kart: açık rol kartının yazısı; sn: gece sayacı. */
export function sucDurumu(S, { k = null, kart = null, sn = null, geceMetin = '' } = {}) {
  const tema = 'koy'; const o = S.oyun; if (!o || S.ekran === 'kurulum') return { tema, boy: 'kurulum', kisiler: kurulumKisi(S.taslak.adlar), tabela: null };
  const sonda = S.ekran === 'bitis' || S.ekran === 'ceza'; const masum = o.kazanan === 'masum'; const gunduz = S.ekran === 'gunduz' && o.bitis != null;
  const kisiler = o.oyuncular.map((p, i) => {
    const b = { id: `${i}`, renk: i, ad: p.ad, olu: !p.canli }; if (S.ekran === 'dagitim') return { ...b, kart: i === S.dagitim.sira ? 'bak' : 'tamam', alt: i < S.dagitim.sira ? 'baktı ✓' : '', altR: YESIL }; if (S.ekran === 'gece') return { ...b, uyku: true };
    if (sonda && o.kazanan) { const kotu = kotuMu(p.rol); const kazandi = kotu !== masum; return { ...b, olu: !p.canli && !kazandi, zip: kazandi, sapka: kotu ? 'maske' : kazandi ? 'tac' : null, alt: ROL_ADI[p.rol], altR: kotu ? KIRMIZI : YESIL }; }
    return { ...b, aday: gunduz && p.canli && o.adaylar ? o.adaylar.includes(i) : undefined, sec: S.secili === i || (S.esitlikModu && S.esitSecim.includes(i)) };
  });
  if (S.ekran === 'dagitim') { const p = o.oyuncular[S.dagitim.sira]; return { tema, kisiler, odak: `${S.dagitim.sira}`, acik: S.dagitim.acik && kart ? { kim: `${S.dagitim.sira}`, ...kart } : null, tabela: { ust: 'Telefonu ver', buyuk: p.ad, alt: 'kartına dokun' } }; }
  if (S.ekran === 'gece') return { tema, gece: true, kisiler, tabela: sn == null ? { buyuk: S.gece ? 'Günaydın!' : 'Gece' } : { ust: geceMetin, buyuk: `${sn}`, sayac: true } };
  if (sonda && o.kazanan) return { tema, kisiler, konfeti: true, tabela: S.ekran === 'ceza' && S.ceza?.secilen ? { ust: 'Ceza', buyuk: S.ceza.secilen } : { ust: S.ekran === 'ceza' ? 'Ceza zamanı' : 'Oyun bitti', buyuk: masum ? 'Masumlar kazandı!' : 'Kötüler kazandı!' } };
  if (!gunduz) return { tema, kisiler, tabela: S.sonOlen != null ? { ust: 'Rolü gizli', buyuk: `${o.oyuncular[S.sonOlen].ad} öldü` } : { ust: 'Gündüz', buyuk: `${kisiler.filter((x) => !x.olu).length} kişi kaldı` } };
  return { tema, kisiler, tabela: S.secili != null ? { ust: 'Emin misiniz?', buyuk: `${o.oyuncular[S.secili].ad} ölsün mü?` } : kaldi(k, `${o.tur}. tur`, S.esitlikModu ? 'berabere kalanlara dokun' : 'en çok oyu alana dokun', !!o.adaylar) };
}

const bastan = (ids, ben) => { const i = ids.indexOf(ben); return i > 0 ? [...ids.slice(i), ...ids.slice(0, i)] : ids; };
/**
 * Online masa (kelime oyunları ve Suç Ortağı). a: herkese açık durum; ben: bu telefonun üyesi, önde ortada oturur.
 * oylar yalnız "oy verdi" bilgisi ve kendi oyum için kullanılır.
 */
export function onlineDurum({ a, oda, ben, ad, oylar = {}, kart = null, kartVar = true, k = null, sirada = null, son = () => '', suc = false }) {
  const tema = suc ? 'koy' : a.mod === 'ajan' ? 'ajan' : 'garaj'; const kotuAd = suc ? 'kötü' : a.mod === 'ajan' ? 'ajan' : 'imposter'; const hepsi = Object.keys(a.canli); const s = a.faz === 'bitti' ? a.sonuc?.roller ?? {} : {}; const masum = a.kazanan === 'masum'; const alinan = {}; if (a.faz !== 'oylama') for (const x of Object.values(a.sonOy ?? {})) alinan[x] = (alinan[x] ?? 0) + 1;
  const kisiler = bastan(hepsi, ben).map((id) => {
    const canli = a.canli[id]; const b = { id, renk: hepsi.indexOf(id), ad: ad(id), foto: id, [suc ? 'olu' : 'cikti']: !canli, gri: canli && !oda.oyuncular?.[id] };
    if (a.faz === 'bitti' && s[id]) { const kotu = suc ? kotuMu(s[id].rol) : s[id].imposter; const kazandi = kotu !== masum; return { ...b, ad: s[id].ad ?? b.ad, gri: false, [suc ? 'olu' : 'cikti']: !canli && !kazandi, zip: kazandi, sapka: kotu ? (suc ? 'maske' : 'fotr') : kazandi ? 'tac' : null, alt: suc ? ROL_ADI[s[id].rol] : kotu ? kotuAd : 'masum', altR: kotu ? KIRMIZI : YESIL }; }
    if (!canli) return b; const kartli = { ...b, kart: id === ben && a.faz === 'kart' && !oda.hazir?.[id] ? 'bak' : 'tamam' };
    if (a.faz === 'kart') return { ...kartli, alt: oda.hazir?.[id] ? 'baktı ✓' : '', altR: YESIL };
    if (a.faz === 'oylama') return { ...kartli, aday: a.adaylar ? a.adaylar.includes(id) : undefined, sec: oylar[ben] === id, alt: oylar[id] ? 'oy verdi' : son(id), altR: oylar[id] ? YESIL : '#ffd23f', kol: !!oylar[id] };
    return { ...kartli, alt: alinan[id] ? `${alinan[id]} oy` : son(id) };
  });
  const acik = kart ? { kim: ben, ...kart } : null; const ortak = { tema, kisiler, acik }; const n = hepsi.filter((id) => a.canli[id]);
  if (a.faz === 'bitti') return { ...ortak, acik: null, konfeti: true, tabela: { ust: 'Oyun bitti', buyuk: masum ? 'Masumlar kazandı!' : `${suc ? 'Kötüler' : a.mod === 'ajan' ? 'Ajanlar' : 'İmposter\'lar'} kazandı!` } };
  if (a.faz === 'kart') { const h = n.filter((id) => oda.hazir?.[id]).length; return { ...ortak, tabela: { ust: `${h} / ${n.length} kişi baktı`, buyuk: kartVar && !oda.hazir?.[ben] ? 'Kartına dokun' : 'Bekleniyor' } }; }
  if (a.faz === 'oylama') return { ...ortak, tabela: kaldi(k, `${n.filter((id) => oylar[id]).length} / ${n.length} oy`, a.canli[ben] ? 'şüphelendiğine dokun' : '', !!a.adaylar) };
  if (a.faz === 'ipucu') return { ...ortak, odak: sirada, tabela: { ust: `${a.tur}. tur`, buyuk: sirada === ben ? 'Sıra sende!' : sirada ? `Sıra: ${ad(sirada).split(' ')[0]}` : 'Herkes söyledi', alt: 'tek kelime' } };
  const sonAd = a.son ? ad(a.son.id) : null; return { ...ortak, tabela: sonAd ? (suc ? { ust: 'Rolü gizli', buyuk: `${sonAd} öldü` } : { ust: `${sonAd} elendi`, buyuk: a.son.imposter ? `${a.mod === 'ajan' ? 'Ajandı' : 'İmposter\'dı'}!` : a.mod === 'ajan' ? 'Ajan değildi' : 'Masumdu' }) : { ust: `${a.tur}. tur`, buyuk: `${n.length} kişi kaldı` } };
}
