// Garaj Ligi — ekranlar: kulüp seçimi, Kulübüm, Taktik, Lig, Maç.
import { KULUPLER, LIG_N } from './kadro.js';
import { DIZILIS, yerler, yerGucu, etkin, yetenek, TARZ, CIZGI, MARKAJ, SERTLIK } from './motor.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, tamamla, FIKSTUR, puanDurumu, krallik, KULUP_BILGI, hedefYazi, enIyi, duzelt, oynar, HAFTA, macHakemi, menajerPuani, sahaEtkisi, rakibi } from './sezon.js';
import { sahneKur } from './uc/sahne3.js';
import { GERCEK } from './gercek.js';
import { ARMA, armaResmi, armaYedek } from './arma.js';
import { tanitimHtml, filmOynuyor } from './tanitim.js';
import { kupasi, kupaMaci, kupaSampiyonu, KUPA, KUPA_HAFTA, GECE_SAYISI, LIG_GECE, geceAdi, kazanan } from './kupa.js';
import { al, sat, teklif, istenen, deger, coinEkle, donem, enAzBedel, GIRIS, COIN_M, kadrosu } from './transfer.js';
import { firsatBul, firsatEngel, firsatTeklif, enAz } from './firsat.js';
import { sezonuKur, temizKarar, menajerler, GUN_SAYISI, LIG_ODUL, macOdulu, macOdulleri, MAC_ODUL, MAC_ODUL_AD, otoListe, listeEksigi } from './grup.js';
import { takvim } from './takvim.js';
import { provaKur } from './prova.js';
import { transferEkrani, kupaEkrani, kupaDurumu, para } from './ui-pazar.js';
import { fiksturEkrani } from './ui-fikstur.js';
import { OTO_ILK, otoUygula, otoPazar } from './oto.js';
import { otoDug, otoNot, otoDokun, elleYap, yardimciSerit, antrenmanEkrani } from './ui-oto.js';
import { anlat, buyuk, kisaAd } from './anlatim.js';
import { spikerKur } from './spiker.js';
import { tesisi } from './tesis.js';
import { haberler } from './haber.js';
import { coinKati } from '../../platform/onemli-gun.js';

const KAYIT = 'garaj-ligi-deneme-1'; const CUZDAN = 'garaj-ligi-deneme-coin'; const ILK_COIN = 2500;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const acikMi = (h) => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150; };
const yazi = (h) => (acikMi(h) ? '#141210' : '#fff');
/** Ligin 3B logosu ana sayfada çizilir, köprüden resim olarak gelir. */
const ligLogo = () => { const r = window.parent?.garajLig?.logo; return r ? `<img class="lig-logo" src="${r}" alt="">` : `<svg class="arma orta" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#fff"/><path d="M8 29V16L20 9l12 7v13h-5V19H13v10zM16 23h8m-8 5h8" fill="#2a244f" stroke="#2a244f" stroke-width="2" stroke-linejoin="round"/></svg>`; };
const arma = (k, s = '') => { const { id, renk: [a, b], kisa } = KULUPLER[k]; if (ARMA[id]) return `<picture class="arma logo ${s}" aria-hidden="true">${armaResmi(KULUPLER[k])}</picture>`; return `<svg class="arma ${s}" viewBox="0 0 48 54" aria-hidden="true"><path d="M3 5Q24-2 45 5V29Q45 45 24 53 3 45 3 29Z" fill="${a}"/><path d="M24 1.6Q35 1.6 45 5V29Q45 45 24 53Z" fill="${b}"/><path d="M3 5Q24-2 45 5V29Q45 45 24 53 3 45 3 29Z" fill="none" stroke="#141210" stroke-width="2"/><rect x="0" y="17" width="48" height="17" rx="4" fill="#141210"/><text x="24" y="30" text-anchor="middle" font-size="${kisa.length > 3 ? 12.5 : 14}" font-weight="800" fill="#fff">${kisa}</text></svg>`; };
const MEVKI = { K: 'Kaleci', D: 'Defans', DO: 'Defans / orta saha', DF: 'Bek / kanat', O: 'Orta saha', OF: 'Kanat / forvet', F: 'Forvet' };
const YER = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' };

export function kurOyun(kok, { ortam = null } = {}) {
  let g = ortam; let otoYeni = false; let sonVitrin = null; let secL = []; let izlenen = -1; // g: grup sezonunun bağlantısı (Garaj'da canlı, denemede prova); yoksa tek başına oynanır
  let s = null; let sekme = 'kulup'; let secili = null; let canli = null; let secKulup = null; let mesaj = ''; let kayitVar = true; let krl = 'gol'; let lig1 = 'puan'; let kp1 = 'sl'; let tr1 = 'firsat'; let tk1 = 'plan'; let trKulup = null; let fxKulup = null; let soru = null; let onceki = null; let sezonNo = 1; let coin = ILK_COIN; let on1 = 'oyun'; let yeniSahne = true; let gazete = false; let foto = null; let uc; try { uc = /[?&]2b\b/.test(location.search) ? null : sahneKur(); } catch { uc = null; }
  try { s = JSON.parse(localStorage.getItem(KAYIT)); s = tamamla(s); } catch { s = null; }
  try { const c = JSON.parse(localStorage.getItem(CUZDAN)); if (Number.isFinite(c?.coin)) { coin = c.coin; onceki = c.onceki ?? null; sezonNo = c.no ?? 1; } } catch { /* ilk açılış */ }
  const cuzdanYaz = () => { try { localStorage.setItem(CUZDAN, JSON.stringify({ coin, onceki, no: sezonNo })); } catch { /* yok say */ } };
  const sakla = () => { if (g) { if (s && s.kulup >= 0) g.kararYaz({ t: s.taktik, on: s.on, c: s.calisma, o: s.oto, e: s.elle }); return; } try { localStorage.setItem(KAYIT, JSON.stringify(s)); kayitVar = true; } catch { kayitVar = false; } };
  const ben = () => KULUPLER[s.kulup]; const D = () => s.durum[s.kulup];
  /** Otodaki kararları şu anki duruma göre yeniden verir; elle seçilenlere dokunmaz. */
  const hazirla = () => { s.oto ??= ''; s.elle ??= ''; s.calisma ??= 'denge'; otoUygula(s, s.kulup, s, s.elle); };
  /** Menajer bir kararı kendisi değiştirdi: h, otodaki harfleri. */
  const elle = (...h) => { h.forEach((x) => elleYap(s, x)); hazirla(); sakla(); };
  const bitti = () => s.hafta >= HAFTA;
  /** Grup sezonunu kayıtlardan yeniden kurar. */
  const yenile = () => { if (g.ekran?.()) { s = null; return; } if (g.secimAcik()) { s = null; return; } const n = g.gun(); s = sezonuKur(g.L(), n, g.ben); coin = g.coin(s); if (s.kulup < 0) { sekme = 'lig'; return; } const v = temizKarar(g.L().karar?.[n]?.[g.ben], s.kulup); if (v) { s.taktik = v.taktik; s.on = v.on; s.calisma = v.calisma; s.oto = v.oto; s.elle = v.elle; } hazirla(); };
  const menAd = (k) => (g && s.menajer?.[k] ? g.ad(s.menajer[k].u) : '');
  const kadrom = () => ben().oyuncular.filter((o) => !o.gitti);
  /** Sezon bitince ödüller bir kez yazılır: lig ve kupa şampiyonluğu. */
  const oduller = () => { const l = []; const yer = puanDurumu(s.sonuc).findIndex((x) => x.k === s.kulup); if (yer < 3) l.push([['Süper Lig şampiyonluğu', 'Süper Lig ikinciliği', 'Süper Lig üçüncülüğü'][yer], LIG_ODUL[yer]]); const c = kupasi(s.kupa, s.kulup); if (c && kupaSampiyonu(s.kupa[c]) === s.kulup) l.push([`${KUPA[c].ad} şampiyonluğu`, KUPA[c].coin]); return l; };
  const sezonSonu = () => { if (g || !bitti() || s.odendi) return; s.odendi = 1; coin += oduller().reduce((t, x) => t + x[1], 0); onceki = puanDurumu(s.sonuc).map((x) => x.k); sezonNo = s.no + 1; cuzdanYaz(); };
  const benimMac = (h) => FIKSTUR[h].find((m) => m.e === s.kulup || m.d === s.kulup);

  // ---------- Kulüp seçimi ----------
  /** 18 arma halkası: dokununca kulüp seçilir, ortada o kulübün futbolcusu durur. */
  const halka = (k) => `<div class="halka"><div class="orta3">${uc ? '<div class="uc-yer" data-uc="vitrin"></div>' : ''}</div>${KULUPLER.slice(0, LIG_N).map((x, i) => { const a = (i / LIG_N) * Math.PI * 2 - Math.PI / 2; return `<button id="r-${i}" data-kulup="${i}" data-halka="1" aria-label="${x.ad}" aria-pressed="${i === k}" style="left:${(50 + Math.cos(a) * 42).toFixed(2)}%;top:${(50 + Math.sin(a) * 42).toFixed(2)}%">${arma(i)}</button>`; }).join('')}</div><div class="secili" aria-live="polite">${arma(k, 'orta')}<b>${KULUPLER[k].ad}</b><span>Hedef: ${hedefYazi(KULUP_BILGI[k].hedef)}</span><strong>${KULUP_BILGI[k].guc}<small>güç</small></strong></div>`;
  const kupaAdi = (k) => { if (onceki) { const n = onceki.indexOf(k); return n < 4 ? KUPA.sl.ad : n < 6 ? KUPA.al.ad : n < 8 ? KUPA.kl.ad : ''; } return { gs: KUPA.sl.ad, fb: KUPA.sl.ad, bjk: KUPA.al.ad, ts: KUPA.kl.ad }[KULUPLER[k].id] ?? ''; };
  function secim() {
    const l = KULUP_BILGI.map((_, i) => i).sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira);
    return `<section class="secim"><div class="sec ust3"><button aria-pressed="true">Tek başına</button><button data-is="prova" id="prova" aria-pressed="false">Grup provası</button></div><h2>Kulübünü seç</h2><p>Güçlü kulüpten daha çok şey beklenir. Sıralar gerçek Süper Lig'den, ${GERCEK.hafta}. hafta sonu.</p><p class="bilgi">Sezona giriş ${GIRIS} coin. Denemede ${coin.toLocaleString('tr-TR')} oyun coinin var; Garaj’daki bakiyene dokunmaz.${onceki ? ` Bu ${sezonNo}. sezon, kupa hakları geçen sezonun sıralamasından geliyor.` : ''}</p>${halka(secKulup ?? l[0])}
      <div class="kulupler">${l.map((k) => `<button class="kulup" id="k-${k}" data-kulup="${k}" aria-pressed="${secKulup === k}">${arma(k)}<span><b>${KULUPLER[k].ad}</b><small>Gerçekte ${GERCEK.puan[KULUPLER[k].id][0]}. sırada, ${GERCEK.puan[KULUPLER[k].id][2]} puan${kupaAdi(k) ? ` · ${kupaAdi(k)}` : ''}</small></span><strong>${KULUP_BILGI[k].guc}<small>güç</small></strong></button>`).join('')}</div>
      ${secKulup !== null ? `<div class="altbar"><button class="ana" data-is="basla">${KULUPLER[secKulup].ad} ile başla (${GIRIS} coin)</button></div>` : ''}</section>`;
  }

  /** Kulüpleri tanımayan için: tek dokunuşla garanti liste. 3B'de listenin başındaki kulübün futbolcusu durur. */
  function otoPanel(yer, l) {
    if (!yer) return ''; const eksik = listeEksigi(yer, secL); const garanti = yer <= LIG_N;
    const yazi = !secL.length ? `Kulüpleri tanımıyor musun? Tek dokunuşla sana ${Math.min(yer, LIG_N)} kulüplük liste hazırlanır${garanti ? ', biri kesin senin olur' : ''}.` : eksik ? `${secL.length} kulüp seçtin. ${eksik} kulüp daha seçersen ${garanti ? 'listenden biri kesin senin olur' : 'listen tamamlanır'}.` : garanti ? `Takımın garanti: listendeki ${secL.length} kulüpten biri kesin senin.` : 'Listen tamam: bütün kulüpler sırada.';
    return `<div class="oto${eksik ? '' : ' tamam'}">${uc ? `<div class="oto-uc"><div class="uc-yer" data-uc="vitrin" data-k="${secL[0] ?? l[0]}"></div></div>` : ''}<div class="oto-yan"><p role="status">${yazi}</p>${eksik ? `<button class="ana" data-is="oto" id="oto">${secL.length ? 'Kalanını otomatik seç' : 'Hepsini otomatik seç'}</button>` : ''}${secL.length ? '<button data-is="listesil" id="listesil">Listeyi temizle</button>' : ''}</div></div>`;
  }
  /** Grup sezonu: seçim sırası ve kulüp tercih listesi. */
  function grupSecim() {
    const l = KULUP_BILGI.map((_, i) => i).sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira); const sr = g.sirali(); const yer = sr.findIndex((x) => x.u === g.ben) + 1;
    return `<section class="secim">${g.prova ? '<div class="sec ust3"><button data-is="tek" id="tek" aria-pressed="false">Tek başına</button><button aria-pressed="true">Grup provası</button></div>' : ''}<h2>${yer ? `Seçimde ${yer}. sıradasın` : 'Kulüp seçimi'}</h2><p>Kulüplere istediğin sırayla dokun. Sıran gelince listendeki ilk boş kulüp senin olur, hiçbiri kalmadıysa kalanların en güçlüsünü alırsın.</p>${g.prova ? '<p class="bilgi">Bu bir prova: 16 arkadaşın hayalî, saati sen ilerletirsin. Gerçek grup sezonu Garaj’da oynanacak.</p>' : `<p class="bilgi">${g.listem().length ? 'Listen kayıtlı, kapanana kadar değiştirebilirsin.' : `${g.giris() ? `Katılım ${g.giris()} coin.` : 'İlk sezona katılım ücretsiz.'} Liste göndermeyen bu sezon oynamaz.`} Listeler ${g.secimBitis()} kapanır, ilk maç ${g.ilkMac()}.</p>`}
      ${otoPanel(yer, l)}<div class="kulupler${otoYeni ? ' yeni' : ''}">${l.map((k) => { const n = secL.indexOf(k) + 1; return `<button class="kulup" id="gk-${k}" data-tercih="${k}" aria-pressed="${n > 0}" style="--n:${n}">${arma(k)}<span><b>${KULUPLER[k].ad}</b><small>Hedef: ${hedefYazi(KULUP_BILGI[k].hedef)}, güç ${KULUP_BILGI[k].guc}</small></span><strong>${n || ''}</strong></button>`; }).join('')}</div>
      <h3>Seçim sırası</h3><p class="aciklama">Garaj’daki Sıralama’nın oyun puanına göre. Sezon açılınca kilitlendi.</p><ol class="kral">${sr.map((x) => `<li class="${x.u === g.ben ? 'ben' : ''}"><span>${esc(g.ad(x.u))}${g.katilan?.().includes(x.u) ? ' <small>listesini gönderdi</small>' : ''}</span><b>${x.puan.toLocaleString('tr-TR')} puan</b></li>`).join('')}</ol>
      ${g.prova ? '' : tanitimHtml()}
      ${secL.length ? `<div class="altbar"><button class="ana" data-is="tercih">${!g.prova && g.katilan().includes(g.ben) ? 'Listemi güncelle' : `Listemi gönder (${g.giris() ? `${g.giris()} coin` : 'ücretsiz'})`}</button></div>` : ''}</section>`;
  }
  const menajerTablo = () => { const l = menajerler(s); return `<h2>Menajerler</h2><p class="aciklama">Hedefini tutturan 100 puan alır; hedefin üstündeki her sıra 10 puan ekler. Sezon sonunda ilk sıradaki, sezonun menajeri olur.</p><ol class="kral">${l.map((x) => `<li class="${x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${esc(g.ad(x.u))} <small>${KULUPLER[x.k].ad}, ${x.sira}. sırada</small></span><b>${x.puan}</b></li>`).join('')}</ol>`; };

  // ---------- Saha ----------
  const forma = (i, sIx, yer) => {
    if (i === null) return `<button class="forma bos" data-yer="${sIx}"><i>+</i><b>Boş</b></button>`;
    const o = ben().oyuncular[i]; const d = D()[i]; const g = Math.round(yerGucu(o, yer)); const [a, b] = ben().renk; const zem = yer === 'K' ? '#2b2b2b' : a; const kn = Math.round(d.kond);
    return `<button class="forma" id="f-${sIx}" data-yer="${sIx}" aria-pressed="${secili === sIx}" aria-label="${esc(o.ad)}, ${YER[yer]}, güç ${g}, kondisyon ${kn}"><i style="background:${zem};color:${yazi(zem)};border-color:${yer === 'K' ? '#fff' : b}">${o.no}</i><b>${esc(kisaAd(o.ad))}</b><span class="${g < o.guc - 4 ? 'kotu' : ''}">${g}</span><u class="${kn < 70 ? 'az' : kn < 84 ? 'orta' : ''}"><s style="width:${kn}%"></s></u></button>`;
  };
  const kisi3 = (ix, ic, ad, ek = '') => `<button class="k3" id="f-${ix}" data-k3="${ix}" ${ek} aria-label="${esc(ad)}">${ic}</button>`;
  const cip = (o, sag, u = '') => `<b><i>${o.no}</i>${esc(kisaAd(o.ad))}</b><span class="${sag.c ?? ''}">${sag.y}</span>${u}`;
  function saha() {
    if (uc) { const yer = yerler(s.taktik.dizilis); return `<div class="saha3"><div class="uc-yer" data-uc="kadro"></div>${s.on.map((i, ix) => { const ek = `data-yer="${ix}" aria-pressed="${secili === ix}"`; if (i === null) return kisi3(ix, '<b>Boş yer</b>', `Boş yer, ${YER[yer[ix]]}`, ek); const o = ben().oyuncular[i]; const g = Math.round(yerGucu(o, yer[ix])); const kn = Math.round(D()[i].kond); return kisi3(ix, cip(o, { y: g, c: g < o.guc - 4 ? 'kotu' : '' }, `<u class="${kn < 70 ? 'az' : kn < 84 ? 'orta' : ''}"><s style="width:${kn}%"></s></u>`), `${o.ad}, ${YER[yer[ix]]}, güç ${g}, kondisyon ${kn}`, ek); }).join('')}</div>`; }
    const yer = yerler(s.taktik.dizilis); let n = 1; const hat = DIZILIS[s.taktik.dizilis].map(([, k]) => { const x = []; for (let j = 0; j < k; j++) x.push(n++); return x; });
    return `<div class="saha"><svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".6"><rect x="3" y="2" width="94" height="116"/><path d="M3 60H97M28 2V18H72V2M28 118V102H72V118M40 2V8H60V2M40 118V112H60V118"/><ellipse cx="50" cy="60" rx="13" ry="11"/></g></svg>
      ${[...hat].reverse().map((h) => `<div class="hat">${h.map((ix) => forma(s.on[ix], ix, yer[ix])).join('')}</div>`).join('')}<div class="hat">${forma(s.on[0], 0, 'K')}</div></div>`;
  }
  const rozet = (d) => (d.sakat ? `<em class="kirmizi">Sakat, ${d.sakat} maç</em>` : d.ceza ? `<em class="kirmizi">Cezalı, ${d.ceza} maç</em>` : d.sari % 4 === 3 ? '<em>Sarı kart sınırında</em>' : '');
  const satir = (o, yer, sIx) => { const d = D()[o.i]; const y = yetenek(o); const g = yer ? Math.round(yerGucu(o, yer)) : o.guc; const on = s.on.includes(o.i);
    return `<button class="oyuncu" id="o-${o.i}" data-oyuncu="${o.i}" ${yer && !oynar(d) ? 'disabled' : ''} ${yer && s.on[sIx] === o.i ? 'aria-current="true"' : ''}><span class="no">${o.no}</span><span class="ad"><b>${esc(o.ad)}</b><small>${MEVKI[o.mv]}${o.yas ? `, ${o.yas} yaş` : ''}${on && yer && s.on[sIx] !== o.i ? ' · ilk 11’de' : ''}</small>${o.form > 0 ? '<em>Gerçekte formda</em> ' : ''}${rozet(d)}</span><span class="kon"><small>Kondisyon</small>${Math.round(d.kond)}</span><span class="gc ${yer && g < o.guc - 4 ? 'kotu' : ''}" title="${y.h === null ? '' : `Hücum ${y.h}, savunma ${y.s}`}">${g}</span></button>`; };

  function kulup() {
    const yer = yerler(s.taktik.dizilis); const t = puanDurumu(s.sonuc); const sira = t.findIndex((x) => x.k === s.kulup) + 1; const uygunsuz = s.on.filter((i) => i === null || !oynar(D()[i])).length;
    const alt = secili !== null
      ? `<div class="secpan"><div class="bas"><h3>${YER[yer[secili]]} seç</h3><button data-is="kapat">Kapat</button></div>${kadrom().sort((a, b) => oynar(D()[b.i]) - oynar(D()[a.i]) || yerGucu(b, yer[secili]) - (100 - D()[b.i].kond) * 0.2 - yerGucu(a, yer[secili]) + (100 - D()[a.i].kond) * 0.2).map((o) => satir(o, yer[secili], secili)).join('')}</div>`
      : `<div class="bas"><h3>Bütün kadro</h3><span>${kadrom().length} oyuncu</span></div>${['K', 'D', 'O', 'F'].map((m) => `<h4>${YER[m]}</h4>${kadrom().filter((o) => o.mv[0] === m).sort((a, b) => b.guc - a.guc).map((o) => satir(o)).join('')}`).join('')}`;
    return `<section>${sicak()}${yardimciSerit(s)}${teklifNot()}<div class="ozet"><div><small>Sıra</small><b>${s.hafta ? `${sira}.` : '–'}</b></div><div><small>Hedef</small><b>${hedefYazi(KULUP_BILGI[s.kulup].hedef)}</b></div><div><small>Bugünkü güç</small><b>${Math.round(s.on.reduce((a, i, ix) => a + (i === null ? 40 : etkin({ o: ben().oyuncular[i], yer: yer[ix], ...D()[i] })), 0) / 11)}</b></div></div>
      ${uygunsuz ? `<p class="uyari" role="status">${uygunsuz} oyuncun oynayamıyor. Değiştirmezsen maçta yerini yardımcı antrenör doldurur.</p>` : ''}${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${s.firsat.l.filter((x) => x.alici !== s.kulup && x.teklif.some(([b]) => b === s.kulup)).map((x) => `<p class="uyari" role="status">${esc(KULUPLER[x.k].oyuncular[x.i].ad)} için teklifin geçildi, fiyat ${para(x.p)}. Transfer sekmesinden yükseltebilirsin.</p>`).join('')}${donem(s) >= 0 && !s.hafta && !mesaj ? '<p class="bilgi">Transfer dönemi açık. Kasandaki parayla Transfer sekmesinden oyuncu alabilirsin.</p>' : ''}
      <div class="ikili"><div><div class="saha-ust"><label for="dizilis">Diziliş</label><select id="dizilis">${Object.keys(DIZILIS).map((d) => `<option ${d === s.taktik.dizilis ? 'selected' : ''}>${d}</option>`).join('')}</select>${otoDug(s, 'd')}</div>${otoNot(s, 'd')}<div class="saha-ust"><span>İlk 11</span>${otoDug(s, 'k')}${s.oto.includes('k') && !s.elle.includes('k') ? '' : '<button data-is="yardimci">En iyi 11’i kur</button>'}</div>${otoNot(s, 'k')}${saha()}<p class="ipucu">Değiştirmek için sahadaki oyuncuya dokun. Yeşil çubuk kondisyondur; yorgun oyuncu daha güçsüz oynar.</p></div><div class="liste">${alt}</div></div></section>`;
  }

  const benimTeklif = () => (g && donem(s) >= 0 ? s.teklif.filter((t) => t.k === s.kulup).length : 0);
  const teklifNot = () => { const n = benimTeklif(); return n ? `<p class="uyari" role="status">Arkadaşlarından ${n} oyuncu teklifi var. ${s.oto.includes('y') ? 'Cevap vermezsen maç saatinde oto cevaplar.' : 'Transfer sekmesinde, Sat bölümünde cevapla.'}</p>` : ''; };

  // ---------- Taktik ----------
  const grup = (ad, alan, l, h) => `<fieldset><legend>${ad}${h ? otoDug(s, h) : ''}</legend>${h ? otoNot(s, h) : ''}<div class="sec">${Object.entries(l).map(([k, v]) => `<button data-t="${alan}" data-v="${k}" id="t-${alan}-${k}" aria-pressed="${s.taktik[alan] === k}">${v.ad ?? v}</button>`).join('')}</div></fieldset>`;
  /** Rakibin herkesin gördüğü son maçındaki planı: karşı hamle buna göre kurulur. */
  const rakipPlani = () => { const r = bitti() ? null : rakibi(s, s.kulup); if (r === null) return '<p>Her taktiğin iyi ve kötü geldiği bir rakip var. Bugün maçın yok.</p>'; const t = s.sonT?.[r]; const o = (v) => (v < 40 ? 'düşük' : v > 60 ? 'yüksek' : 'orta'); return `<div class="rakip-plan">${arma(r, 'orta')}<p><b>Bugünkü rakip: ${KULUPLER[r].ad}</b><span>${t ? `Son maçında ${t.dizilis} ve ${TARZ[t.tarz].ad.toLocaleLowerCase('tr')} oynadı. Savunması ${CIZGI[t.cizgi].toLocaleLowerCase('tr')}, baskısı ${o(t.baski)}, temposu ${o(t.tempo)}.` : 'Henüz maç oynamadı, planı bilinmiyor.'}</span></p></div>`; };
  const NOT = { cizgi: { geri: 'Daha az pozisyon verirsin, daha az gol bulursun. Uzaktan şuta açıksın.', orta: 'Dengeli savunma.', on: 'Rakibi ofsayta düşürür, ama kontraya açıksın.' }, markaj: { alan: 'Dengeli; oyuncular bölgesini korur.', adam: 'Pas oyununu ve uzaktan şutu bozar, kanatlara yer açar. Kart biraz artar.' }, sertlik: { yumusak: 'Az kart, ama rakip daha rahat oynar.', normal: 'Dengeli mücadele.', sert: 'Rakibi bozar; senin kartların ve rakibin sakatlıkları artar.' } };
  const surgu = (alan, ad, az, cok) => `<div class="surgu"><label for="${alan}">${ad}</label><input type="range" id="${alan}" min="0" max="100" step="5" value="${s.taktik[alan]}"><div><span>${az}</span><b id="${alan}-d">${s.taktik[alan]}</b><span>${cok}</span></div></div>`;
  const as11Kond = () => { const l = s.on.filter((i) => i !== null); return l.reduce((t, i) => t + D()[i].kond, 0) / (l.length || 1); };
  function taktik() {
    const ust = `<div class="sec ust3">${[['plan', 'Maç planı'], ['antrenman', 'Antrenman']].map(([v, ad]) => `<button data-tk1="${v}" id="tk1-${v}" aria-pressed="${tk1 === v}">${ad}</button>`).join('')}</div>`;
    if (tk1 === 'antrenman') return `<section class="taktik">${ust}${bitti() ? '<h2>Antrenman</h2><p>Sezon bitti, oyuncular tatilde.</p>' : antrenmanEkrani(s, { kond: as11Kond(), tesis: esc(tesisi(ben()).tesis), uc: !!uc })}</section>`;
    return `<section class="taktik">${ust}<h2>Maç planı</h2>${rakipPlani()}<div class="tkt"><div>${grup('Oyun tarzı', 'tarz', TARZ, 't')}<p class="aciklama">${TARZ[s.taktik.tarz].not}</p>
      <div class="oto-bas"><b>Baskı ve tempo</b>${otoDug(s, 'b')}</div>${otoNot(s, 'b')}${surgu('baski', 'Baskı', 'Bekle', 'Sürekli bas')}${surgu('tempo', 'Tempo', 'Sakin', 'Hızlı')}<p class="aciklama">Yüksek baskı ve tempo oyuncuları daha çok yorar, iki takıma da daha çok pozisyon getirir.</p></div>
      <div><div class="oto-bas"><b>Savunma</b>${otoDug(s, 's')}</div>${otoNot(s, 's')}${grup('Savunma çizgisi', 'cizgi', CIZGI)}<p class="aciklama">${NOT.cizgi[s.taktik.cizgi]}</p>${grup('Markaj', 'markaj', MARKAJ)}<p class="aciklama">${NOT.markaj[s.taktik.markaj]}</p>${grup('Mücadele', 'sertlik', SERTLIK)}<p class="aciklama">${NOT.sertlik[s.taktik.sertlik]}</p></div></div></section>`;
  }

  // ---------- Lig ----------
  const skorSatir = ([e, d, x, y]) => `<li class="${e === s.kulup || d === s.kulup ? 'ben' : ''}"><span>${KULUPLER[e].ad}</span><b>${x} - ${y}</b><span>${KULUPLER[d].ad}</span></li>`;
  function puan() {
    const t = puanDurumu(s.sonuc); const kr = krallik(s, krl);
    return `<h2>${s.hafta ? `${s.hafta}. hafta sonunda` : 'Sezon başlıyor'}</h2><div class="ligiki"><div><table><thead><tr><th></th><th class="sol">Kulüp</th><th>O</th><th>Av</th><th>P</th><th class="frm">Son 5</th></tr></thead><tbody>${t.map((x, i) => `<tr class="${x.k === s.kulup ? 'ben' : ''}"><td>${i + 1}</td><td class="sol"><span>${arma(x.k, 'mini')}<span class="kad">${KULUPLER[x.k].ad}${menAd(x.k) ? `<small>${esc(menAd(x.k))}</small>` : ''}</span></span></td><td>${x.o}</td><td>${x.av > 0 ? '+' : ''}${x.av}</td><td><b>${x.p}</b></td><td class="frm">${x.form.slice(-5).map((f) => `<i class="${f}">${f}</i>`).join('')}</td></tr>`).join('')}</tbody></table></div>
      <div>${s.sonuc.length ? `<h3>${s.hafta}. hafta sonuçları</h3><ul class="skorlar">${s.sonuc.at(-1).map(skorSatir).join('')}</ul>` : ''}
      ${bitti() ? '' : `<h3>${s.hafta + 1}. hafta</h3><ul class="skorlar">${FIKSTUR[s.hafta].map((m) => `<li class="${m.e === s.kulup || m.d === s.kulup ? 'ben' : ''}"><span>${KULUPLER[m.e].ad}</span><b>–</b><span>${KULUPLER[m.d].ad}</span></li>`).join('')}</ul>`}
      <h3>Krallık</h3><div class="sec"><button data-krl="gol" id="krl-gol" aria-pressed="${krl === 'gol'}">Gol</button><button data-krl="asist" id="krl-asist" aria-pressed="${krl === 'asist'}">Asist</button></div>${kr.length ? `<ol class="kral">${kr.map((x) => `<li class="${x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${esc(KULUPLER[x.k].oyuncular[x.i].ad)}</span><b>${x.n}</b></li>`).join('')}</ol>` : '<p class="aciklama">İlk maçtan sonra dolar.</p>'}</div></div>`;
  }

  function lig() { return `<section class="lig"><div class="sec ust3">${[['puan', 'Süper Lig'], ['fikstur', 'Fikstür'], ['haber', 'Haberler'], ['kupa', 'Kupalar'], ['onbir', 'Haftanın 11’i'], ...(g ? [['menajer', 'Menajerler']] : [])].map(([v, ad]) => `<button data-lig1="${v}" id="lig1-${v}" aria-pressed="${lig1 === v}">${ad}</button>`).join('')}</div>${lig1 === 'puan' ? puan() : lig1 === 'fikstur' ? fiksturEkrani(s, fxKulup ?? (s.kulup < 0 ? 0 : s.kulup), { arma, esc, stat3, statSatir, tarih: gunTarih }) : lig1 === 'haber' ? `<h2>Haberler</h2>${haberListe()}` : lig1 === 'kupa' ? `<h2>Avrupa kupaları</h2>${kupaEkrani(s, kp1, arma)}` : lig1 === 'menajer' && g ? menajerTablo() : onbir()}</section>`; }
  const transfer = () => transferEkrani(s, { esc, arma, coin, grup: g, tr1, kulupSec: trKulup, soru, mesaj: mesaj === 'menu' ? '' : mesaj });

  // ---------- Haftanın 11'i ----------
  const onbirL = () => (on1 === 'gercek' ? GERCEK.onbir.map(([t, no, p]) => { const k = KULUPLER.findIndex((x) => x.id === t); return { k, o: KULUPLER[k].oyuncular.find((x) => x.no === no), p }; }) : (s.onbir ?? []).map(([k, i, p]) => ({ k, o: KULUPLER[k].oyuncular[i], p })));
  function onbir() {
    const l = onbirL(); const yildiz = [...l].sort((a, b) => b.p - a.p)[0]; const ger = on1 === 'gercek'; const ben_ = l.filter((x) => x.k === s.kulup).length; const Y = ['K', 'D', 'D', 'D', 'D', 'O', 'O', 'O', 'O', 'F', 'F'];
    return `<div class="onbir"><h2>Haftanın 11’i</h2><div class="sec"><button data-on1="oyun" id="on1-oyun" aria-pressed="${!ger}">Senin ligin</button><button data-on1="gercek" id="on1-gercek" aria-pressed="${ger}">Gerçek lig</button></div>
      <p class="aciklama">${ger ? `Gerçek ${GERCEK.hafta}. haftanın en yüksek puanlıları, 18 kulübün hepsinden.` : l.length ? `${s.hafta}. haftanın en yüksek puanlıları. Seçilen oyuncunun morali artar${ben_ ? `; bu hafta ${ben_} oyuncun listede.` : '.'}` : 'İlk haftayı oynayınca burada en iyi 11 kurulur.'}</p>
      ${l.length ? `<div class="ikili"><div>${uc ? `<div class="saha3"><div class="uc-yer" data-uc="onbir"></div>${l.map((x, i) => kisi3(i, cip(x.o, { y: x.p }), `${x.o.ad}, ${KULUPLER[x.k].ad}, puan ${x.p}`, 'disabled')).join('')}</div>` : ''}</div><div><div class="yildiz">${arma(yildiz.k, 'iri')}<div><small>Haftanın yıldızı</small><b>${esc(yildiz.o.ad)}</b></div><strong>${yildiz.p}</strong></div><ol class="kral">${l.map((x, i) => `<li class="${!ger && x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${esc(x.o.ad)} <small>${YER[Y[i]]}</small></span><b>${x.p}</b></li>`).join('')}</ol></div></div>` : ''}</div>`;
  }

  // ---------- Maç ödülü ----------
  const coinYaz = (n) => n.toLocaleString('tr-TR');
  /** Kendi ekseninde dönen 3B coin: üst üste dizilmiş diskler kalınlığını verir. */
  const COIN3 = `<span class="coin3" aria-hidden="true">${[-3, -2, -1, 0, 1, 2, 3].map((z) => `<i style="transform:translateZ(${z}px)"></i>`).join('')}</span>`;
  /** Son maçın ödülü; canlı sezonda coinin hesaba geçip geçmediğini de söyler. */
  const macOdulHtml = (m) => { const o = macOdulu(m, s.kulup); const canliLig = g && !g.prova; const gun = canliLig ? takvim(s, s.kulup).filter((x) => x.skor).at(-1)?.gun : null; const kat = canliLig && gun != null ? coinKati(g.gunSaati(gun)) : 1; return `<div class="mac-odul ${o.tur}">${COIN3}<div><b>+${coinYaz(o.n * kat)} Sevap Coin</b><span>${m.kupa ? `${KUPA[m.kupa].ad}, ${MAC_ODUL_AD[o.tur].toLocaleLowerCase('tr')}` : MAC_ODUL_AD[o.tur]} ödülü${kat > 1 ? ', özel günde iki kat' : ''}.${canliLig ? (g.macOdendi(gun) ? ' Hesabına geçti.' : ' Yönetici Garaj’a girince hesabına geçer.') : ''}</span></div></div>`; };
  const odulNot = (c) => `<div class="mac-odul not">${COIN3}<div><b>${c ? `${KUPA[c].ad} ödülü` : 'Maç ödülü'}</b><span>${((o) => `Galibiyet ${coinYaz(o.g)}, beraberlik ${coinYaz(o.b)}, yenilgi ${coinYaz(o.m)} coin.`)(MAC_ODUL[c ?? 'lig'])}</span></div></div>`;
  const sezonMacCoini = () => (g ? macOdulleri(s).filter((x) => x.k === s.kulup) : takvim(s, s.kulup).filter((m) => m.skor).map((m) => macOdulu(m, s.kulup))).reduce((t, x) => t + x.n, 0);

  // ---------- Maç ----------
  const spiker = spikerKur(); addEventListener('pagehide', spiker.sus); document.addEventListener('visibilitychange', () => { if (document.hidden) spiker.sus(); });
  const spikerDug = () => (spiker.var() ? `<button data-is="spiker" aria-pressed="${spiker.acik()}">Spiker</button>` : '');
  const statAd = (k) => tesisi(KULUPLER[k]).stat;
  /** Grup sezonunda maç gününün tarihi; tek başına oyunda takvim yoktur. */
  const gunTarih = (n) => (g?.gunSaati ? new Date(g.gunSaati(n)).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'short', weekday: 'short' }) : '');
  const stat3 = (m) => (uc ? `<div class="stat3"><div class="uc-yer" data-uc="stat" data-e="${m.e}" data-d="${m.d}" data-c="${m.c ?? m.kupa ?? ''}"></div></div>` : '');
  const statSatir = (k) => { const x = tesisi(KULUPLER[k]); return `<p class="stat-ad">${esc(x.uzun ? `${x.stat}, ${x.uzun}` : x.stat)}${x.sehir ? `<small>${x.sehir}, ${x.kap.toLocaleString('tr-TR')} kişilik</small>` : ''}</p>`; };
  const yer3 = () => { const c = canli; const k = [c.m.e, c.m.d]; return `<section class="macta mac3"><div class="ekran"><div class="uc-yer" data-uc="mac"></div><div class="tv"><span>${arma(k[0], 'mini')}<b>${KULUPLER[k[0]].kisa}</b></span><strong id="tv-skor" aria-live="polite">${c.sk.join(' - ')}</strong><span><b>${KULUPLER[k[1]].kisa}</b>${arma(k[1], 'mini')}</span><time id="tv-dk">20.30</time></div><div id="acilis" class="acilis"><b>${esc(tesisi(KULUPLER[k[0]]).stat)}</b><span>${esc([tesisi(KULUPLER[k[0]]).sehir, `${tesisi(KULUPLER[k[0]]).kap.toLocaleString('tr-TR')} kişilik`].filter(Boolean).join(', '))}</span></div><div id="ad3" class="ad3" hidden></div><div id="tekrar" class="tekrar" hidden>Tekrar</div><div id="gol3" class="gol3" hidden></div></div>
      <div class="hiz"><button data-is="ozet" id="ozet" aria-pressed="${c.ozet}">Özet izle</button><button data-is="dur3" id="dur3" aria-pressed="${c.durak}">${c.durak ? 'Devam et' : 'Durdur'}</button>${spikerDug()}<button data-is="sonuc">Sonuca geç</button></div><ul class="olaylar" id="ol3">${[...c.gor].reverse().map((x) => olaySatir(c.m, x)).join('')}<li class="basla"><time>1’</time><span>${esc(statAd(k[0]))}, maç başladı. ${esc(c.m.hakem)} düdüğü çaldı.</span></li></ul></section>`; };
  function haber(b) {
    if (!canli) return; if (b.bitti) { spiker.bitis(canli.m, canli.sk); setTimeout(() => canli && bitir(), 900); return; } const q = (i) => document.getElementById(i); if (!q('tv-dk')) return;
    if (!b.acilis && b.dk !== canli.dk) { canli.dk = b.dk; q('tv-dk').textContent = `${b.dk > 90 ? `90+${b.dk - 90}` : b.dk}’`; }
    for (const x of b.yeni) { canli.gor.push(x); q('ol3').insertAdjacentHTML('afterbegin', olaySatir(canli.m, x)); if (x.tur === 'gol' || x.tur === 'penalti') { canli.sk[x.t]++; q('tv-skor').textContent = canli.sk.join(' - '); } }
    spiker.kare(b, canli); q('acilis').hidden = !b.acilis; q('tekrar').hidden = !b.tekrar; const g = q('gol3'); const gk = b.gol && !b.tekrar && b.kam === 'sevinc' ? b.gol : null; if (gk !== canli.golX) { canli.golX = gk; g.hidden = !gk; if (gk) { const k = KULUPLER[[canli.m.e, canli.m.d][gk.t]]; const o = k.oyuncular[gk.o]; g.innerHTML = `<b>GOL!</b><span>${o.no} ${esc(o.ad)}</span>`; } }
    const a = q('ad3'); a.hidden = !b.ad || b.acilis; if (b.ad) { const y = `${b.ad.t}|${b.ad.i}`; if (y !== canli.adY) { canli.adY = y; const o = KULUPLER[[canli.m.e, canli.m.d][b.ad.t]].oyuncular[b.ad.i]; a.textContent = `${o.no} ${kisaAd(o.ad)}`; } a.style.left = `${Math.max(12, Math.min(88, b.ad.yer[0]))}%`; a.style.top = `${b.ad.yer[1]}%`; }
  }
  const tabela = (m, sk, dk) => `<div class="tabela"><div>${arma(m.e, 'iri')}<b>${KULUPLER[m.e].ad}</b></div><div class="skor" aria-live="polite"><strong>${sk ? `${sk[0]} - ${sk[1]}` : 'vs'}</strong><small>${dk}</small></div><div>${arma(m.d, 'iri')}<b>${KULUPLER[m.d].ad}</b></div></div>`;
  const olaySatir = (m, x) => `<li class="${buyuk(x.tur) ? 'buyuk' : ''} ${x.tur} t${x.t}"><time>${x.dk > 90 ? `90+${x.dk - 90}` : x.dk}’</time>${arma([m.e, m.d][x.t], 'mini')}<span>${esc(anlat(m, x))}</span></li>`;
  const oranli = (ad, a, b, ek = '') => `<div class="ist"><b>${a}${ek}</b><span>${ad}</span><b>${b}${ek}</b><i><s style="width:${a + b ? (a / (a + b)) * 100 : 50}%"></s></i></div>`;
  const kalan = () => { const d = Math.max(0, Math.ceil((g.kilit() - g.simdi()) / 60000)); return d >= 60 ? `${Math.floor(d / 60)} saat ${d % 60} dakika kaldı.` : `${d} dakika kaldı.`; };
  /** Ev sahibi avantajı: tribün baskısı ve deplasman yolu, maçtan önce açıkça yazılır. */
  const sahaKart = (m) => { const x = sahaEtkisi(s, m); const evde = m.e === s.kulup; const y = Math.round(x.atm * 100); const R = KULUPLER[evde ? m.d : m.e].ad; const yol = x.yol >= 0.3 ? `${x.km.toLocaleString('tr-TR')} km yol, ${evde ? `${R} oyuncularının` : 'oyuncularının'} maç başındaki kondisyonunu ${x.yol.toLocaleString('tr-TR')} puan düşürür.` : 'İki takım da aynı bölgeden, yol yorgunluğu yok.'; return `<div class="gercek saha-et"><h3>${evde ? 'Ev sahibi avantajı sende' : 'Deplasmandasın'}</h3><div class="ist"><b></b><span>Tribün baskısı</span><b>${y}</b><i><s style="width:${y}%"></s></i></div><p>${evde ? 'Taraftarın golü kolaylaştırır, rakibi zorlar.' : 'Ev sahibinin taraftarı seni zorlar.'} ${yol}</p><small>Tribün baskısı, statın büyüklüğüne ve ev sahibinin son beş maçına göre değişir.</small></div>`; };
  let sonKalan = ''; const kalanEski = (y) => { const e = y === sonKalan; sonKalan = y; return e; };
  // ---------- Haberler ----------
  const haberL = () => haberler(s, { menajer: (k) => menAd(k) });
  const gorsel = (x, ilk) => { const m = s.sonMac; if (ilk && x.mac && foto && foto.an === `${s.hafta}|${s.kg}`) return `<img class="h-foto" src="${foto.url}" alt="${esc(`${KULUPLER[m.e].ad} - ${KULUPLER[m.d].ad} maçından bir an`)}">`; const [a, b] = KULUPLER[x.k].renk; return `<div class="h-renk" style="--a:${a};--b:${b}">${arma(x.k, ilk ? 'dev' : 'orta')}${ilk && x.k2 !== undefined ? arma(x.k2, 'dev') : ''}</div>`; };
  const haberKart = (x, i) => `<details class="h-kart ${i ? '' : 'manset'}" ${i ? '' : 'open'}><summary>${gorsel(x, !i)}<span class="h-yazi"><em>${esc(x.etiket)}</em><b>${esc(x.baslik)}</b>${i ? '' : `<span>${esc(x.ozet)}</span>`}</span></summary><div class="h-govde">${i ? `<p>${esc(x.ozet)}</p>` : ''}${x.govde.map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`;
  const haberListe = () => { const l = haberL(); return l.length ? `<div class="haber-l">${l.map(haberKart).join('')}</div><p class="aciklama">Haberler bu oyunun sonuçlarından yazılır, gerçek haber değildir.</p>` : '<p class="aciklama">İlk maçtan sonra haberler burada çıkar.</p>'; };
  const sicak = () => { if (g && izlenen < s.gun) return ''; const x = haberL()[0]; return x ? `<button class="sicak" data-is="habere" id="habere"><em>Sıcak haber</em><span>${esc(x.baslik)}</span></button>` : ''; };
  const gazeteSayfa = (son) => `<section class="gazete"><h2>Maçın ardından</h2>${haberListe()}<button class="ana dev" data-is="devam">${bitti() ? 'Sezon özetine geç' : kupaSirasi(s) ? 'Kupa gecesine geç' : 'Sıradaki maça geç'}</button>${son}</section>`;
  function mac() {
    if (canli?.uc) return yer3();
    if (canli) { const { m, dk } = canli; const gor = m.olay.filter((x) => x.dk <= dk); const sk = [0, 1].map((i) => gor.filter((x) => x.t === i && (x.tur === 'gol' || x.tur === 'penalti')).length);
      return `<section class="macta">${tabela(m, sk, `${dk > 90 ? `90+${dk - 90}` : dk}’`)}<div class="serit"><s style="width:${Math.min(100, dk / m.son * 100)}%"></s></div><div class="yatay" aria-hidden="true"><em id="top"></em></div><div class="hiz"><button data-is="hiz" id="hiz">${canli.hizli ? 'Normal hız' : 'Hızlandır'}</button>${spikerDug()}<button data-is="sonuc">Sonuca geç</button></div><ul class="olaylar">${gor.reverse().map((x) => olaySatir(m, x)).join('')}<li class="basla"><time>1’</time><span>Maç başladı. ${esc(m.hakem)} düdüğü çaldı.</span></li></ul></section>`; }
    if (g && s.sonMac && izlenen < s.gun && !kupaDisi()) { const y = s.sonMac; return `<section class="once"><h2>Maçın oynandı</h2><p class="stat-ad">${y.kupa ? KUPA[y.kupa].ad : `${y.h + 1}. hafta`}</p>${tabela(y, null, '20.30')}<button class="ana dev" data-is="izle">Maçı izle</button><button class="ikincil" data-is="sonucgor">Sonucu göster</button></section>`; }
    const oynaDug = () => (!g ? '<button class="ana dev" data-is="oyna">Maçı oyna</button>' : `<p class="bilgi">${g.prova ? 'Kadron ve taktiğin kaydedildi. Hazırsan saati ilerlet.' : `Maçlar 20.30’da başlar. ${kalan()} Kadron ve taktiğin kendiliğinden kaydedilir.`}</p>${g.prova ? '<button class="ana dev" data-is="ilerle">Saati 20.30 yap</button>' : ''}`);
    const son = s.sonMac; const sonHtml = son && mesaj !== 'yeni' ? `<div class="sonmac"><h3>${son.kupa ? `${KUPA[son.kupa].ad}, ${geceAdi(son.kupa, son.gece).toLocaleLowerCase('tr')}` : `${son.h + 1}. hafta maçın`}</h3>${tabela(son, son.skor, son.pen ? `Penaltılar ${son.pen.join('-')}` : 'Bitti')}${son.pen ? `<p class="bilgi">${KULUPLER[kazanan([son.e, son.d, ...son.skor, ...son.pen])].ad} penaltılarla kazandı.</p>` : ''}${macOdulHtml(son)}<div class="istler">${oranli('Topa sahip olma', son.topa, 100 - son.topa, '%')}${oranli('Şut', ...son.sut)}${oranli('İsabetli şut', ...son.isabet)}</div><ul class="olaylar">${son.olay.filter((x) => !['kacti', 'kurtaris', 'direk', 'degis'].includes(x.tur)).map((x) => olaySatir(son, x)).join('') || '<li><span>Golsüz ve kartsız bir maç.</span></li>'}</ul></div>` : '';
    if (gazete && son) return gazeteSayfa(sonHtml);
    if (bitti()) { const t = puanDurumu(s.sonuc); const sira = t.findIndex((x) => x.k === s.kulup) + 1; const h = KULUP_BILGI[s.kulup].hedef; const kr = krallik(s)[0];
      return `<section class="final"><h2>${sira === 1 ? 'Şampiyonsun!' : `Sezonu ${sira}. bitirdin`}</h2><div class="kupa">${uc ? '<div class="uc-yer toren" data-uc="toren"></div>' : arma(sira === 1 ? s.kulup : t[0].k, 'dev')}<p>${sira === 1 ? `${ben().ad} ${t[0].p} puanla şampiyon.` : `Şampiyon ${KULUPLER[t[0].k].ad}, ${t[0].p} puan.`}</p></div><div class="ozet"><div><small>Hedefin</small><b>${hedefYazi(h)}</b></div><div><small>Sonuç</small><b>${sira <= h ? 'Tutturdun' : 'Tutmadı'}</b></div><div><small>Menajer puanı</small><b>${menajerPuani(sira, h)}</b></div></div><p>Maçlarından bu sezon toplam ${coinYaz(sezonMacCoini())} coin kazandın.</p>${!g && oduller().length ? `<p class="bilgi">Ödülün: ${oduller().map(([a, c]) => `${a} ${c.toLocaleString('tr-TR')} coin`).join(', ')}.</p>` : ''}${kupaDurumu(s, s.kulup) ? `<p>${kupaDurumu(s, s.kulup)}</p>` : ''}${kr ? `<p>Gol kralı ${esc(KULUPLER[kr.k].oyuncular[kr.i].ad)}, ${kr.n} gol.</p>` : ''}${g && !g.prova ? '' : `<button class="ana" data-is="${g ? 'provasifirla' : 'yeni'}">Yeni sezon için kulüp seç</button>`}${sonHtml}</section>`; }
    if (kupaSirasi(s)) { const km = kupaMaci(s.kupa, s.kulup, s.kg); const kd = kupaDurumu(s, s.kulup); const krk = km && (km.e === s.kulup ? km.d : km.e);
      return `<section class="once"><h2>${km ? KUPA[km.c].ad : 'Avrupa kupası gecesi'}</h2><p class="stat-ad">${km ? geceAdi(km.c, s.kg) : ''}${km && s.kg < GECE_SAYISI - 1 ? `, ${km.e === s.kulup ? 'iç saha' : 'deplasman'}` : ''}</p>${km ? `${s.kg < GECE_SAYISI - 1 ? stat3(km) + statSatir(km.e) : ''}${tabela(km, null, '20.30')}${g ? oynaDug() : ''}<p class="on-not">${kadrosu(krk).slice().sort((a, b) => b.guc - a.guc).slice(0, 3).map((o) => esc(o.ad)).join(', ')} karşında. ${s.kg >= LIG_GECE ? 'Berabere biterse penaltılar atılır.' : 'Lig aşamasında ilk 24 yoluna devam eder.'} Bu maç da oyuncularını yorar.</p>${s.kg < GECE_SAYISI - 1 ? sahaKart(km) : ''}${odulNot(km.c)}${g ? '' : oynaDug()}` : `<p>${kd ?? 'Kulübün bu sezon Avrupa’da değil.'} Bu gece lig maçı yok, oyuncuların dinleniyor.</p>${g ? oynaDug() : '<button class="ana dev" data-is="kupagec">Kupa sonuçlarını gör</button>'}`}${sonHtml}</section>`; }
    const m = benimMac(s.hafta); const t = puanDurumu(s.sonuc); const rk = m.e === s.kulup ? m.d : m.e; const ger = (k) => { const [a, , p] = GERCEK.puan[KULUPLER[k].id]; const f = GERCEK.form[KULUPLER[k].id]; return `<div><b>${a}. sıra, ${p} puan</b>${f ? `<span class="frmler">${[...f].map((y) => `<i class="${y}">${y}</i>`).join('')}</span>` : ''}</div>`; }; const kart = (k) => { const x = t.find((y) => y.k === k); return `<div><small>${s.hafta ? `${t.indexOf(x) + 1}. sırada, ${x.p} puan` : 'İlk maç'}</small><span class="frmler">${x.form.slice(-5).map((f) => `<i class="${f}">${f}</i>`).join('')}</span></div>`; };
    const fark = KULUP_BILGI[s.kulup].guc - KULUP_BILGI[rk].guc;
    return `<section class="once"><h2>${s.hafta + 1}. hafta, ${m.e === s.kulup ? 'iç saha' : 'deplasman'}</h2>${stat3(m)}${statSatir(m.e)}${tabela(m, null, '20.30')}${g ? oynaDug() : ''}<div class="formlar">${kart(m.e)}${kart(m.d)}</div><p class="on-not">${fark > 5 ? 'Favori sensin.' : fark < -5 ? 'Rakibin kâğıt üstünde daha güçlü.' : 'Güçler birbirine yakın.'} ${macHakemi(s, m).ad} yönetecek.</p>${sahaKart(m)}<div class="gercek"><h3>Gerçek ligde durum</h3><div class="formlar">${ger(m.e)}${ger(m.d)}</div><small>Maç Merkezi, ${GERCEK.hafta}. hafta sonu</small></div>
      ${menAd(rk) ? `<p>Rakip menajer: <b>${esc(menAd(rk))}</b>. Taktiğini 20.30’a kadar kimse göremez.</p>` : ''}${odulNot()}${g ? '' : oynaDug()}${g ? '' : '<button class="ikincil" data-is="gec">5 haftayı yardımcı antrenöre bırak</button><p class="aciklama">Denemede maçı istediğin an oynarsın. Grup sezonunda herkesin maçı 20.30’da başlar.</p>'}${sonHtml}</section>`;
  }

  // ---------- Kabuk ----------
  const SEKME = [['kulup', 'Kulübüm', '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3q-4 4-8 0Z"/>'], ['taktik', 'Taktik', '<circle cx="6" cy="6" r="2.5"/><path d="m15 15 5 5m0-5-5 5M9 7q8 0 8 5M6 9v6"/><path d="m4 13 2 3 2-3"/>'], ['mac', 'Maç', '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4.5h-5L8 11ZM12 3v5m4 3 4.6-1.5M14.500 15.500 17 19M9.500 15.500 7 19M8 11 3.400 9.500"/>'], ['transfer', 'Transfer', '<path d="M4 8h14l-4-4M20 16H6l4 4"/>'], ['lig', 'Lig', '<path d="M7 4h10v5q0 6-5 6T7 9ZM7 6H3q0 5 4 5m10-5h4q0 5-4 5m-5 4v5m-4 0h8"/>']];
  const KAYIT_YAZI = { bos: '', gidiyor: 'Kaydediliyor…', tamam: '✓ Seçimlerin kaydedildi', hata: 'Kaydedilemedi, yeniden deneniyor' };
  const kayitKur = () => { g.kayitDinle?.((x) => { const e = document.getElementById('kayit'); if (e) e.textContent = KAYIT_YAZI[x]; }); addEventListener('pagehide', () => g?.kaydet?.()); document.addEventListener('visibilitychange', () => { if (document.hidden) g?.kaydet?.(); }); };
  const geriDug = () => (g?.geri ? '<button data-is="geri" id="geri">Garaj</button>' : '');
  function ciz(uste) {
    const odak = document.activeElement?.id; const ek = g?.ekran?.();
    if (ek) { kok.classList.remove('canli'); kok.innerHTML = `<header><div class="ust">${ligLogo()}<div><h1>Garaj Ligi</h1><p>Trendyol Süper Lig</p></div>${geriDug()}</div></header><main><section class="secim"><h2>${ek.baslik}</h2><p>${ek.yazi}</p>${ek.ek ? `<div class="onay">${ek.ek}</div>` : ''}${g.serit(null)}${tanitimHtml()}</section></main>`; sonVitrin = null; uc?.dur(); return; }
    if (uste) yeniSahne = true; kok.classList.toggle('canli', !!canli?.uc && sekme === 'mac');
    kok.innerHTML = s ? `<header><div class="ust">${s.kulup < 0 ? '' : arma(s.kulup, 'orta')}<div><h1>${s.kulup < 0 ? 'Garaj Ligi' : ben().ad}</h1><p>${g ? (g.prova ? 'Prova' : 'Garaj Ligi') : 'Garaj Ligi'}, ${bitti() ? 'sezon bitti' : kupaSirasi(s) ? 'kupa gecesi' : `${s.hafta + 1}. hafta / ${HAFTA}`}</p>${g?.kayit ? `<p id="kayit" role="status">${KAYIT_YAZI[g.kayit()]}</p>` : ''}</div>${g && !g.prova ? geriDug() : `<button data-is="menu" id="menu" aria-expanded="${mesaj === 'menu'}">Sezon</button>`}</div>${mesaj === 'menu' ? `<div class="menu">${g ? '<p>Prova baştan başlarsa bu sezon silinir. Tek başına oynadığın sezon ayrı durur.</p><button data-is="provasifirla">Provayı baştan başlat</button><button data-is="tek">Tek başına oyuna dön</button>' : '<p>Kulüp değiştirirsen bu sezon silinir, giriş coini geri gelmez.</p><button data-is="sifirla">Sezonu sil, kulüp seç</button>'}${g ? '' : '<button data-is="prova">Grup provasına geç</button>'}<button data-is="menu">Vazgeç</button></div>` : ''}</header><nav aria-label="Bölümler">${SEKME.filter(([k]) => s.kulup >= 0 || k === 'lig').map(([k, ad, d]) => `<button data-sekme="${k}" id="s-${k}" aria-current="${sekme === k ? 'page' : 'false'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>${ad}</button>`).join('')}</nav><main>${kayitVar ? '' : '<p class="uyari">Tarayıcın kaydetmeye izin vermiyor; sayfayı kapatırsan sezon silinir.</p>'}${g?.serit?.(s) ?? ''}${{ kulup, taktik, lig, mac, transfer }[sekme]()}</main>`
      : `<header><div class="ust">${ligLogo()}<div><h1>Garaj Ligi</h1><p>Trendyol Süper Lig${g && !g.prova ? '' : ', deneme sürümü'}</p></div>${geriDug()}</div></header><main>${g?.serit?.(null) ?? ''}${mesaj && g && !g.prova ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${g ? grupSecim() : secim()}</main>`;
    if (uste) window.scrollTo(0, 0); if (odak) document.getElementById(odak)?.focus({ preventScroll: true }); tak();
  }
  /** Tek 3B tuvali, ekranda ayrılan yere takar. */
  function tak() {
    if (!uc) return; const y = kok.querySelector('[data-uc]'); if (!y) { sonVitrin = null; uc.dur(); return; } y.append(uc.el); const t = y.dataset.uc; if (t !== 'vitrin') sonVitrin = null; const ani = yeniSahne; yeniSahne = false;
    const koy = (i, [x, a], [, b]) => { const e = document.getElementById(`f-${i}`); if (e) { e.style.left = `${x}%`; e.style.top = `${b}%`; e.style.setProperty('--h', `${((a - b) / 100) * uc.el.clientHeight}px`); } };
    if (t === 'vitrin') { const no = y.dataset.k; if (no !== undefined && no === sonVitrin) { uc.uyan(); return; } sonVitrin = no ?? null; const k = KULUPLER[no ?? secKulup ?? KULUP_BILGI.findIndex((x) => x.sira === 1)]; const o = [...k.oyuncular].filter((x) => x.mv !== 'K').sort((a, b) => b.guc - a.guc)[0]; uc.vitrin({ k, no: o.no }); }
    else if (t === 'kadro') uc.kadro({ dizilis: s.taktik.dizilis, l: s.on.map((i) => (i === null ? null : { k: ben(), o: ben().oyuncular[i] })), secili, koy, ev: ben(), animasyon: ani });
    else if (t === 'antrenman') uc.antrenman({ ev: ben(), calisma: y.dataset.c, l: s.on.filter((i) => i !== null).map((i) => ben().oyuncular[i]) });
    else if (t === 'onbir') uc.kadro({ dizilis: '4-4-2', l: onbirL().map((x) => ({ k: KULUPLER[x.k], o: x.o })), koy, ev: ben(), animasyon: ani });
    else if (t === 'toren') { const x = puanDurumu(s.sonuc)[0].k; uc.toren({ k: ben(), kupaVar: x === s.kulup }); }
    else if (t === 'stat') uc.stat({ ev: KULUPLER[y.dataset.e], dep: KULUPLER[y.dataset.d], lig: y.dataset.c ? KUPA[y.dataset.c].ad.toLocaleUpperCase('tr') : undefined });
    else if (t === 'mac') { if (!canli.kon) { canli.kon = uc.mac(canli.m, KULUPLER, { bildir: haber }); canli.kon.hiz(canli.ozet ? 7 : 1); } else canli.kon.don(); }
  }
  let saat = null; const dur = () => { clearInterval(saat); saat = null; };
  const bitir = () => { dur(); if (canli?.kon) { const { m } = canli; const url = canli.kon.foto?.(m.e === s.kulup ? 0 : 1); foto = url ? { an: `${s.hafta}|${s.kg}`, url } : null; } gazete = true; sonVitrin = null; uc?.dur(); canli = null; mesaj = ''; ciz(true); };
  const yuru = () => { dur(); saat = setInterval(() => { if (!canli) return dur(); canli.dk++; if (canli.dk > canli.m.son) { spiker.bitis(canli.m, canli.sk); return bitir(); } if (sekme === 'mac') { const yeni = canli.m.olay.filter((x) => x.dk === canli.dk); for (const x of yeni) if (x.tur === 'gol' || x.tur === 'penalti') canli.sk[x.t]++; spiker.kare({ dk: canli.dk, yeni }, canli); ciz(); const x = canli.m.olay.find((y) => y.dk >= canli.dk && y.dk <= canli.dk + 2 && ['gol', 'penalti', 'kurtaris', 'kacti', 'direk'].includes(y.tur)); const e = document.getElementById('top'); if (e) { const p = x ? (x.t ? 6 : 94) : 50 + (canli.m.topa - 50) * 0.5 + Math.sin(canli.dk * 1.9) * 22; e.style.left = `${canli.p ?? 50}%`; e.style.top = `${canli.q ?? 50}%`; void e.offsetWidth; canli.p = p; canli.q = x ? 50 : 50 + Math.cos(canli.dk * 2.7) * 30; e.style.left = `${p}%`; e.style.top = `${canli.q}%`; } if (yeni.some((y) => y.tur === 'gol' || y.tur === 'penalti')) kok.querySelector('.skor')?.classList.add('goool'); } }, canli?.hizli ? 60 : 230); };
  const grupIslem = (x, tamam) => { const once = JSON.stringify([s.tr.length, s.ek, s.teklif.length, s.firsat]); g.islemYaz(x); yenile(); mesaj = g.hata?.() ? '' : JSON.stringify([s.tr.length, s.ek, s.teklif.length, s.firsat]) === once ? 'İşlem olmadı; koşullar değişmiş olabilir.' : tamam ?? ''; };
  /** Açık artırmaya teklif: önce kural denetlenir, sonra işlenir ve kimin önde olduğu söylenir. */
  const firsatVer = ({ k, i }, ham) => {
    const p = Math.round(Number(String(ham).replace(',', '.')) * 10) / 10; const o = KULUPLER[k].oyuncular[i]; const e = firsatEngel(s, s.kulup, k, i, p); if (e) { mesaj = e; return; }
    if (g) grupIslem({ tur: 'teklif', k, i, p }); else { firsatTeklif(s, s.kulup, k, i, p); sakla(); } if (g?.hata?.()) { mesaj = ''; return; }
    const x = firsatBul(s, k, i); mesaj = !x ? 'Artırma kapandı.' : x.alici === s.kulup ? `${esc(o.ad)} için en yüksek teklif senin: ${para(x.p)}.` : `${esc(menAd(x.alici) || KULUPLER[x.alici].ad)} fiyatı ${para(x.p)} yaptı. İstersen yükselt.`;
  };
  /** Son gün benim maçım olmadan mı geçti (kupa gecesi)? */
  const kupaDisi = () => s.kg > 0 && s.hafta === KUPA_HAFTA[s.kg - 1] && !(s.sonMac?.kupa && s.sonMac.gece === s.kg - 1);
  const oynat = () => { hazirla(); const m = kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s); s.elle = ''; if (!bitti()) otoPazar(s, [[s.kulup, s]]); hazirla(); if (m) { coin += macOdulu(m, s.kulup).n; cuzdanYaz(); } sezonSonu(); return m; };
  /** Saat 20.30'u geçti ama ekran dünkü günde: eski ekrandan yeni güne işlem yazılmaz. */
  const gunGecti = () => !!g && !canli && !!s && !g.ekran?.() && !g.secimAcik() && g.gun() !== s.gun;
  const yeniGun = () => { soru = null; secili = null; mesaj = ''; yenile(); ciz(true); };
  const onayaKay = () => kok.querySelector('.onay')?.scrollIntoView({ block: 'center' });
  const onuYaz = () => { s.on = duzelt(ben(), D(), s.taktik.dizilis, s.on); };

  kok.addEventListener('error', armaYedek, true);
  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (gunGecti()) return yeniGun();
    if (d.kulup) { secKulup = Number(d.kulup); return ciz(); }
    if (d.tercih) { const k = Number(d.tercih); secL = secL.includes(k) ? secL.filter((x) => x !== k) : [...secL, k]; return ciz(); }
    if (d.teklif) { const [k, i] = d.teklif.split('|').map(Number); const o = KULUPLER[k].oyuncular[i]; soru = { tur: 'teklif', k, i, p: Math.max(0.1, Math.round(deger(o) * 13) / 10), yazi: `${esc(menAd(k))} (${KULUPLER[k].ad}) için ${esc(o.ad)} teklifin. Değeri ${para(deger(o))}, en az ${para(enAzBedel(o))} vermelisin.`, evet: 'Teklifi gönder' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.firsat) { const [k, i] = d.firsat.split('|').map(Number); const x = firsatBul(s, k, i); if (!x) return ciz(); const o = KULUPLER[k].oyuncular[i]; soru = { tur: 'firsat', k, i, p: enAz(x), yazi: `${esc(o.ad)} için teklifin. Değeri ${para(deger(o))}, en az ${para(enAz(x))} vermelisin.`, evet: 'Teklifi ver' }; mesaj = ''; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.kabul) { const t = s.teklif.find((x) => x.id === d.kabul); if (!t) return ciz(); soru = { tur: 'kabul', r: t.id, yazi: `${esc(ben().oyuncular[t.i].ad)}, ${esc(menAd(t.alici))} (${KULUPLER[t.alici].ad}) takımına ${para(t.p)} karşılığında gitsin mi? Geri alınamaz.`, evet: 'Kabul et' }; ciz(); return onayaKay(); }
    if (d.ret) { grupIslem({ tur: 'ret', r: d.ret }, 'Teklifi reddettin.'); return ciz(true); }
    if (d.oto) { otoDokun(s, d.oto); hazirla(); secili = null; mesaj = ''; sakla(); return ciz(); }
    if (d.calisma) { s.calisma = d.calisma; elle('a'); return ciz(); }
    if (d.tk1) { tk1 = d.tk1; return ciz(true); }
    if (d.lig1) { lig1 = d.lig1; yeniSahne = true; return ciz(); }
    if (d.kp) { kp1 = d.kp; return ciz(); }
    if (d.tr1) { tr1 = d.tr1; soru = null; mesaj = ''; return ciz(); }
    if (d.al) { const [k, i] = d.al.split('|').map(Number); const o = KULUPLER[k].oyuncular[i]; soru = { tur: 'al', k, i, yazi: `${esc(o.ad)}, ${KULUPLER[k].ad} kulübünden ${para(istenen(s, k, i))} karşılığında alınsın mı?`, evet: 'Transfer et' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.sat) { const i = Number(d.sat); const t = teklif(s, s.kulup, i); soru = { tur: 'sat', i, yazi: `${esc(ben().oyuncular[i].ad)}, ${KULUPLER[t.k].ad} kulübüne ${para(t.ucret)} karşılığında satılsın mı?`, evet: 'Sat' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.coin && g) { const n = Number(d.coin); soru = { tur: 'coin', n, yazi: `${n.toLocaleString('tr-TR')} coin kasana ${para(n / COIN_M)} olarak eklensin mi? Bakiyen ${(coin - n).toLocaleString('tr-TR')} coin kalır, geri alınamaz.`, evet: 'Kasaya ekle' }; ciz(); return onayaKay(); }
    if (d.coin) { const n = coinEkle(s, s.kulup, Math.min(Number(d.coin), coin)); coin -= n; cuzdanYaz(); sakla(); mesaj = `${n.toLocaleString('tr-TR')} coin, kasana ${para(n / COIN_M)} olarak eklendi.`; return ciz(); }
    if (d.sekme) { sekme = d.sekme; secili = null; soru = null; if (mesaj !== 'menu') mesaj = ''; return ciz(true); }
    if (d.on1) { on1 = d.on1; yeniSahne = true; return ciz(); }
    if (d.krl) { krl = d.krl; return ciz(); }
    if (d.t) { s.taktik[d.t] = d.v; elle(d.t === 'tarz' ? 't' : 's'); return ciz(); }
    if (d.yer) { const n = Number(d.yer); secili = secili === n ? null : n; ciz(); if (secili !== null && innerWidth < 900) kok.querySelector('.secpan')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (d.oyuncu && secili !== null) { const i = Number(d.oyuncu); const eski = s.on.indexOf(i); if (eski >= 0) s.on[eski] = s.on[secili]; s.on[secili] = i; secili = null; mesaj = ''; elle('k', 'd'); ciz(); if (innerWidth < 900) kok.querySelector('.saha3,.saha')?.scrollIntoView({ block: 'center' }); return; }
    if (d.is?.startsWith('g-')) { g.eylem(d.is.slice(2), s); return; }
    switch (d.is) {
      case 'geri': return g.geri();
      case 'onayla': { const q = soru; if (q?.tur === 'firsat') { const p = document.getElementById('teklif-p').value; soru = null; firsatVer(q, p); return ciz(true); } if (q?.tur === 'kabul' || q?.tur === 'coin') { soru = null; grupIslem(q.tur === 'coin' ? { tur: 'coin', n: q.n } : { tur: 'kabul', r: q.r }, q.tur === 'coin' ? `${q.n.toLocaleString('tr-TR')} coin kasana eklendi.` : 'Transfer tamamlandı.'); return ciz(true); } if (q && g) { const p = q.tur === 'teklif' ? Math.round(Number(String(document.getElementById('teklif-p').value).replace(',', '.')) * 10) / 10 : undefined; soru = null; const o = (q.tur === 'sat' ? ben() : KULUPLER[q.k]).oyuncular[q.i]; const kac = s.tr.length; grupIslem(q.tur === 'sat' ? { tur: 'sat', i: q.i } : { tur: q.tur, k: q.k, i: q.i, ...(p === undefined ? {} : { p }) }, q.tur === 'al' ? `${esc(o.ad)} artık senin kadronda.` : q.tur === 'sat' ? `${esc(o.ad)} satıldı.` : null); if (q.tur === 'teklif') mesaj = s.tr.length > kac ? `${esc(o.ad)} teklifin kabul edildi, artık senin kadronda.` : s.teklif.some((t) => t.alici === s.kulup && t.k === q.k && t.i === q.i) ? 'Teklifin gitti, cevap bekleniyor.' : g.prova && p >= enAzBedel(o) ? 'Teklifin reddedildi. Daha yüksek bir fiyat dene.' : p < enAzBedel(o) ? `Teklif gitmedi: ${esc(o.ad)} için en az ${para(enAzBedel(o))} vermelisin.` : 'Teklif geçersiz; kasanı ve fiyatı kontrol et.'; return ciz(true); } soru = null; if (!q) return ciz(); const o = q.tur === 'al' ? KULUPLER[q.k].oyuncular[q.i] : ben().oyuncular[q.i]; const h = q.tur === 'al' ? al(s, s.kulup, q.k, q.i) : sat(s, s.kulup, q.i); if (!h) onuYaz(); mesaj = h ?? (q.tur === 'al' ? `${esc(o.ad)} artık senin kadronda.` : `${esc(o.ad)} satıldı.`); sakla(); return ciz(true); }
      case 'prova': g = provaKur(); s = null; secL = []; secili = null; mesaj = ''; sekme = 'kulup'; izlenen = -1; yenile(); izlenen = s ? s.gun : -1; return ciz(true);
      case 'tek': g = null; mesaj = ''; secili = null; sekme = 'kulup'; try { s = tamamla(JSON.parse(localStorage.getItem(KAYIT))); } catch { s = null; } try { coin = JSON.parse(localStorage.getItem(CUZDAN))?.coin ?? ILK_COIN; } catch { coin = ILK_COIN; } return ciz(true);
      case 'provasifirla': g.sifirla(); secL = []; mesaj = ''; yenile(); return ciz(true);
      case 'oto': secL = otoListe(g.sirali().findIndex((x) => x.u === g.ben) + 1, secL); mesaj = ''; otoYeni = true; ciz(); otoYeni = false; return;
      case 'listesil': secL = []; mesaj = ''; return ciz();
      case 'tercih': g.tercihYaz(secL); if (!g.prova) { mesaj = g.hata() ? '' : 'Listen gönderildi.'; return ciz(true); } yenile(); izlenen = s ? s.gun : -1; sekme = 'kulup'; if (s) mesaj = `${KULUPLER[s.kulup].ad} senin. ${secL.indexOf(s.kulup) === 0 ? 'İlk tercihini aldın.' : secL.includes(s.kulup) ? `${secL.indexOf(s.kulup) + 1}. tercihin.` : 'Listendekileri senden öncekiler aldı.'}`; return ciz(true);
      case 'ilerle': g.ilerle(); yenile(); if (kupaDisi()) { izlenen = s.gun; sekme = 'lig'; lig1 = 'kupa'; } return ciz(true);
      case 'izle': izlenen = s.gun; canli = { m: s.sonMac, dk: 0, hizli: false, uc: !!uc, sk: [0, 0], gor: [], ozet: false, durak: false }; spiker.basla(canli.m); ciz(true); return uc ? undefined : yuru();
      case 'devam': gazete = false; return ciz(true);
      case 'habere': sekme = 'lig'; lig1 = 'haber'; secili = null; return ciz(true);
      case 'sonucgor': izlenen = s.gun; gazete = true; return ciz(true);
      case 'vazgec': soru = null; return ciz();
      case 'kupagec': oynat(); sakla(); sekme = 'lig'; lig1 = 'kupa'; mesaj = ''; return ciz(true);
      case 'basla': if (coin < GIRIS) coin = ILK_COIN; coin -= GIRIS; cuzdanYaz(); s = yeniSezon(secKulup, `t${Date.now()}`, sezonNo, onceki); kp1 = kupasi(s.kupa, s.kulup) ?? 'sl'; lig1 = 'puan'; trKulup = null; fxKulup = null; sekme = 'kulup'; mesaj = ''; gazete = false; foto = null; s.oto = OTO_ILK; hazirla(); sakla(); return ciz(true);
      case 'kapat': secili = null; return ciz();
      case 'yardimci': s.on = enIyi(ben(), D(), s.taktik.dizilis).on; secili = null; mesaj = 'En güçlü ve dinç 11 kuruldu.'; elle('k', 'd'); return ciz();
      case 'hepsioto': case 'hepsielle': { const spor = new Set(OTO_ILK); s.elle = ''; s.oto = [...s.oto].filter((h) => !spor.has(h)).join(''); if (d.is === 'hepsioto') s.oto = OTO_ILK + s.oto; secili = null; mesaj = ''; hazirla(); sakla(); return ciz(); }
      case 'oyna': { const m = oynat(); sakla(); canli = { m, dk: 0, hizli: false, uc: !!uc, sk: [0, 0], gor: [], ozet: false, durak: false }; spiker.basla(m); mesaj = ''; ciz(true); return uc ? undefined : yuru(); }
      case 'ozet': canli.ozet = !canli.ozet; canli.kon.hiz(canli.ozet ? 7 : 1); b.setAttribute('aria-pressed', canli.ozet); return;
      case 'dur3': canli.durak = !canli.durak; if (canli.durak) spiker.sus(); canli.kon.dur(canli.durak); b.setAttribute('aria-pressed', canli.durak); b.textContent = canli.durak ? 'Devam et' : 'Durdur'; return;
      case 'hiz': canli.hizli = !canli.hizli; ciz(); return yuru();
      case 'spiker': b.setAttribute('aria-pressed', spiker.degistir()); return;
      case 'sonuc': spiker.sus(); return bitir();
      case 'gec': gazete = false; for (let i = 0; i < 5 && !bitti(); i++) { if (!s.oto.includes('k')) s.on = enIyi(ben(), D(), s.taktik.dizilis).on; const kupada = kupaSirasi(s); oynat(); if (kupada) i--; } sakla(); sekme = 'lig'; lig1 = 'puan'; return ciz(true);
      case 'menu': mesaj = mesaj === 'menu' ? '' : 'menu'; return ciz();
      case 'yeni': case 'sifirla': dur(); canli = null; s = null; secKulup = null; mesaj = ''; try { localStorage.removeItem(KAYIT); } catch { /* yok say */ } return ciz(true);
    }
  });
  kok.addEventListener('input', (e) => { const x = e.target; if (x.type === 'range') { s.taktik[x.id] = Number(x.value); document.getElementById(`${x.id}-d`).textContent = x.value; elleYap(s, 'b'); sakla(); } });
  kok.addEventListener('change', (e) => { if (e.target.type === 'range') { e.target.blur(); elle('b'); return ciz(); } if (e.target.id === 'tr-kulup') { trKulup = e.target.value === '' ? null : Number(e.target.value); return ciz(); } if (e.target.id === 'fx-kulup') { fxKulup = Number(e.target.value); yeniSahne = true; return ciz(); } if (e.target.id !== 'dizilis') return; s.taktik.dizilis = e.target.value; const eski = [...s.on]; const x = enIyi(ben(), D(), s.taktik.dizilis).on; const yer = yerler(s.taktik.dizilis); // eldeki 11 korunur, yeni yerlere en uygun dağıtılır
    const havuz = new Set(eski.filter((i) => i !== null && oynar(D()[i]))); const yeni = yer.map((y) => { const l = [...havuz].sort((a, b) => yerGucu(ben().oyuncular[b], y) - yerGucu(ben().oyuncular[a], y)); const i = l[0]; if (i === undefined || yerGucu(ben().oyuncular[i], y) < ben().oyuncular[i].guc - 4) return null; havuz.delete(i); return i; });
    s.on = yeni.map((i, ix) => i ?? (x[ix] !== null && !yeni.includes(x[ix]) ? x[ix] : null)); onuYaz(); secili = null; elle('d'); ciz(); });
  if (g) {
    const GORDU = `garaj-ligi-izlenen-${g.ben}`; let listeAlindi = false; let bekleyen = false;
    const tazele = () => {
      if (canli || soru || filmOynuyor(kok) || document.activeElement?.matches?.('input,select')) { bekleyen = true; return; } bekleyen = false; const n = s?.gun; const sc = scrollY; const once = secili; const f0 = JSON.stringify(s?.firsat); yenile(); if (f0 !== JSON.stringify(s?.firsat)) mesaj = ''; if (!g.prova && !listeAlindi && !g.ekran() && g.secimAcik()) { listeAlindi = true; secL = g.listem(); }
      if (s && n === undefined) { try { const x = JSON.parse(localStorage.getItem(GORDU)); izlenen = x?.t === s.tohum ? x.g : s.gun - 1; } catch { izlenen = s.gun - 1; } } if (s && s.gun !== n) mesaj = ''; secili = once; ciz(); scrollTo(0, sc);
    };
    g.dinle(tazele); kayitKur(); setInterval(() => { if (gunGecti()) return yeniGun(); if (bekleyen) tazele(); else if (sekme === 'mac' && s && !canli && !kalanEski(kalan())) ciz(); if (s && izlenen >= 0) try { localStorage.setItem(GORDU, JSON.stringify({ t: s.tohum, g: izlenen })); } catch { /* yok say */ } }, 3000); yenile();
  }
  ciz();
}
