// Garaj Ligi — ekranlar: kulüp seçimi, Kulübüm, Taktik, Lig, Maç.
import { KULUPLER, LIG_N } from './kadro.js';
import { DIZILIS, yerler, yerGucu, etkin, yetenek, TARZ, CIZGI, MARKAJ, SERTLIK } from './motor.js';
import { HARCA, fiyatlari, BASKI_TAVAN, destegi, harcaEngel, harcaUygula, grupYaziTemiz, grupSeviyesi } from './tribun.js';
import { tribunDurumu } from './koreografi.js';
import { tribunEkrani } from './ui-tribun.js';
import { ozelEkrani } from './ui-ozel.js';
import { rehabdaki, bireydekiler } from './birey.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, tamamla, FIKSTUR, puanDurumu, krallik, KULUP_BILGI, hedefYazi, enIyi, duzelt, oynar, HAFTA, macHakemi, menajerPuani, sahaEtkisi, rakibi, gucEki, ikiMac, kupaOn, yedekOn, tahminiDurum, enIyiOn, sezonSirasi, gunDurumu, yedekler, yanli } from './sezon.js';
import { disla, cezaYaz } from './kis-kural.js';
import { sahneKur } from './uc/sahne3.js';
import { GERCEK } from './gercek.js';
import { ARMA, armaResmi, armaYedek } from './arma.js';
import { tanitimHtml, filmOynuyor } from './tanitim.js';
import { tkTuru, tkMaci, tkSampiyonu, tkFinalisti, TK_ODUL } from './turkiye.js';
import { tkDurumu, kupaKadroSec, kadroTuru, biletler, biletNotu } from './ui-turkiye.js';
import { kupasi, kupaMaci, kupaSampiyonu, KUPA, KUPALAR, KUPA_HAFTA, GECE_SAYISI, LIG_GECE, geceAdi, kazanan, katilanlar } from './kupa.js';
import { al, sat, teklif, teklifRet, istenen, deger, bosKasa, coinEkle, donem, engel, pazarlik, pazarlikHak, geriYazi, enAzBedel, GIRIS, COIN_M, kadrosu } from './transfer.js';
import { firsatBul, firsatEngel, firsatTeklif, firsatCek, enAz } from './firsat.js';
import { sezonuKur, temizKarar, kadroYaz, disiYaz, menajerler, GUN_SAYISI, LIG_ODUL, macOdulu, macOdulleri, MAC_ODUL, GOL_ODUL, MAC_ODUL_AD, otoListe, listeEksigi } from './grup.js';
import { takvim } from './takvim.js';
import { provaKur } from './prova.js';
import { transferEkrani, araListe, kupaEkrani, kupaDurumu, para } from './ui-pazar.js';
import { ARA_ILK, SAYFA, suzgecVar } from './ara.js';
import { suzgecYaz } from './ui-ara.js';
import { fiksturEkrani, haftaEkrani, avrupaEkrani } from './ui-fikstur.js';
import { dizilisSec, taktikSekme, tarzSec, tempoSec, savunmaSec, yedekSerit } from './ui-taktik.js';
import { seriIlerle, seriKarti } from './giris-serisi.js';
import { kimyaKarti, yildizi, yasYaz } from './ui-kimya.js';
import { yerAdi, yerKisa, yerDegis, enYakinYer, yanDuzen } from './dizi.js';
import { OTO_ILK, otoUygula, otoPazar } from './oto.js';
import { saatDuzelt } from './uc-antrenman.js';
import { otoDug, otoNot, otoDokun, elleYap, yardimciSerit, antrenmanEkrani, kapanis } from './ui-oto.js';
import { anlat, buyuk, kisaAd } from './anlatim.js';
import { bayrakSvg } from './bayrak.js';
import { spikerKur, TARZLAR } from './spiker.js';
import { tribunSesKur } from './tribun-ses.js';
import { komsuMaclar, canliSkor } from './komsu.js';
import { statKati, stadKapasitesi, seyirciSayisi } from './koreografi.js';
import { OTURUM, sorular, kodla, SON_SORU, otoYanit, sonSozTemiz, oturumAcik, roportajHaberleri } from './roportaj.js';
import { roportajEkrani, basinKarti } from './ui-roportaj.js';
import { soruSesi } from './rop-ses.js';
import { ANTRENMAN } from './antrenman.js';
import { tesisi } from './tesis.js';
import { haberler } from './haber.js';
import { mevkiYaz, mevkiKod, mevkiGruplari } from './mevki.js';
import { altyapiKarti, garajGencleri, altyapiDagilimi, gencEtiketi } from './ui-altyapi.js';
import { gorevKoy, gorevYaz, gorevOku, formaVer, formaKur, noYaz, yeniKural } from './gorev.js';
import { gorevEkrani, gorevYuzu, kaptani } from './ui-gorev.js';
import { takimEkrani, takimAc } from './ui-takim.js';
import { studyoAc } from './uc/studyo.js';
import { magazinHaberleri } from './magazin.js';
import { gundemHaberleri } from './gundem.js';
import { bultenEkrani, bultenParca, durIkonu, yayinKur } from './ui-bulten.js';
import { coinKati, katYazi } from '../../platform/onemli-gun.js';

const KAYIT = 'garaj-ligi-deneme-1'; const CUZDAN = 'garaj-ligi-deneme-coin'; const ILK_COIN = 2500;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const acikMi = (h) => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150; };
const yazi = (h) => (acikMi(h) ? '#141210' : '#fff');
/** Ligin 3B logosu ana sayfada çizilir, köprüden resim olarak gelir. */
const ligLogo = () => { const r = window.parent?.garajLig?.logo; return r ? `<img class="lig-logo" src="${r}" alt="">` : `<svg class="arma orta" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#fff"/><path d="M8 29V16L20 9l12 7v13h-5V19H13v10zM16 23h8m-8 5h8" fill="#2a244f" stroke="#2a244f" stroke-width="2" stroke-linejoin="round"/></svg>`; };
const arma = (k, s = '') => { const { id, renk: [a, b], kisa } = KULUPLER[k]; if (ARMA[id]) return `<picture class="arma logo ${s}" aria-hidden="true">${armaResmi(KULUPLER[k])}</picture>`; return `<svg class="arma ${s}" viewBox="0 0 48 54" aria-hidden="true"><path d="M3 5Q24-2 45 5V29Q45 45 24 53 3 45 3 29Z" fill="${a}"/><path d="M24 1.6Q35 1.6 45 5V29Q45 45 24 53Z" fill="${b}"/><path d="M3 5Q24-2 45 5V29Q45 45 24 53 3 45 3 29Z" fill="none" stroke="#141210" stroke-width="2"/><rect x="0" y="17" width="48" height="17" rx="4" fill="#141210"/><text x="24" y="30" text-anchor="middle" font-size="${kisa.length > 3 ? 12.5 : 14}" font-weight="800" fill="#fff">${kisa}</text></svg>`; };

export function kurOyun(kok, { ortam = null } = {}) {
  let g = ortam; let otoYeni = false; let sonVitrin = null; let secL = []; let izlenen = -1; // g: grup sezonunun bağlantısı (Garaj'da canlı, denemede prova); yoksa tek başına oynanır
  let s = null; let sekme = 'kulup'; let secili = null; let canli = null; let secKulup = null; let mesaj = ''; let kayitVar = true; let krl = 'gol'; let lig1 = 'puan'; let kp1 = 'tk'; let kk1 = false; let ilkGor = -1; let ikinci = false; let tr1 = 'firsat'; let tk1 = 'plan'; let ozOy = null; let antS = null; let antSon = ''; let tp1 = 'kadro'; let secY = null; let suruk = null; let kadro3 = null; let fx1 = 'hafta'; let fxH = null; let fxG = null; let araS = { f: ARA_ILK, n: SAYFA }; let fxKulup = null; let fxM = null; let takim = null; let grOy = null; let grSirt = false; let soru = null; let onceki = null; let sezonNo = 1; let coin = ILK_COIN; let on1 = 'oyun'; let yeniSahne = true; let gazete = false; let foto = null; let rop = null; let gyazi = {}; let uc; try { uc = /[?&]2b\b/.test(location.search) ? null : sahneKur(); } catch { uc = null; }
  try { s = JSON.parse(localStorage.getItem(KAYIT)); s = tamamla(s); } catch { s = null; }
  try { const c = JSON.parse(localStorage.getItem(CUZDAN)); if (Number.isFinite(c?.coin)) { coin = c.coin; onceki = c.onceki ?? null; sezonNo = c.no ?? 1; } } catch { /* ilk açılış */ }
  const cuzdanYaz = () => { try { localStorage.setItem(CUZDAN, JSON.stringify({ coin, onceki, no: sezonNo })); } catch { /* yok say */ } };
  const sakla = () => { if (g) { if (s && s.kulup >= 0) g.kararYaz({ t: s.taktik, on: s.on, ...(s.on2 ? { k: kadroYaz(s.on2) } : {}), ...(s.disi?.length ? { x: disiYaz(s.disi) } : {}), c: s.calisma, o: s.oto, e: s.elle, g: 1, ...(s.gorev ? { r: gorevYaz(s.gorev) } : {}) }); return; } try { localStorage.setItem(KAYIT, JSON.stringify(s)); kayitVar = true; } catch { kayitVar = false; } };
  const ben = () => KULUPLER[s.kulup]; const D = () => gunDurumu(s, s.kulup); /* bugünkü maçın kulvarındaki cezalarla */
  /** Otodaki kararları şu anki duruma göre yeniden verir; elle seçilenlere dokunmaz. */
  const hazirla = () => { s.oto ??= ''; s.elle ??= ''; s.disi = (s.disi ?? []).filter((i) => !ben().oyuncular[i]?.gitti); const m_ = s.menajer?.[s.kulup]; if (m_) { m_.oto = s.oto; m_.elle = s.elle; m_.disi = s.disi; } /* ekrandaki güç, bugünkü seçimlere göre */ s.calisma ??= 'denge'; const d0 = s.taktik.dizilis; const tur = s.on2 && kadroTuru(s); otoUygula(s, s.kulup, s, s.elle); if (s.taktik.dizilis !== d0) kupaYerles(tur); };
  /** Diziliş değişince kupa kadrosu türünü korur: yedekler yine yedek, aynı kadro yine aynı kalır. */
  const kupaYerles = (tur) => { if (tur) s.on2 = tur === 'yedek' ? yedekOn(s, s.kulup, s.taktik.dizilis, s.on) : tur === 'ayni' ? [...s.on] : yeniYer(s.on2); };
  /** Menajer bir kararı kendisi değiştirdi: h, otodaki harfleri. */
  const elle = (...h) => { h.forEach((x) => elleYap(s, x)); hazirla(); sakla(); };
  const bitti = () => s.hafta >= HAFTA;
  /** Grup sezonunu kayıtlardan yeniden kurar. */
  const yenile = () => { if (g.ekran?.()) { s = null; return; } if (g.secimAcik()) { s = null; return; } const n = g.gun(); s = sezonuKur(g.L(), n, g.ben); coin = g.coin(s); if (s.kulup < 0) { sekme = 'lig'; return; } const v = temizKarar(g.L().karar?.[n]?.[g.ben], s.kulup); if (v && !v.yalniz) { s.taktik = v.taktik; s.on = v.on; s.on2 = ikiMac(s, s.kulup) ? v.on2 : null; s.calisma = v.calisma; s.oto = v.oto; s.elle = v.elle; s.disi = v.disi; if (v.gorev) gorevKoy(s, v.gorev); } hazirla(); if (g.gir?.({ t: s.taktik, on: s.on, c: s.calisma, o: s.oto, ...(s.gorev ? { r: gorevYaz(s.gorev) } : {}) })) s.giris[s.kulup] = seriIlerle(s.giris[s.kulup], true); };
  /** Taktik ekranında kupa maçının kadrosu mu kuruluyor? Aşağıdakiler o kadroyu ve oyuncuların o maçtaki beklenen durumunu verir. */
  const kk = () => kk1 && sekme === 'taktik' && tk1 === 'plan' && !!ikiMac(s, s.kulup);
  const onu = () => (kk() ? kupaOn(s) : s.on); const Dk = () => (kk() ? tahminiDurum(s) : D()); const onKoy = (l) => { if (kk()) s.on2 = l; else s.on = l; };
  const menAd = (k) => (g && s.menajer?.[k] ? g.ad(s.menajer[k].u) : '');
  const kadrom = () => ben().oyuncular.filter((o) => !o.gitti);
  /** Sezon bitince ödüller bir kez yazılır: lig ve kupa şampiyonluğu. */
  const oduller = () => { const l = []; const yer = puanDurumu(s.sonuc).findIndex((x) => x.k === s.kulup); if (yer < 3) l.push([['Süper Lig şampiyonluğu', 'Süper Lig ikinciliği', 'Süper Lig üçüncülüğü'][yer], LIG_ODUL[yer]]); const c = kupasi(s.kupa, s.kulup); if (c && kupaSampiyonu(s.kupa[c]) === s.kulup) l.push([`${KUPA[c].ad} şampiyonluğu`, KUPA[c].coin]); if (tkSampiyonu(s.tk) === s.kulup) l.push(['Türkiye Kupası şampiyonluğu', TK_ODUL[0]]); if (tkFinalisti(s.tk) === s.kulup) l.push(['Türkiye Kupası finali', TK_ODUL[1]]); return l; };
  const sezonSonu = () => { if (g || !bitti() || s.odendi) return; s.odendi = 1; coin += oduller().reduce((t, x) => t + x[1], 0); onceki = sezonSirasi(s); sezonNo = s.no + 1; cuzdanYaz(); };
  const benimMac = (h) => FIKSTUR[h].find((m) => m.e === s.kulup || m.d === s.kulup);

  // ---------- Kulüp seçimi ----------
  /** 18 arma halkası: dokununca kulüp seçilir, ortada o kulübün futbolcusu durur. */
  const halka = (k) => `<div class="halka"><div class="orta3">${uc ? '<div class="uc-yer" data-uc="vitrin"></div>' : ''}</div>${KULUPLER.slice(0, LIG_N).map((x, i) => { const a = (i / LIG_N) * Math.PI * 2 - Math.PI / 2; return `<button id="r-${i}" data-kulup="${i}" data-halka="1" aria-label="${x.ad}" aria-pressed="${i === k}" style="left:${(50 + Math.cos(a) * 42).toFixed(2)}%;top:${(50 + Math.sin(a) * 42).toFixed(2)}%">${arma(i)}</button>`; }).join('')}</div><div class="secili" aria-live="polite">${arma(k, 'orta')}<b>${KULUPLER[k].ad}</b><span>Hedef: ${hedefYazi(KULUP_BILGI[k].hedef)}</span><strong>${KULUP_BILGI[k].guc}<small>güç</small></strong></div>`;
  const kupaAdi = (k) => { const c = Object.entries(katilanlar(onceki)).find(([, l]) => l.includes(k))?.[0]; return c ? KUPA[c].ad : ''; };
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
  const menajerTablo = () => { const l = menajerler(s); return `<h2>Menajerler</h2><p class="aciklama">Hedefini tutturan 100 puan alır; hedefin üstündeki her sıra 10 puan ekler. Sezon sonunda ilk sıradaki, sezonun menajeri olur.</p><ol class="kral">${l.map((x) => `<li class="${x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${takimAc(x.k, `<span>${esc(g.ad(x.u))} <small>${KULUPLER[x.k].ad}, ${x.sira}. sırada</small></span>`)}</span><b>${x.puan}</b></li>`).join('')}</ol>`; };

  // ---------- Saha ----------
  const forma = (i, sIx, yer) => {
    if (i === null) return `<button class="forma bos" id="f-${sIx}" data-yer="${sIx}" aria-pressed="${secili === sIx}" aria-label="Boş yer, ${yerAdi(s.taktik.dizilis, sIx)}"><i>+</i><b>Boş</b></button>`;
    const o = ben().oyuncular[i]; const d = D()[i]; const g = Math.round(yerGucu(o, yer)); const [a, b] = ben().renk; const zem = yer === 'K' ? '#2b2b2b' : a; const kn = Math.round(d.kond);
    return `<button class="forma" id="f-${sIx}" data-yer="${sIx}" aria-pressed="${secili === sIx}" aria-label="${esc(o.ad)}, ${yerAdi(s.taktik.dizilis, sIx)}, güç ${g}, kondisyon ${kn}"><i style="background:${zem};color:${yazi(zem)};border-color:${yer === 'K' ? '#fff' : b}">${noYaz(o)}</i><b>${esc(kisaAd(o.ad))}</b><span class="${g < o.guc - 4 ? 'kotu' : ''}">${g}</span><u class="${kn < 70 ? 'az' : kn < 84 ? 'orta' : ''}"><s style="width:${kn}%"></s></u></button>`;
  };
  const kisi3 = (ix, ic, ad, ek = '') => `<button class="k3" id="f-${ix}" data-k3="${ix}" ${ek} aria-label="${esc(ad)}">${ic}</button>`;
  const cip = (o, sag, u = '') => `<b><i>${o.no}</i>${esc(kisaAd(o.ad))}</b><span class="${sag.c ?? ''}">${sag.y}</span>${u}`;
  function saha() {
    if (uc) { const yer = yerler(s.taktik.dizilis); return `<div class="saha3${DIZILIS[s.taktik.dizilis].length > 3 ? ' dort' : ''}"><div class="uc-yer" data-uc="kadro"></div>${onu().map((i, ix) => { const ek = `data-yer="${ix}" aria-pressed="${secili === ix}"`; if (i === null) return kisi3(ix, '<b>Boş yer</b>', `Boş yer, ${yerAdi(s.taktik.dizilis, ix)}`, ek); const o = ben().oyuncular[i]; const g = Math.round(yerGucu(o, yer[ix])); const kn = Math.round(Dk()[i].kond); return kisi3(ix, cip({ no: yerKisa(s.taktik.dizilis, ix), ad: kisaAd(o.ad).replace(/^(\p{Lu}\. ?)+/u, '') }, { y: g, c: g < o.guc - 4 || !oynar(Dk()[i]) ? 'kotu' : '' }, `<u class="${kn < 70 ? 'az' : kn < 84 ? 'orta' : ''}"><s style="width:${kn}%"></s></u>`), `${o.ad}, ${yerAdi(s.taktik.dizilis, ix)}, güç ${g}, kondisyon ${kn}${oynar(Dk()[i]) ? '' : ', oynayamaz'}`, ek); }).join('')}</div>`; }
    const yer = yerler(s.taktik.dizilis); let n = 1; const hat = DIZILIS[s.taktik.dizilis].map(([, k]) => { const x = []; for (let j = 0; j < k; j++) x.push(n++); return x; });
    return `<div class="saha"><svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".6"><rect x="3" y="2" width="94" height="116"/><path d="M3 60H97M28 2V18H72V2M28 118V102H72V118M40 2V8H60V2M40 118V112H60V118"/><ellipse cx="50" cy="60" rx="13" ry="11"/></g></svg>
      ${[...hat].reverse().map((h) => `<div class="hat">${h.map((ix) => forma(onu()[ix], ix, yer[ix])).join('')}</div>`).join('')}<div class="hat">${forma(onu()[0], 0, 'K')}</div></div>`;
  }
  const rozet = (d) => (d.sakat ? `<em class="kirmizi">Sakat, ${d.sakat} maç</em>` : cezaYaz(d) ? `<em class="kirmizi">Cezalı: ${cezaYaz(d)}</em>` : d.sari % 4 === 3 ? '<em>Ligde sarı kart sınırında</em>' : '');
  const satir = (o) => { const d = s.durum[s.kulup][o.i]; const y = yetenek(o);
    return `<div class="oyuncu"><span class="no">${noYaz(o)}</span><span class="ad"><b>${esc(o.ad)}${yildizi(o)}${o.i === kaptani(s, s.kulup) ? '<i class="kpt">Kaptan</i>' : ''}${gencEtiketi(o)}</b><small>${[mevkiKod(o), o.yas ? `${o.yas} yaş` : '', o.art ? `▲ ${o.art} gelişti` : '', s.on.includes(o.i) ? 'ilk 11’de' : ''].filter(Boolean).join(', ')}</small>${o.form > 0 ? `<em>Gerçekte formda, +${o.form} güç</em> ` : o.form < 0 ? `<em>Gerçekte formsuz, −${-o.form} güç</em> ` : ''}${rozet(d)}</span><span class="kon"><small>Kondisyon</small>${Math.round(d.kond)}</span><span class="gc" title="${y.h === null ? '' : `Hücum ${y.h}, savunma ${y.s}`}">${o.guc}</span></div>`; };
  const eksikNot = () => { const n = s.on.filter((i) => i === null || !oynar(Dk()[i])).length; return n ? `<p class="uyari" role="status">${n} oyuncun oynayamıyor. Taktik sekmesinden değiştirmezsen maçta yerini yardımcı antrenör doldurur.</p>` : ''; };
  const bugunGuc = () => { const on = onu(); const Dn = Dk(); const yer = yerler(s.taktik.dizilis); const ek = gucEki(s, s.kulup, on, s.taktik.dizilis, true); return Math.round(on.reduce((a, i, ix) => a + (i === null ? 40 : etkin({ o: ben().oyuncular[i], yer: yer[ix], ...Dn[i], hoca: ek(ben().oyuncular[i]) })), 0) / 11); };

  function kulup() {
    const t = puanDurumu(s.sonuc); const sira = t.findIndex((x) => x.k === s.kulup) + 1;
    return `<section>${sicak()}${antSerit()}${yardimciSerit(s)}${teklifNot()}<div class="ozet dortlu"><div><small>Sıra</small><b>${s.hafta ? `${sira}.` : '–'}</b></div><div><small>Hedef</small><b>${hedefYazi(KULUP_BILGI[s.kulup].hedef)}</b></div><div><small>Bugünkü güç</small><b>${bugunGuc()}</b></div><div><small>Yaş ortalaması</small><b>${yasYaz(kadrom())}</b><small>İlk 11: ${yasYaz(s.on.map((i) => ben().oyuncular[i]))}</small></div></div>${g && !bitti() ? seriKarti(s, s.kulup) : ''}
      ${eksikNot()}${mesaj && mesaj !== 'menu' ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${s.firsat.l.filter((x) => x.alici !== s.kulup && x.teklif.some(([b]) => b === s.kulup)).map((x) => `<p class="uyari" role="status">${esc(KULUPLER[x.k].oyuncular[x.i].ad)} için teklifin geçildi, fiyat ${para(x.p)}. Transfer sekmesinden yükseltebilirsin.</p>`).join('')}${donem(s) >= 0 && !s.hafta && !mesaj ? '<p class="bilgi">Transfer dönemi açık. Kasandaki parayla Transfer sekmesinden oyuncu alabilirsin.</p>' : ''}
      <div class="ikili"><div>${uc ? `<div class="vitrin"><div class="uc-yer" data-uc="vitrin" data-k="${s.kulup}"></div><div class="vit-ad">${arma(s.kulup, 'orta')}<b>${ben().ad}</b><span>${esc(tesisi(ben()).stat)}</span></div></div>` : ''}${altyapiKarti(s, { esc, arma })}</div><div class="liste"><div class="bas"><h3>Bütün kadro</h3><span>${kadrom().length} oyuncu</span></div>${s.kur?.form ? `<p class="aciklama">Oyuncuların formu, ${s.kur.h}. haftadan sonra ${new Date(`${s.kur.form}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} günkü gerçek formlarına göre yenilendi.</p>` : ''}${mevkiGruplari(kadrom()).map((x) => `<h4>${x.ad}</h4>${x.l.map((o) => satir(o)).join('')}`).join('')}</div></div></section>`;
  }

  /** Günde üç antrenman: bugünkü durum; tek kişilik ligde ve provada null. */
  const antDurum = () => (g && !bitti() ? g.antrenman?.() ?? null : null);
  const antSerit = () => { const x = antDurum()?.l.find((y) => y.d === 'acik'); return x ? `<div class="yardimci ant-serit"><p><b>Antrenman saati</b>Takımın sahada, ${kapanis(x)}.</p><button data-is="antgit" id="antgit">Antrenmana git</button></div>` : ''; };
  const benimTeklif = () => (g && donem(s) >= 0 ? s.teklif.filter((t) => t.k === s.kulup).length : 0);
  const teklifNot = () => { const n = benimTeklif(); return n ? `<p class="uyari" role="status">Arkadaşlarından ${n} oyuncu teklifi var. ${s.oto.includes('y') ? 'Cevap vermezsen maç saatinde oto cevaplar.' : 'Transfer sekmesinde, Sat bölümünde cevapla.'}</p>` : ''; };

  // ---------- Taktik ----------
  /** Rakibin herkesin gördüğü son maçındaki planı: karşı hamle buna göre kurulur. */
  const rakipPlani = () => { const im = kk() && ikiMac(s, s.kulup); const r = bitti() ? null : im ? (im.e === s.kulup ? im.d : im.e) : rakibi(s, s.kulup); if (r === null) return '<p>Her taktiğin iyi ve kötü geldiği bir rakip var. Bugün maçın yok.</p>'; const t = s.sonT?.[r]; const o = (v) => (v < 40 ? 'düşük' : v > 60 ? 'yüksek' : 'orta'); return `<div class="rakip-plan">${arma(r, 'orta')}<p><b>${im ? 'Kupadaki' : 'Bugünkü'} rakip: ${KULUPLER[r].ad}</b><span>${t ? `Son maçında ${t.dizilis} ve ${TARZ[t.tarz].ad.toLocaleLowerCase('tr')} oynadı. Savunması ${CIZGI[t.cizgi].toLocaleLowerCase('tr')}, baskısı ${o(t.baski)}, temposu ${o(t.tempo)}.` : 'Henüz maç oynamadı, planı bilinmiyor.'}</span></p></div>`; };
  const as11Kond = () => { const l = s.on.filter((i) => i !== null); return l.reduce((t, i) => t + D()[i].kond, 0) / (l.length || 1); };
  function taktik() {
    const ust = `<div class="sec ust3">${[['plan', 'Oyun planı'], ['antrenman', 'Antrenman'], ['taraftar', 'Taraftar'], ['gorev', 'Görevler']].map(([v, ad]) => `<button data-tk1="${v}" id="tk1-${v}" aria-pressed="${tk1 === v}">${ad}</button>`).join('')}</div>`;
    if (tk1 === 'antrenman') return `<section class="taktik">${ust}${bitti() ? '<h2>Antrenman</h2><p>Sezon bitti, oyuncular tatilde.</p>' : antrenmanEkrani(s, { kond: as11Kond(), tesis: esc(tesisi(ben()).tesis), uc: !!uc, ant: antDurum(), antS }) + ozelEkrani(s, { coin, gercek: !!g && !g.prova, soru, mesaj, oy: ozOy, esc })}</section>`;
    if (tk1 === 'taraftar') return `<section class="taktik">${ust}${bitti() ? '<h2>Taraftar</h2><p>Sezon bitti, tribünler boş.</p>' : tribunEkrani(s, { coin, gercek: !!g && !g.prova, uc: !!uc, soru, mesaj, grup: { l: gruplarK(s.kulup) ?? {}, yazi: gyazi } })}</section>`;
    if (tk1 === 'gorev') return `<section class="taktik">${ust}${gorevEkrani(s, { esc, uc: !!uc, oy: grOy, sirt: grSirt })}</section>`;
    const Dn = Dk(); const on = onu(); const d = s.taktik.dizilis; const yr = yerler(d); const y0 = secili === null ? null : yr[secili]; const deger_ = (o) => (y0 ? yerGucu(o, y0) - (100 - Dn[o.i].kond) * 0.2 : 'KDOF'.indexOf(o.mv[0]) * -200 + o.guc);
    const kulube = new Set(yedekler(ben(), disla(Dn, s.disi), on));
    const yd = kadrom().filter((o) => !on.includes(o.i)).sort((a, b) => kulube.has(b.i) - kulube.has(a.i) || oynar(Dk()[b.i]) - oynar(Dk()[a.i]) || deger_(b) - deger_(a)).map((o) => { const x = Dn[o.i]; const g_ = Math.round(y0 ? yerGucu(o, y0) : o.guc); return { i: o.i, no: noYaz(o), ad: esc(kisaAd(o.ad)), mevki: mevkiYaz(o), dis: s.disi.includes(o.i) ? 'Çıkardın' : kulube.has(o.i) ? '' : 'Kadro dışı', guc: g_, kond: Math.round(x.kond), neden: x.sakat ? `Sakat, ${x.sakat} maç` : x.ceza ? `Cezalı, ${x.ceza} maç` : oynar(x) ? '' : 'Oynayamaz', kotu: g_ < o.guc - 4 }; });
    const pano = { kadro: () => `<div class="tp-bas"><h3>${secili === null ? 'Yedekler' : `${yerAdi(d, secili)} için`}</h3>${!kk() && s.oto.includes('k') && !s.elle.includes('k') ? '' : '<button data-is="yardimci" id="yardimci">En iyi 11’i kur</button>'}${kk() ? '' : otoDug(s, 'k')}</div>${kk() ? '' : otoNot(s, 'k')}${secY !== null ? `<div class="yd-is"><button data-is="disi" id="yd-disi">${s.disi.includes(secY) ? 'Yedeklere geri al' : 'Yedeklerden çıkar'}</button><span>${esc(kisaAd(ben().oyuncular[secY].ad))}</span></div>` : ''}${yedekSerit(yd, secY)}<p class="tk-not">Maça 9 yedek götürürsün. Bir yedeğe dokunup kadrodan çıkarabilirsin; yerine sıradaki oyuncu girer.${s.disi.length ? ` Çıkardığın: ${s.disi.length} oyuncu.` : ''}</p>`, tarz: () => tarzSec(s), tempo: () => tempoSec(s), savunma: () => savunmaSec(s) };
    return `<section class="taktik">${ust}${kupaKadroSec(s, kk(), { arma, esc })}${eksikNot()}<div class="tk-masa"><div class="tk-saha"><div class="tk-ust"><b>${d}</b><span>Takım gücü <strong>${bugunGuc()}</strong></span>${otoDug(s, 'd')}</div>${dizilisSec(d)}${saha()}<p class="tk-durum" role="status">${mesaj && mesaj !== 'menu' ? mesaj : 'Oyuncuyu sürükle ya da iki oyuncuya sırayla dokun.'}</p>${s.elle.includes('d') ? '' : otoNot(s, 'd')}</div>
      <div class="tk-yan">${taktikSekme(s, tp1)}<div class="tp-pano" role="tabpanel" aria-labelledby="tp-${tp1}">${pano[tp1]()}</div>${kimyaKarti(kk() ? { ...s, on } : s, { esc })}${rakipPlani()}</div></div></section>`;
  }

  // ---------- Lig ----------
  function puan() {
    const t = puanDurumu(s.sonuc); const kr = krallik(s, krl); const blt = biletler(s);
    return `<h2>${s.hafta ? `${s.hafta}. hafta sonunda` : 'Sezon başlıyor'}</h2><div class="ligiki"><div><table><thead><tr><th></th><th class="sol">Kulüp</th><th>O</th><th>Av</th><th>P</th><th class="frm">Son 5</th></tr></thead><tbody>${t.map((x, i) => `<tr class="${x.k === s.kulup ? 'ben' : ''}"><td${blt.has(x.k) ? ` class="blt-${blt.get(x.k)}"` : ''}>${i + 1}</td><td class="sol">${takimAc(x.k, `${arma(x.k, 'mini')}<span class="kad">${KULUPLER[x.k].ad}${menAd(x.k) ? `<small>${esc(menAd(x.k))}</small>` : ''}</span>`)}</td><td>${x.o}</td><td>${x.av > 0 ? '+' : ''}${x.av}</td><td><b>${x.p}</b></td><td class="frm">${x.form.slice(-5).map((f) => `<i class="${f}">${f}</i>`).join('')}</td></tr>`).join('')}</tbody></table>${biletNotu()}</div>
      <div>
      ${bitti() ? '' : `<h3>${s.hafta + 1}. hafta</h3><ul class="skorlar">${FIKSTUR[s.hafta].map((m) => `<li class="${m.e === s.kulup || m.d === s.kulup ? 'ben' : ''}"><span>${KULUPLER[m.e].ad}</span><b>–</b><span>${KULUPLER[m.d].ad}</span></li>`).join('')}</ul>`}
      <h3>Krallık</h3><div class="sec"><button data-krl="gol" id="krl-gol" aria-pressed="${krl === 'gol'}">Gol</button><button data-krl="asist" id="krl-asist" aria-pressed="${krl === 'asist'}">Asist</button></div>${kr.length ? `<ol class="kral">${kr.map((x) => `<li class="${x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${esc(KULUPLER[x.k].oyuncular[x.i].ad)}</span><b>${x.n}</b></li>`).join('')}</ol>` : '<p class="aciklama">İlk maçtan sonra dolar.</p>'}${garajGencleri(s, { esc, arma })}</div></div>${altyapiDagilimi(s, { esc, arma, ad: (u) => g?.ad(u) ?? '' })}`;
  }

  const takimFx = () => fiksturEkrani(s, fxKulup ?? (s.kulup < 0 ? 0 : s.kulup), { arma, esc, stat3, statSatir, tarih: gunTarih, oranli, acik: fxM });
  function lig() { return `<section class="lig"><div class="sec ust3">${[['puan', 'Süper Lig'], ['fikstur', 'Fikstür'], ['haber', 'Haberler'], ['kupa', 'Kupalar'], ['onbir', 'Haftanın 11’i'], ...(g ? [['menajer', 'Menajerler']] : [])].map(([v, ad]) => `<button data-lig1="${v}" id="lig1-${v}" aria-pressed="${lig1 === v}">${ad}</button>`).join('')}</div>${lig1 === 'puan' ? puan() : lig1 === 'fikstur' ? `<div class="sec fx-sec">${[['hafta', 'Haftanın maçları'], ...(s.kupa ? [['avrupa', 'Avrupa maçları']] : []), ['takim', 'Takım fikstürü']].map(([v, ad]) => `<button data-fx1="${v}" id="fx1-${v}" aria-pressed="${fx1 === v}">${ad}</button>`).join('')}</div>${fx1 === 'hafta' ? haftaEkrani(s, fxH, { arma, esc, tarih: gunTarih, menAd, oranli, acik: fxM }) : fx1 === 'avrupa' && s.kupa ? avrupaEkrani(s, fxG, { arma, esc, tarih: gunTarih, menAd, oranli, acik: fxM }) : takimFx()}`  : lig1 === 'haber' ? bulten() : lig1 === 'kupa' ? `<h2>Kupalar</h2>${kupaEkrani(s, kp1, arma, { arma, esc, menAd, tarih: gunTarih, uc })}` : lig1 === 'menajer' && g ? menajerTablo() : onbir()}</section>`; }
  const transfer = () => transferEkrani(s, { esc, arma, coin, grup: g, tr1, ara: araS, soru, mesaj: mesaj === 'menu' ? '' : mesaj });

  // ---------- Haftanın 11'i ----------
  const onbirL = () => (on1 === 'gercek' ? GERCEK.onbir.map(([t, no, p]) => { const k = KULUPLER.findIndex((x) => x.id === t); return { k, o: { ...KULUPLER[k].oyuncular.find((x) => x.no === no), fno: undefined }, p }; }) : (s.onbir ?? []).map(([k, i, p]) => ({ k, o: KULUPLER[k].oyuncular[i], p })));
  function onbir() {
    const l = onbirL(); const yildiz = [...l].sort((a, b) => b.p - a.p)[0]; const ger = on1 === 'gercek'; const ben_ = l.filter((x) => x.k === s.kulup).length;
    return `<div class="onbir"><h2>Haftanın 11’i</h2><div class="sec"><button data-on1="oyun" id="on1-oyun" aria-pressed="${!ger}">Senin ligin</button><button data-on1="gercek" id="on1-gercek" aria-pressed="${ger}">Gerçek lig</button></div>
      <p class="aciklama">${ger ? `Gerçek ${GERCEK.hafta}. haftanın en yüksek puanlıları, 18 kulübün hepsinden.` : l.length ? `${s.hafta}. haftanın en yüksek puanlıları. Seçilen oyuncunun morali artar${ben_ ? `; bu hafta ${ben_} oyuncun listede.` : '.'}` : 'İlk haftayı oynayınca burada en iyi 11 kurulur.'}</p>
      ${l.length ? `<div class="ikili"><div>${uc ? `<div class="saha3"><div class="uc-yer" data-uc="onbir"></div>${l.map((x, i) => kisi3(i, cip(x.o, { y: x.p }), `${x.o.ad}, ${KULUPLER[x.k].ad}, puan ${x.p}`, 'disabled')).join('')}</div>` : ''}</div><div><div class="yildiz">${arma(yildiz.k, 'iri')}<div><small>Haftanın yıldızı</small><b>${esc(yildiz.o.ad)}</b></div><strong>${yildiz.p}</strong></div><ol class="kral">${l.map((x, i) => `<li class="${!ger && x.k === s.kulup ? 'ben' : ''}">${arma(x.k, 'mini')}<span>${esc(x.o.ad)} <small>${mevkiYaz(x.o)}</small></span><b>${x.p}</b></li>`).join('')}</ol></div></div>` : ''}</div>`;
  }

  // ---------- Maç ödülü ----------
  const coinYaz = (n) => n.toLocaleString('tr-TR');
  /** Kendi ekseninde dönen 3B coin: üst üste dizilmiş diskler kalınlığını verir. */
  const COIN3 = `<span class="coin3" aria-hidden="true">${[-3, -2, -1, 0, 1, 2, 3].map((z) => `<i style="transform:translateZ(${z}px)"></i>`).join('')}</span>`;
  /** Son maçın ödülü; canlı sezonda coinin hesaba geçip geçmediğini de söyler. */
  const macOdulHtml = (m) => { const o = macOdulu(m, s.kulup, s); const canliLig = g && !g.prova; const gun = canliLig ? takvim(s, s.kulup).filter((x) => x.skor).at(-1)?.gun : null; const kat = canliLig && gun != null ? coinKati(g.gunSaati(gun)) : 1; return `<div class="mac-odul ${o.tur}">${COIN3}<div><b>+${coinYaz(o.n * kat)} Sevap Coin</b><span>${m.kupa ? `${KUPALAR[m.kupa].ad}, ${MAC_ODUL_AD[o.tur].toLocaleLowerCase('tr')}` : MAC_ODUL_AD[o.tur]} ödülü${o.gol ? `, ${coinYaz(o.gol * kat)} coini attığın gollerden` : ''}${kat > 1 ? `, özel günde ${katYazi(kat)} kat` : ''}.${canliLig ? (g.macOdendi(gun, m.kupa) ? ' Hesabına geçti.' : ' Yönetici Garaj’a girince hesabına geçer.') : ''}</span></div></div>`; };
  const odulNot = (c) => `<div class="mac-odul not">${COIN3}<div><b>${c ? `${KUPALAR[c].ad} ödülü` : 'Maç ödülü'}</b><span>${((o) => `Galibiyet ${coinYaz(o.g)}, ${c === 'tk' ? '' : `beraberlik ${coinYaz(o.b)}, `}yenilgi ${coinYaz(o.m)} coin.${KUPA[c] ? ` Attığın her gol ${coinYaz(GOL_ODUL)} coin.` : ''}`)(MAC_ODUL[c ?? 'lig'])}</span></div></div>`;
  const sezonMacCoini = () => (g ? macOdulleri(s).filter((x) => x.k === s.kulup) : takvim(s, s.kulup).filter((m) => m.skor).map((m) => macOdulu(m, s.kulup, s))).reduce((t, x) => t + x.n, 0);

  // ---------- Maç ----------
  const SESLI = ['b-ses', 'ropses', 'spdene', 'spiker', 'tribun-ses']; // ses çıkaran düğmeler
  const konusma = window.parent?.garajLig?.ses ?? {}; const spiker = spikerKur(konusma); addEventListener('pagehide', spiker.sus); document.addEventListener('visibilitychange', () => { if (document.hidden) { spiker.sus(); tribunSes.kis(0); } });
  /** Tribün sesi: Garaj'da sayfanın ses çıkışından, tek başına oyunda kendi çıkışından çalar. */
  let kendiSes = null; const tribunSes = tribunSesKur(window.parent?.garajLig?.tribun ?? { ortam: () => { const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return null; kendiSes ??= new A(); return { ctx: kendiSes, cikis: kendiSes.destination }; } }); addEventListener('pagehide', tribunSes.sus);
  const sesBasla = (m) => { spiker.basla(m); if (uc) tribunSes.basla(m.trb, statKati(KULUPLER[m.e], m.trb?.stad)); };
  let spAcik = false; kok.addEventListener('toggle', (e) => { if (e.target.id === 'sp-sec') spAcik = e.target.open; }, true);
  try { globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (s && sekme === 'mac' && !canli && !document.activeElement?.matches?.('select')) ciz(); }); } catch { /* ses yok */ }
  /** Maçtan önce spiker seçimi: cihazın Türkçe sesleri ve anlatım tarzı. */
  const spikerSec = () => { if (!spiker.var()) return ''; const { l, ses, tarz } = spiker.secim(); const op = (v, ad, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(ad)}</option>`; return `<details class="sp-sec" id="sp-sec"${spAcik ? ' open' : ''}><summary>Spiker sesi</summary><div><label for="sp-ses">Ses</label><select id="sp-ses">${op('', 'En uygun ses', !ses)}${l.map((x) => op(x.id, x.ad, x.id === ses)).join('')}</select><label for="sp-tarz">Anlatım</label><select id="sp-tarz">${Object.entries(TARZLAR).map(([k, [ad]]) => op(k, ad, k === tarz)).join('')}</select><button data-is="spdene" id="spdene">Sesi dinle</button></div><p class="aciklama">${l.length > 1 ? `Telefonunda ${l.length} Türkçe ses var.` : 'Telefonunda tek Türkçe ses görünüyor.'} Telefonuna yeni Türkçe ses yüklersen burada çıkabilir. Seçtiğin ses haber bülteninde de okur.</p></details>`; };
  const spikerDug = () => (spiker.var() ? `<button data-is="spiker" aria-pressed="${spiker.acik()}">Spiker</button>` : '');
  /** Kulübün taraftar gruplarının adları ve pankartları; menajersiz kulüpte null. */
  const gruplarK = (k) => { const u = s.menajer?.[k]?.u; return (u && g?.gruplar?.(u)) || (k === s.kulup ? s.grupYazi ?? null : null); };
  const statAd = (k) => tesisi(KULUPLER[k]).stat;
  /** Grup sezonunda maç gününün tarihi; tek başına oyunda takvim yoktur. */
  const gunTarih = (n) => (g?.gunSaati ? new Date(g.gunSaati(n)).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'short', weekday: 'short' }) : '');
  const stat3 = (m) => (uc ? `<div class="stat3"><div class="uc-yer" data-uc="stat" data-e="${m.e}" data-d="${m.d}" data-c="${m.c ?? m.kupa ?? ''}"></div></div>` : '');
  const statSatir = (k) => { const x = tesisi(KULUPLER[k]); return `<p class="stat-ad">${esc(x.uzun ? `${x.stat}, ${x.uzun}` : x.stat)}${x.sehir ? `<small>${x.sehir}, ${stadKapasitesi(s, k).toLocaleString('tr-TR')} kişilik</small>` : ''}</p>`; };
  /** Maça gelen taraftar; büyüyen statta artar. */
  const gelenler = (m) => (m.trb ? seyirciSayisi(KULUPLER[m.e], m.trb) : tesisi(KULUPLER[m.e]).kap);
  /** Puan durumunda bir üstündeki ve bir altındaki takımın aynı dakikadaki skoru; yer: '' ekranın sağ üstünde, 'duz' yazılı maçta tabelanın altında. */
  const komsuHtml = (dk, yer = '') => (canli?.komsu?.length ? `<div class="komsu ${yer}" aria-label="Puan durumundaki komşularının canlı skorları">${canli.komsu.map((x, i) => { const sk = canliSkor(x, dk); const ad = (k, t) => `<span class="${x.k.includes(k) ? 'o' : ''}">${t ? '' : arma(k, 'mini')}${KULUPLER[k].kisa}${t ? arma(k, 'mini') : ''}</span>`; return `<div data-km="${i}"><i>${x.sira.map((n) => `${n}.`).join(' ')}</i>${ad(x.e, 0)}<b>${sk.join('-')}</b>${ad(x.d, 1)}</div>`; }).join('')}</div>` : '');
  const komsuYaz = (dk) => { canli.komsu.forEach((x, i) => { const e = document.querySelector(`[data-km="${i}"]`); const y = canliSkor(x, dk).join('-'); const b = e?.querySelector('b'); if (!b || b.textContent === y) return; b.textContent = y; e.classList.remove('gol'); void e.offsetWidth; e.classList.add('gol'); }); };
  const yer3 = () => { const c = canli; const k = [c.m.e, c.m.d]; return `<section class="macta mac3"><div class="ekran"><div class="uc-yer" data-uc="mac"></div><div class="tv"><span>${arma(k[0], 'mini')}<b>${KULUPLER[k[0]].kisa}</b></span><strong id="tv-skor" aria-live="polite">${c.sk.join(' - ')}</strong><span><b>${KULUPLER[k[1]].kisa}</b>${arma(k[1], 'mini')}</span><time id="tv-dk">20.30</time></div>${komsuHtml(c.dk)}<div id="acilis" class="acilis"><b>${esc(tesisi(KULUPLER[k[0]]).stat)}</b><span>${esc([tesisi(KULUPLER[k[0]]).sehir, `${gelenler(c.m).toLocaleString('tr-TR')} taraftar tribünde`].filter(Boolean).join(', '))}</span></div><div id="ad3" class="ad3" hidden></div><div id="tekrar" class="tekrar" hidden>Tekrar</div><div id="gol3" class="gol3" hidden></div></div>
      <div class="hiz"><button data-is="ozet" id="ozet" aria-pressed="${c.ozet}">Özet izle</button><button data-is="dur3" id="dur3" aria-pressed="${c.durak}">${c.durak ? 'Devam et' : 'Durdur'}</button>${spikerDug()}<button data-is="tribun-ses" aria-pressed="${tribunSes.acik()}">Tribün</button><button data-is="sonuc">Sonuca geç</button></div><ul class="olaylar" id="ol3">${[...c.gor].reverse().map((x) => olaySatir(c.m, x)).join('')}<li class="basla"><time>1’</time><span>${esc(statAd(k[0]))}, maç başladı. ${esc(c.m.hakem)} düdüğü çaldı.</span></li></ul></section>`; };
  function haber(b) {
    if (!canli) return; if (b.bitti) { spiker.bitis(canli.m, canli.sk); tribunSes.bitis(canli.sk[0] > canli.sk[1] ? 0 : canli.sk[1] > canli.sk[0] ? 1 : -1); setTimeout(() => canli && bitir(), 900); return; } const q = (i) => document.getElementById(i); if (!q('tv-dk')) return;
    if (!b.acilis && b.dk !== canli.dk) { canli.dk = b.dk; q('tv-dk').textContent = `${b.dk > 90 ? `90+${b.dk - 90}` : b.dk}’`; komsuYaz(b.dk); }
    for (const x of b.yeni) { canli.gor.push(x); q('ol3').insertAdjacentHTML('afterbegin', olaySatir(canli.m, x)); if (x.tur === 'gol' || x.tur === 'penalti') { canli.sk[x.t]++; q('tv-skor').textContent = canli.sk.join(' - '); } }
    spiker.kare(b, canli); tribunSes.kare(b, spiker.konusuyor()); q('acilis').hidden = !b.acilis; q('tekrar').hidden = !b.tekrar; const g = q('gol3'); const gk = b.gol && !b.tekrar && b.kam === 'sevinc' ? b.gol : null; if (gk !== canli.golX) { canli.golX = gk; g.hidden = !gk; if (gk) { const k = KULUPLER[[canli.m.e, canli.m.d][gk.t]]; const o = k.oyuncular[gk.o]; g.innerHTML = `<b>GOL!</b><span>${noYaz(o)} ${esc(o.ad)}</span>`; } }
    const a = q('ad3'); a.hidden = !b.ad || b.acilis; if (b.ad) { const y = `${b.ad.t}|${b.ad.i}`; if (y !== canli.adY) { canli.adY = y; const o = KULUPLER[[canli.m.e, canli.m.d][b.ad.t]].oyuncular[b.ad.i]; a.textContent = `${noYaz(o)} ${kisaAd(o.ad)}`; } a.style.left = `${Math.max(12, Math.min(88, b.ad.yer[0]))}%`; a.style.top = `${b.ad.yer[1]}%`; }
  }
  const tabela = (m, sk, dk) => `<div class="tabela"><div>${arma(m.e, 'iri')}<b>${KULUPLER[m.e].ad}</b></div><div class="skor" aria-live="polite"><strong>${sk ? `${sk[0]} - ${sk[1]}` : 'vs'}</strong><small>${dk}</small></div><div>${arma(m.d, 'iri')}<b>${KULUPLER[m.d].ad}</b></div></div>`;
  const olaySatir = (m, x) => `<li class="${buyuk(x.tur) ? 'buyuk' : ''} ${x.tur} t${x.t}"><time>${x.dk > 90 ? `90+${x.dk - 90}` : x.dk}’</time>${arma([m.e, m.d][x.t], 'mini')}<span>${esc(anlat(m, x))}</span></li>`;
  const oranli = (ad, a, b, ek = '') => `<div class="ist"><b>${a}${ek}</b><span>${ad}</span><b>${b}${ek}</b><i><s style="width:${a + b ? (a / (a + b)) * 100 : 50}%"></s></i></div>`;
  const kalan = () => { const d = Math.max(0, Math.ceil((g.kilit() - g.simdi()) / 60000)); return d >= 60 ? `${Math.floor(d / 60)} saat ${d % 60} dakika kaldı.` : `${d} dakika kaldı.`; };
  /** Ev sahibi avantajı: tribün baskısı ve deplasman yolu, maçtan önce açıkça yazılır. */
  const sahaKart = (m) => { const x = sahaEtkisi(s, m); const evde = m.e === s.kulup; const y = Math.round(x.atm * 100); const en = Math.min(100, Math.round((x.atm / BASKI_TAVAN) * 100)); const R = KULUPLER[evde ? m.d : m.e].ad; const yol = x.yol >= 0.3 ? `${x.km.toLocaleString('tr-TR')} km yol, ${evde ? `${R} oyuncularının` : 'oyuncularının'} maç başındaki kondisyonunu ${x.yol.toLocaleString('tr-TR')} puan düşürür.` : 'İki takım da aynı bölgeden, yol yorgunluğu yok.'; return `<div class="gercek saha-et"><h3>${evde ? 'Ev sahibi avantajı sende' : 'Deplasmandasın'}</h3><div class="ist"><b></b><span>Tribün baskısı</span><b>${y}</b><i><s style="width:${en}%"></s></i></div><p>${evde ? 'Taraftarın golü kolaylaştırır, rakibi zorlar.' : 'Ev sahibinin taraftarı seni zorlar.'} ${yol}</p><small>Tribün baskısı; statın büyüklüğüne, ev sahibinin son beş maçına ve taraftarına yaptığı desteğe göre değişir.</small></div>`; };
  let sonKalan = ''; const kalanEski = (y) => { const e = y === sonKalan; sonKalan = y; return e; };
  // ---------- Haberler ----------
  const kulupU = (u) => { const k = Object.keys(s.menajer ?? {}).find((x) => s.menajer[x].u === u); return k === undefined ? undefined : Number(k); };
  const haberL = () => haberler(s, { menajer: (k) => menAd(k), magazin: magazinHaberleri(s, g?.magazin?.() ?? null, { ad: (u) => g.ad(u), kulup: kulupU, kat: g?.macKati, gizli: g?.yoneticiMi }), basin: roportajHaberleri(g?.roportajlar?.() ?? [], { ad: (u) => g.ad(u), kulup: kulupU }), gundem: gundemHaberleri(s, g?.magazin?.()?.dilim ?? null) });
  /** Bültende okunanlar: aynı menajerin eski röportajları yalnız listede durur. */
  const bultenL = () => haberL().filter((x) => !x.sessiz);
  const gorsel = (x, ilk) => { const m = s.sonMac; if (ilk && x.mac && foto && foto.an === `${s.hafta}|${s.kg}`) return `<img class="h-foto" src="${foto.url}" alt="${esc(`${KULUPLER[m.e].ad} - ${KULUPLER[m.d].ad} maçından bir an`)}">`; const [a, b] = KULUPLER[x.k].renk; const mf = x.u ? g?.foto?.(x.u) : null; if (mf) return `<div class="h-renk h-men" style="--a:${a};--b:${b}"><img src="${esc(mf)}" alt="${esc(g.ad(x.u))}">${arma(x.k, 'mini')}</div>`; return `<div class="h-renk" style="--a:${a};--b:${b}">${arma(x.k, ilk ? 'dev' : 'orta')}${ilk && x.k2 !== undefined ? arma(x.k2, 'dev') : ''}</div>`; };
  const haberKart = (x, i) => `<details class="h-kart ${i ? '' : 'manset'}" ${i ? '' : 'open'}><summary>${gorsel(x, !i)}<span class="h-yazi"><em>${x.bayrak ? bayrakSvg() : ''}${esc(x.etiket)}</em><b>${esc(x.baslik)}</b>${i ? '' : `<span>${esc(x.ozet)}</span>`}</span></summary><div class="h-govde">${i ? `<p>${esc(x.ozet)}</p>` : ''}${x.govde.map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`;
  const haberListe = (mansetli = true) => { const l = haberL(); return l.length ? `<div class="haber-l">${l.map((x, i) => haberKart(x, mansetli ? i : i + 1)).join('')}</div><p class="aciklama">Haberler bu oyunun sonuçlarından yazılır, gerçek haber değildir.</p>` : '<p class="aciklama">İlk maçtan sonra haberler burada çıkar.</p>'; };
  /** Haber bülteni: sayfa değişince yalnız yazılar yenilenir, 3B stüdyo kesilmez. */
  const yayin = yayinKur(konusma); let st3 = null; let fotoR = null; const studyoKapat = () => { st3?.kapat(); st3 = null; };
  const bulten = () => { const l = bultenL(); if (!l.length) return '<h2>Haberler</h2><p class="aciklama">İlk maçtan sonra haber bülteni burada başlar.</p>'; yayin.kur(l); return `${bultenEkrani(s, l, { arma, esc, uc: !!uc, ...yayin.durum(), sesVar: yayin.sesVar() })}<h3>Bütün haberler</h3>${haberListe(false)}`; };
  /** Menajerin fotoğrafı, 3B ekrana konacak resim olarak; yüklenince ekranı yeniler. */
  const menF = new Map(); const menFoto = (u) => { const url = g?.foto?.(u) ?? null; if (!url) return null; let x = menF.get(u); if (x?.y !== url) { const r = new Image(); x = { y: url, r }; menF.set(u, x); r.onload = () => studyoYaz(); r.src = url; } return x.r.complete && x.r.width ? x.r : null; };
  const studyoMen = (k, u, ek = {}) => { const K = KULUPLER[k]; return { no: k, a: K.renk[0], b: K.renk[1], kisa: K.kisa, ad: K.ad, menajer: { ad: u ? g.ad(u) : 'Menajer', foto: u ? menFoto(u) : null }, duygu: 0, ...ek }; };
  const studyoYaz = () => { if (st3 && rop) return st3.haber(studyoMen(s.kulup, g?.ben, { salon: rop.n === 'top' })); const l = bultenL(); if (!st3 || !l.length) return; const p = bultenParca(s, l, yayin.durum().sayfa, { arma, esc }); const x = l[p.i]; if (x.bolum === 'basin') return st3.haber(studyoMen(x.k, x.u, { salon: !!x.salon })); if (x.bolum === 'magazin' && x.u) { const kl = kulupU(x.u); return st3.haber({ ...studyoMen(x.k, x.u), a: '#c2185b', b: '#ff8fc7', kisa: 'Magazin', menajer: { ad: g.ad(x.u), foto: menFoto(x.u), alt: kl === undefined ? 'Garaj üyesi' : `${KULUPLER[kl].ad} menajeri` } }); } const K = KULUPLER[x.k]; const u = !p.i && x.mac && foto?.an === `${s.hafta}|${s.kg}` ? foto.url : null; if (u && fotoR?.src !== u) { fotoR = new Image(); fotoR.onload = studyoYaz; fotoR.src = u; } st3.haber({ bayrak: !!x.bayrak, duygu: x.duygu ?? 0, ...(x.bolum === 'magazin' ? { a: '#c2185b', b: '#ff8fc7', kisa: 'Magazin' } : { a: K.renk[0], b: K.renk[1], kisa: K.kisa }), foto: u && fotoR.complete && fotoR.width ? fotoR : null }); };
  const saatYaz = () => { const e = document.getElementById('b-saat'); const t = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); if (e && e.textContent !== t) e.textContent = t; };
  function yayinYaz() {
    const b = kok.querySelector('.bulten:not(.rop)'); if (!b) return; const p = bultenParca(s, bultenL(), yayin.durum().sayfa, { arma, esc }); const q = (x) => document.getElementById(`b-${x}`); const yeni = q('baslik').innerHTML !== p.baslik; for (const x of ['magazin', 'basin']) b.querySelector('.b-ekran').classList.toggle(x, p.bolum === x); b.querySelector('.b-ekran').classList.toggle('bayrakli', !!bultenL()[p.i].bayrak); for (const x of b.querySelectorAll('[data-bolum]')) x.setAttribute('aria-pressed', x.dataset.bolum === p.bolum); for (const x of ['etiket', 'baslik', 'metin', 'pano', 'yer']) if (q(x).innerHTML !== p[x]) q(x).innerHTML = p[x];
    for (const e of [q('metin'), ...(yeni ? [q('baslik').parentElement, q('pano')] : [])]) { e.classList.remove('gel'); void e.offsetWidth; e.classList.add('gel'); } [...q('nokta').children].forEach((e, i) => e.classList.toggle('on', i === p.i)); studyoYaz();
  }
  let yayinda = false; setInterval(() => { const v = !!kok.querySelector('.bulten:not(.rop)') && !document.hidden; if (!v) { if (yayinda) { yayin.birak(); kok.querySelector('#b-ses')?.setAttribute('aria-pressed', 'false'); } yayinda = false; return; } yayinda = true; saatYaz(); if (yayin.kare(performance.now())) yayinYaz(); }, 250); addEventListener('pagehide', yayin.sus);
  const sicak = () => { if (g && izlenen < s.gun) return ''; const x = haberL()[0]; return x ? `<button class="sicak" data-is="habere" id="habere"><em>Sıcak haber</em><span>${esc(x.baslik)}</span></button>` : ''; };
  const basinK = () => basinKarti(s, g?.oturumlar?.() ?? null);
  const gazeteSayfa = (son) => `<section class="gazete"><h2>Maçın ardından</h2>${basinK()}${haberListe()}<button class="ana dev" data-is="devam">${bitti() ? 'Sezon özetine geç' : kupaSirasi(s) ? 'Kupa gecesine geç' : 'Sıradaki maça geç'}</button>${son}</section>`;
  /** Biten maçın sonucu, ödülü ve olayları. */
  const sonMacHtml = (son) => `<div class="sonmac"><h3>${son.kupa ? `${KUPALAR[son.kupa].ad}, ${geceAdi(son.kupa, son.gece).toLocaleLowerCase('tr')}` : `${son.h + 1}. hafta maçın`}</h3>${tabela(son, son.skor, son.pen ? `Penaltılar ${son.pen.join('-')}` : 'Bitti')}${son.pen ? `<p class="bilgi">${KULUPLER[kazanan([son.e, son.d, ...son.skor, ...son.pen])].ad} penaltılarla kazandı.</p>` : ''}${macOdulHtml(son)}<div class="istler">${oranli('Topa sahip olma', son.topa, 100 - son.topa, '%')}${oranli('Şut', ...son.sut)}${oranli('İsabetli şut', ...son.isabet)}</div><ul class="olaylar">${son.olay.filter((x) => !['kacti', 'kurtaris', 'direk', 'degis'].includes(x.tur)).map((x) => olaySatir(son, x)).join('') || '<li><span>Golsüz ve kartsız bir maç.</span></li>'}</ul></div>`;
  /** Oynanmış ama daha izlenmemiş maç; aynı gece iki maç varsa önce Avrupa. */
  const izlenecek = () => (g ? (s.sonMac && izlenen < s.gun && !kupaDisi() ? (s.ilkMac && ilkGor !== s.gun ? s.ilkMac : s.sonMac) : null) : ikinci ? s.sonMac : null);
  function mac() {
    if (canli?.uc) return yer3();
    if (canli) { const { m, dk } = canli; const gor = m.olay.filter((x) => x.dk <= dk); const sk = [0, 1].map((i) => gor.filter((x) => x.t === i && (x.tur === 'gol' || x.tur === 'penalti')).length);
      return `<section class="macta">${tabela(m, sk, `${dk > 90 ? `90+${dk - 90}` : dk}’`)}${komsuHtml(dk, 'duz')}<div class="serit"><s style="width:${Math.min(100, dk / m.son * 100)}%"></s></div><div class="yatay" aria-hidden="true"><em id="top"></em></div><div class="hiz"><button data-is="hiz" id="hiz">${canli.hizli ? 'Normal hız' : 'Hızlandır'}</button>${spikerDug()}<button data-is="sonuc">Sonuca geç</button></div><ul class="olaylar">${gor.reverse().map((x) => olaySatir(m, x)).join('')}<li class="basla"><time>1’</time><span>Maç başladı. ${esc(m.hakem)} düdüğü çaldı.</span></li></ul></section>`; }
    if (izlenecek()) { const y = izlenecek(); const iki = s.ilkMac && y !== s.ilkMac; return `<section class="once"><h2>${iki ? 'Gecenin ikinci maçı' : s.ilkMac ? 'Bu gece iki maçın oynandı' : 'Maçın oynandı'}</h2><p class="stat-ad">${y.kupa ? KUPALAR[y.kupa].ad : `${y.h + 1}. hafta`}</p>${tabela(y, null, '20.30')}<button class="ana dev" data-is="izle">Maçı izle</button><button class="ikincil" data-is="sonucgor">Sonucu göster</button>${spikerSec()}${iki && mesaj !== 'yeni' ? sonMacHtml(s.ilkMac) : ''}</section>`; }
    const oynaDug = () => (!g ? '<button class="ana dev" data-is="oyna">Maçı oyna</button>' : `<p class="bilgi">${g.prova ? 'Kadron ve taktiğin kaydedildi. Hazırsan saati ilerlet.' : `Maçlar 20.30’da başlar. ${kalan()} Kadron ve taktiğin kendiliğinden kaydedilir.`}</p>${g.prova ? '<button class="ana dev" data-is="ilerle">Saati 20.30 yap</button>' : ''}`) + spikerSec();
    const son = s.sonMac; const sonHtml = son && mesaj !== 'yeni' ? sonMacHtml(son) + (s.ilkMac ? sonMacHtml(s.ilkMac) : '') : '';
    if (gazete && son) return gazeteSayfa(sonHtml);
    if (bitti()) { const t = puanDurumu(s.sonuc); const sira = t.findIndex((x) => x.k === s.kulup) + 1; const h = KULUP_BILGI[s.kulup].hedef; const kr = krallik(s)[0];
      return `<section class="final"><h2>${sira === 1 ? 'Şampiyonsun!' : `Sezonu ${sira}. bitirdin`}</h2><div class="kupa">${uc ? '<div class="uc-yer toren" data-uc="toren"></div>' : arma(sira === 1 ? s.kulup : t[0].k, 'dev')}<p>${sira === 1 ? `${ben().ad} ${t[0].p} puanla şampiyon.` : `Şampiyon ${KULUPLER[t[0].k].ad}, ${t[0].p} puan.`}</p></div><div class="ozet"><div><small>Hedefin</small><b>${hedefYazi(h)}</b></div><div><small>Sonuç</small><b>${sira <= h ? 'Tutturdun' : 'Tutmadı'}</b></div><div><small>Menajer puanı</small><b>${menajerPuani(sira, h)}</b></div></div><p>Maçlarından bu sezon toplam ${coinYaz(sezonMacCoini())} coin kazandın.</p>${!g && oduller().length ? `<p class="bilgi">Ödülün: ${oduller().map(([a, c]) => `${a} ${c.toLocaleString('tr-TR')} coin`).join(', ')}.</p>` : ''}${kupaDurumu(s, s.kulup) ? `<p>${kupaDurumu(s, s.kulup)}</p>` : ''}${s.tk ? `<p>${tkDurumu(s, s.kulup)}</p>` : ''}${kr ? `<p>Gol kralı ${esc(KULUPLER[kr.k].oyuncular[kr.i].ad)}, ${kr.n} gol.</p>` : ''}${g && !g.prova ? '' : `<button class="ana" data-is="${g ? 'provasifirla' : 'yeni'}">Yeni sezon için kulüp seç</button>`}${sonHtml}</section>`; }
    if (kupaSirasi(s)) {
      const tur = tkTuru(s.kg); const av = kupaMaci(s.kupa, s.kulup, s.kg); const t0 = tkMaci(s.tk, s.kulup, tur); const tm = t0 && { ...t0, c: 'tk' }; const km = av ?? tm; const gece = av ? s.kg : tur; const kd = kupaDurumu(s, s.kulup); const krk = km && (km.e === s.kulup ? km.d : km.e); const final = km && geceAdi(km.c, gece) === 'Final';
      return `<section class="once"><h2>${km ? KUPALAR[km.c].ad : tur < 0 ? 'Avrupa kupası gecesi' : 'Kupa gecesi'}</h2><p class="stat-ad">${km ? geceAdi(km.c, gece) : ''}${km && !final ? `, ${km.e === s.kulup ? 'iç saha' : 'deplasman'}` : ''}</p>${km ? `${final ? '' : stat3(km) + statSatir(km.e)}${tabela(km, null, '20.30')}${g ? oynaDug() : ''}${basinK()}<p class="on-not">${kadrosu(krk).slice().sort((a, b) => b.guc - a.guc).slice(0, 3).map((o) => esc(o.ad)).join(', ')} karşında. ${!av || s.kg >= LIG_GECE ? 'Berabere biterse penaltılar atılır.' : 'Lig aşamasında ilk 24 yoluna devam eder.'} Bu maç da oyuncularını yorar.</p>${final ? '' : sahaKart(km)}${odulNot(km.c)}${av && tm ? `<div class="gercek tk-ikinci"><h3>Aynı gece ikinci maçın: Türkiye Kupası</h3><p class="stat-ad">${geceAdi('tk', tur)}${tur === 4 ? '' : `, ${tm.e === s.kulup ? 'iç saha' : 'deplasman'}`}</p>${tabela(tm, null, 'Sonra')}<p>Avrupa’da oynayanlar bu maça yorgun çıkar. Kupa için ayrı kadro kurabilir, yedeklerini oynatabilirsin; diziliş ve taktik iki maçta aynıdır.</p><button class="ikincil" data-is="kupakadro">Kupa kadrosunu kur</button></div>${odulNot('tk')}` : ''}${g ? '' : oynaDug()}` : `<p>${kd ?? 'Kulübün bu sezon Avrupa’da değil.'}${tur < 0 ? '' : ` ${tkDurumu(s, s.kulup)}`} Bu gece maçın yok, oyuncuların dinleniyor.</p>${g ? oynaDug() : '<button class="ana dev" data-is="kupagec">Kupa sonuçlarını gör</button>'}`}${sonHtml}</section>`;
    }
    const m = benimMac(s.hafta); const t = puanDurumu(s.sonuc); const rk = m.e === s.kulup ? m.d : m.e; const ger = (k) => { const [a, , p] = GERCEK.puan[KULUPLER[k].id]; const f = GERCEK.form[KULUPLER[k].id]; return `<div><b>${a}. sıra, ${p} puan</b>${f ? `<span class="frmler">${[...f].map((y) => `<i class="${y}">${y}</i>`).join('')}</span>` : ''}</div>`; }; const kart = (k) => { const x = t.find((y) => y.k === k); return `<div><small>${s.hafta ? `${t.indexOf(x) + 1}. sırada, ${x.p} puan` : 'İlk maç'}</small><span class="frmler">${x.form.slice(-5).map((f) => `<i class="${f}">${f}</i>`).join('')}</span></div>`; };
    const fark = KULUP_BILGI[s.kulup].guc - KULUP_BILGI[rk].guc;
    return `<section class="once"><h2>${s.hafta + 1}. hafta, ${m.e === s.kulup ? 'iç saha' : 'deplasman'}</h2>${stat3(m)}${statSatir(m.e)}${tabela(m, null, '20.30')}${g ? oynaDug() : ''}${basinK()}<div class="formlar">${kart(m.e)}${kart(m.d)}</div><p class="on-not">${fark > 5 ? 'Favori sensin.' : fark < -5 ? 'Rakibin kâğıt üstünde daha güçlü.' : 'Güçler birbirine yakın.'} ${macHakemi(s, m).ad} yönetecek.</p>${sahaKart(m)}<div class="gercek"><h3>Gerçek ligde durum</h3><div class="formlar">${ger(m.e)}${ger(m.d)}</div><small>Maç Merkezi, ${GERCEK.hafta}. hafta sonu</small></div>
      ${menAd(rk) ? `<p>Rakip menajer: <b>${esc(menAd(rk))}</b>. Taktiğini 20.30’a kadar kimse göremez.</p>` : ''}${odulNot()}${g ? '' : oynaDug()}${g ? '' : '<button class="ikincil" data-is="gec">5 haftayı yardımcı antrenöre bırak</button><p class="aciklama">Denemede maçı istediğin an oynarsın. Grup sezonunda herkesin maçı 20.30’da başlar.</p>'}${sonHtml}</section>`;
  }

  // ---------- Röportaj ----------
  /** rop: {n: antrenman ya da oturum, l: sorular, y: yanıtlar, soz, c: çalışma}. Spiker sorar, menajer yanıtlar; bitince kayıt gider. */
  const ropSes = soruSesi(konusma); addEventListener('pagehide', ropSes.sus); document.addEventListener('visibilitychange', () => { if (document.hidden) ropSes.sus(); });
  const ropAnt = () => antDurum()?.l.find((x) => x.n === rop.n && x.d === 'acik');
  const ropAcik = () => (OTURUM[rop.n] ? g?.oturumlar?.()?.[rop.n] === false && oturumAcik(s, rop.n) : !!ropAnt());
  const ropBasla = (n) => { rop = { n, l: sorular(s, g.ben, n), y: [], soz: '', c: s.calisma }; if (!ropAcik()) { rop = null; return ciz(); } soru = null; mesaj = ''; yeniSahne = true; ciz(true); };
  const ropKapat = (m = '') => { rop = null; ropSes.sus(); mesaj = m; yeniSahne = true; ciz(true); };
  const ropEkran = () => { const a = ropAnt(); return roportajEkrani(rop, { esc, uc: !!uc, ad: g.ad(g.ben), kulup: ben().ad, bitis: a ? kapanis(a) : '', oto: !!g.otoYanitVar?.(), sesVar: ropSes.var(), sesli: ropSes.sesli() }); };
  const ropSor = () => { const i = rop.y.length; ropSes.sor(rop.l[i]?.s ?? SON_SORU, rop.l[i + 1]?.s ?? (i + 1 === rop.l.length && OTURUM[rop.n]?.soz ? SON_SORU : '')); };
  const ropBitir = (soz) => {
    const { n, l, y, c } = rop; if (!ropAcik()) return ropKapat(OTURUM[n] ? 'Bu röportajın süresi doldu.' : 'Antrenman saati kapandı, yanıtların gönderilmedi.'); const k = kodla(l, y, soz);
    if (OTURUM[n]) g.roportajGonder(n, k); else g.antrenmanGir(n, c, k); ropKapat(g.hata?.() ? '' : OTURUM[n] ? `${OTURUM[n].ad} tamamlandı, Garaj Haber’de yayında.` : `${ANTRENMAN[c].ad} antrenmanı tamamlandı. Röportajın Garaj Haber’de yayında.`);
  };
  const ropYanit = (i) => { rop.y.push(i); if (rop.y.length === rop.l.length && !OTURUM[rop.n]?.soz) return ropBitir(); ciz(); };

  // ---------- Kabuk ----------
  const SEKME = [['kulup', 'Kulübüm', '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3q-4 4-8 0Z"/>'], ['taktik', 'Taktik', '<circle cx="6" cy="6" r="2.5"/><path d="m15 15 5 5m0-5-5 5M9 7q8 0 8 5M6 9v6"/><path d="m4 13 2 3 2-3"/>'], ['mac', 'Maç', '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4.5h-5L8 11ZM12 3v5m4 3 4.6-1.5M14.500 15.500 17 19M9.500 15.500 7 19M8 11 3.400 9.500"/>'], ['transfer', 'Transfer', '<path d="M4 8h14l-4-4M20 16H6l4 4"/>'], ['lig', 'Lig', '<path d="M7 4h10v5q0 6-5 6T7 9ZM7 6H3q0 5 4 5m10-5h4q0 5-4 5m-5 4v5m-4 0h8"/>']];
  const KAYIT_YAZI = { bos: '', gidiyor: 'Kaydediliyor…', tamam: '✓ Seçimlerin kaydedildi', hata: 'Kaydedilemedi, yeniden deneniyor' };
  const kayitKur = () => { g.kayitDinle?.((x) => { const e = document.getElementById('kayit'); if (e) e.textContent = KAYIT_YAZI[x]; }); addEventListener('pagehide', () => g?.kaydet?.()); document.addEventListener('visibilitychange', () => { if (document.hidden) g?.kaydet?.(); }); };
  const geriDug = () => (g?.geri ? '<button data-is="geri" id="geri">Garaj</button>' : '');
  function ciz(uste) {
    const odak = document.activeElement?.id; const ek = g?.ekran?.(); const serit = kok.querySelector('.yedekler'); const seritX = serit && serit.dataset.s === `${secili}` ? serit.scrollLeft : 0;
    if (s) formaKur(s); if (ek) { kok.classList.remove('canli'); kok.innerHTML = `<header><div class="ust">${ligLogo()}<div><h1>Garaj Ligi</h1><p>Trendyol Süper Lig</p></div>${geriDug()}</div></header><main><section class="secim"><h2>${ek.baslik}</h2><p>${ek.yazi}</p>${ek.ek ? `<div class="onay">${ek.ek}</div>` : ''}${g.serit(null)}${tanitimHtml()}</section></main>`; sonVitrin = null; uc?.dur(); return; }
    if (uste) yeniSahne = true; kok.classList.toggle('canli', !!canli?.uc && sekme === 'mac');
    kok.innerHTML = s ? `<header><div class="ust">${s.kulup < 0 ? '' : arma(s.kulup, 'orta')}<div><h1>${s.kulup < 0 ? 'Garaj Ligi' : ben().ad}</h1><p>${g ? (g.prova ? 'Prova' : 'Garaj Ligi') : 'Garaj Ligi'}, ${bitti() ? 'sezon bitti' : kupaSirasi(s) ? 'kupa gecesi' : `${s.hafta + 1}. hafta / ${HAFTA}`}</p>${g?.kayit ? `<p id="kayit" role="status">${KAYIT_YAZI[g.kayit()]}</p>` : ''}</div>${g && !g.prova ? geriDug() : `<button data-is="menu" id="menu" aria-expanded="${mesaj === 'menu'}">Sezon</button>`}</div>${mesaj === 'menu' ? `<div class="menu">${g ? '<p>Prova baştan başlarsa bu sezon silinir. Tek başına oynadığın sezon ayrı durur.</p><button data-is="provasifirla">Provayı baştan başlat</button><button data-is="tek">Tek başına oyuna dön</button>' : '<p>Kulüp değiştirirsen bu sezon silinir, giriş coini geri gelmez.</p><button data-is="sifirla">Sezonu sil, kulüp seç</button>'}${g ? '' : '<button data-is="prova">Grup provasına geç</button>'}<button data-is="menu">Vazgeç</button></div>` : ''}</header><nav aria-label="Bölümler">${SEKME.filter(([k]) => s.kulup >= 0 || k === 'lig').map(([k, ad, d]) => `<button data-sekme="${k}" id="s-${k}" aria-current="${sekme === k ? 'page' : 'false'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>${ad}</button>`).join('')}</nav><main>${kayitVar ? '' : '<p class="uyari">Tarayıcın kaydetmeye izin vermiyor; sayfayı kapatırsan sezon silinir.</p>'}${g?.serit?.(s) ?? ''}${rop ? ropEkran() : takim ? takimEkrani(s, takim.k, { arma, esc, menAd, tarih: gunTarih, uc: !!uc, oy: takim.oy }) : { kulup, taktik, lig, mac, transfer }[sekme]()}</main>`
      : `<header><div class="ust">${ligLogo()}<div><h1>Garaj Ligi</h1><p>Trendyol Süper Lig${g && !g.prova ? '' : ', deneme sürümü'}</p></div>${geriDug()}</div></header><main>${g?.serit?.(null) ?? ''}${mesaj && g && !g.prova ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${g ? grupSecim() : secim()}</main>`;
    const yeniSerit = kok.querySelector('.yedekler'); if (yeniSerit) { yeniSerit.dataset.s = `${secili}`; yeniSerit.scrollLeft = seritX; } if (uste) window.scrollTo(0, 0); if (odak) document.getElementById(odak)?.focus({ preventScroll: true }); tak(); if (rop) ropSor();
  }
  /** Tek 3B tuvali, ekranda ayrılan yere takar. */
  function tak() {
    kadro3 = null; if (!uc) return; const y = kok.querySelector('[data-uc]'); if (!y) { sonVitrin = null; studyoKapat(); uc.dur(); return; } const t = y.dataset.uc; if (t !== 'vitrin') sonVitrin = null;
    if (t === 'studyo') { uc.dur(); st3 ??= studyoAc({ soyle: (t) => (rop ? ropSes : yayin).soyle(t), bos: () => { const b = kok.querySelector('.b-bant'); return b ? b.offsetParent.clientHeight - b.offsetTop : 0; } }); if (st3) { y.append(st3.el); st3.uyan(); studyoYaz(); } return; } studyoKapat(); y.append(uc.el); const ani = yeniSahne; yeniSahne = false;
    const koy = (i, [x, a], [, b]) => { const e = document.getElementById(`f-${i}`); if (e) { e.style.left = `${x}%`; e.style.top = `${b}%`; e.style.setProperty('--h', `${((a - b) / 100) * uc.el.clientHeight}px`); } };
    if (t === 'vitrin') { const no = y.dataset.k; const an = y.dataset.no ? `${no}|${y.dataset.no}|${y.dataset.kap}|${y.dataset.kal}|${y.dataset.sirt}` : no; if (no !== undefined && an === sonVitrin) { uc.uyan(); return; } sonVitrin = an ?? null; const k = KULUPLER[no ?? secKulup ?? KULUP_BILGI.findIndex((x) => x.sira === 1)]; const o = [...k.oyuncular].filter((x) => x.mv !== 'K').sort((a, b) => b.guc - a.guc)[0]; uc.vitrin({ k, no: Number(y.dataset.no) || noYaz(o), kap: y.dataset.kap ? y.dataset.kap === '1' : no !== undefined && s && o.i === kaptani(s, Number(no)), kaleci: y.dataset.kal === '1', sirt: y.dataset.sirt === '1' }); }
    else if (t === 'kadro') kadro3 = uc.kadro({ dizilis: s.taktik.dizilis, l: onu().map((i) => (i === null ? null : { k: ben(), o: ben().oyuncular[i], kap: i === kaptani(kk() ? { ...s, on: onu() } : s, s.kulup) })), secili, koy, ev: ben(), animasyon: ani });
    else if (t === 'antrenman') { const bi = bireydekiler(s, s.kulup).map((i) => ben().oyuncular[i]); uc.antrenman({ ev: ben(), calisma: y.dataset.c, l: s.on.filter((i) => i !== null).map((i) => ben().oyuncular[i]).filter((o) => !bi.includes(o)), birey: bi, rehab: ben().oyuncular[rehabdaki(s, s.kulup)] ?? null }); }
    else if (t === 'onbir') uc.kadro({ dizilis: '4-4-2', l: onbirL().map((x) => ({ k: KULUPLER[x.k], o: x.o })), koy, ev: ben(), animasyon: ani });
    else if (t === 'toren' && y.dataset.tk) { const w = tkSampiyonu(s.tk); uc.toren({ k: KULUPLER[w ?? Math.max(0, s.kulup)], kupaVar: true, tk: true, yalniz: w === null }); }
    else if (t === 'toren') { const x = puanDurumu(s.sonuc)[0].k; uc.toren({ k: ben(), kupaVar: x === s.kulup }); }
    else if (t === 'stat') uc.stat({ gruplar: gruplarK(Number(y.dataset.e)), trb: tribunDurumu(s, Number(y.dataset.e)), ev: KULUPLER[y.dataset.e], dep: KULUPLER[y.dataset.d], lig: y.dataset.c ? KUPALAR[y.dataset.c].ad.toLocaleUpperCase('tr') : undefined, ates: destegi(s, Number(y.dataset.e)).ates === 1 });
    else if (t === 'tribun') { uc.stat({ gruplar: gruplarK(s.kulup), trb: tribunDurumu(s, s.kulup), ev: ben(), dep: KULUPLER[(bitti() ? null : rakibi(s, s.kulup)) ?? (s.kulup ? 0 : 1)], cos: 0.1 + (Number(y.dataset.m) - 50) / 60, ates: y.dataset.a === '1' }); }
    else if (t === 'mac') { if (!canli.kon) { canli.kon = uc.mac(canli.m, KULUPLER, { bildir: haber, gruplar: gruplarK(canli.m.e) }); canli.kon.hiz(canli.ozet ? 7 : 1); } else canli.kon.don(); }
  }
  let saat = null; const dur = () => { clearInterval(saat); saat = null; };
  const bitir = () => { dur(); if (canli?.kon) { const { m } = canli; const url = canli.kon.foto?.(m.e === s.kulup ? 0 : 1); foto = url ? { an: `${s.hafta}|${s.kg}`, url } : null; } gazete = true; sonVitrin = null; uc?.dur(); canli = null; mesaj = ''; ciz(true); };
  const yuru = () => { dur(); saat = setInterval(() => { if (!canli) return dur(); canli.dk++; if (canli.dk > canli.m.son) { spiker.bitis(canli.m, canli.sk); return bitir(); } if (sekme === 'mac') { const yeni = canli.m.olay.filter((x) => x.dk === canli.dk); for (const x of yeni) if (x.tur === 'gol' || x.tur === 'penalti') canli.sk[x.t]++; spiker.kare({ dk: canli.dk, yeni }, canli); ciz(); const x = canli.m.olay.find((y) => y.dk >= canli.dk && y.dk <= canli.dk + 2 && ['gol', 'penalti', 'kurtaris', 'kacti', 'direk'].includes(y.tur)); const e = document.getElementById('top'); if (e) { const p = x ? (x.t ? 6 : 94) : 50 + (canli.m.topa - 50) * 0.5 + Math.sin(canli.dk * 1.9) * 22; e.style.left = `${canli.p ?? 50}%`; e.style.top = `${canli.q ?? 50}%`; void e.offsetWidth; canli.p = p; canli.q = x ? 50 : 50 + Math.cos(canli.dk * 2.7) * 30; e.style.left = `${p}%`; e.style.top = `${canli.q}%`; } if (yeni.some((y) => y.tur === 'gol' || y.tur === 'penalti')) kok.querySelector('.skor')?.classList.add('goool'); } }, canli?.hizli ? 60 : 230); };
  const grupIslem = (x, tamam) => { const once = JSON.stringify([s.tr.length, s.ek, s.teklif.length, s.firsat, s.red]); g.islemYaz(x); yenile(); mesaj = g.hata?.() ? '' : JSON.stringify([s.tr.length, s.ek, s.teklif.length, s.firsat, s.red]) === once ? 'İşlem olmadı; koşullar değişmiş olabilir.' : tamam ?? ''; };
  /** Açık artırmaya teklif: önce kural denetlenir, sonra işlenir ve kimin önde olduğu söylenir. */
  const firsatVer = ({ k, i }, ham) => {
    if (g) yenile(); // pencere açıkken dilim değişmiş olabilir
    const p = Math.round(Number(String(ham).replace(',', '.')) * 10) / 10; const o = KULUPLER[k].oyuncular[i]; const e = firsatEngel(s, s.kulup, k, i, p); if (e) { mesaj = e; return; }
    if (g) grupIslem({ tur: 'teklif', k, i, p }); else { firsatTeklif(s, s.kulup, k, i, p); sakla(); } if (g?.hata?.()) { mesaj = ''; return; }
    const x = firsatBul(s, k, i); mesaj = !x ? 'Artırma kapandı.' : x.alici === s.kulup ? `${esc(o.ad)} için en yüksek teklif senin: ${para(x.p)}.` : `${esc(menAd(x.alici) || KULUPLER[x.alici].ad)} fiyatı ${para(x.p)} yaptı. İstersen yükselt.`;
  };
  /** Menajersiz kulübe teklif: önce kural denetlenir, sonra işlenir ve kulübün cevabı söylenir. */
  const pazarlikVer = ({ k, i }, ham) => {
    const p = Math.round(Number(String(ham).replace(',', '.')) * 10) / 10; const o = KULUPLER[k].oyuncular[i]; if (!(p >= 0.1 && p <= 500)) { mesaj = 'Teklif geçersiz; 0,1 ile 500 arasında bir tutar yaz.'; return; }
    const e = engel(s, s.kulup, k, i, Math.min(p, istenen(s, k, i))); if (e) { mesaj = e; return; } const kac = s.tr.length; const hak = pazarlikHak(s, s.kulup, k, i);
    if (g) { grupIslem({ tur: 'teklif', k, i, p }); if (g.hata?.()) { mesaj = ''; return; } } else { if (!pazarlik(s, s.kulup, k, i, p)) onuYaz(); sakla(); }
    const kalan = pazarlikHak(s, s.kulup, k, i); const t = s.tr.length > kac && s.tr.slice(kac).find((x) => x[0] === k && x[1] === i && x[2] === s.kulup); if (t) mesaj = `Teklifin kabul edildi. ${esc(o.ad)} ${para(t[5])} karşılığında senin kadronda.`; else if (kalan < hak) mesaj = geriYazi(k, kalan); else mesaj = 'İşlem olmadı; koşullar değişmiş olabilir.';
  };
  /** Son gün benim maçım olmadan mı geçti (kupa gecesi)? */
  const kupaDisi = () => s.kg > 0 && s.hafta === KUPA_HAFTA[s.kg - 1] && !(s.sonMac?.kupa && (s.sonMac.kg ?? s.sonMac.gece) === s.kg - 1);
  const oynat = () => { hazirla(); const m = kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s); s.elle = ''; if (!bitti()) otoPazar(s, [[s.kulup, s]]); hazirla(); if (m) { coin += macOdulu(m, s.kulup).n + (s.ilkMac ? macOdulu(s.sonMac, s.kulup).n : 0); cuzdanYaz(); } sezonSonu(); return m; };
  /** Saat 20.30'u geçti ama ekran dünkü günde: eski ekrandan yeni güne işlem yazılmaz. */
  const gunGecti = () => !!g && !canli && !!s && !g.ekran?.() && !g.secimAcik() && g.gun() !== s.gun;
  const yeniGun = () => { if (rop) { rop = null; ropSes.sus(); } soru = null; takim = null; secili = null; secY = null; gyazi = {}; mesaj = ''; yenile(); ciz(true); };
  /** Taraftara, takıma ya da stada coin harcar: grupta kayıt gider, tek başına oyunda deneme coininden düşer. */
  const harcaYap = ({ t, n, i, yazi }) => { if (g) yenile(); if (!fiyatlari(s, s.kulup, t).includes(n)) { mesaj = 'Yeni gün başladı, fiyat değişti. Yeni fiyatla yeniden dene.'; return; } if (coin < n) { mesaj = 'Coinin yetmiyor.'; return; } const kac = () => (s.harcanan ?? []).length; const once = kac(); if (g) { g.islemYaz({ tur: 'harca', t, n, ...(i === undefined ? {} : { i }), ...(yazi ? { yazi } : {}) }); yenile(); } else if (!harcaUygula(s, s.kulup, { t, n, i })) { coin -= n; if (yazi) { const x = (s.grupYazi ??= {})[t[2]] ??= { ad: '', p: '' }; x[t[0] === 'p' ? 'p' : 'ad'] = yazi; } cuzdanYaz(); sakla(); } mesaj = g?.hata?.() ? '' : kac() > once ? (yazi ? (gyazi = { ...gyazi, [t[0] === 'p' ? `p${t[2]}` : t[2]]: undefined }) : 0, t[0] === 't' && yazi ? `${esc(yazi)} tribünde yerini aldı.` : HARCA[t].oldu) : 'İşlem olmadı; koşullar değişmiş olabilir.'; };
  const onayaKay = () => kok.querySelector('.onay')?.scrollIntoView({ block: 'center' });
  /** Bir oyuncuyu sahada ya da yedekten yerine koyar; olmuyorsa nedenini söyler. */
  const koyDene = (a, b) => {
    const kosul = { kaleci: (i) => ben().oyuncular[i].mv === 'K', oynar: (i) => oynar(Dk()[i]) }; const on = onu(); const l = yerDegis(on, a, b, kosul); if (!l) { mesaj = a.yer === 0 || b.yer === 0 || (a.o !== undefined && kosul.kaleci(a.o)) || (b.o !== undefined && kosul.kaleci(b.o)) ? 'Kaleci yalnız kaleciyle değişir.' : ''; return false; }
    const i = a.o ?? (b.o !== undefined ? b.o : on[a.yer]); onKoy(l); s.disi = (s.disi ?? []).filter((x) => !l.includes(x)); secili = null; secY = null; if (kk()) elle('d'); else elle('k', 'd'); const yer = l.indexOf(i); mesaj = yer < 0 ? '' : `${esc(kisaAd(ben().oyuncular[i].ad))}: ${yerAdi(s.taktik.dizilis, yer).toLocaleLowerCase('tr')}`; return true;
  };
  const onuYaz = () => { s.on = duzelt(ben(), D(), s.taktik.dizilis, s.on); };

  kok.addEventListener('error', armaYedek, true);
  kok.addEventListener('click', (e) => {
    if (birakti) { birakti = false; return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (gunGecti()) return yeniGun();
    if (d.fxm) { fxM = fxM === d.fxm ? null : d.fxm; return ciz(); }
    if (d.kulup) { secKulup = Number(d.kulup); return ciz(); }
    if (d.tercih) { const k = Number(d.tercih); secL = secL.includes(k) ? secL.filter((x) => x !== k) : [...secL, k]; return ciz(); }
    if (d.teklif) { const [k, i] = d.teklif.split('|').map(Number); const o = KULUPLER[k].oyuncular[i]; const u = s.insan?.includes(k) ? null : istenen(s, k, i); mesaj = ''; soru = { tur: 'teklif', k, i, bot: u !== null, p: Math.max(0.1, Math.round((u === null ? deger(o) * 1.3 : u * 0.9) * 10) / 10), yazi: u === null ? `${esc(menAd(k))} (${KULUPLER[k].ad}) için ${esc(o.ad)} teklifin. Piyasa değeri ${para(deger(o))}. En az ${para(enAzBedel(o))} vermelisin; üstünde istediğin tutarı yaz, kararı o verir.` : `${KULUPLER[k].ad} kulübüne ${esc(o.ad)} teklifin. Kulüp ${para(u)} istiyor, piyasa değeri ${para(deger(o))}. İstediğin tutarı yaz; kabul ederlerse transfer hemen biter. Bugün ${pazarlikHak(s, s.kulup, k, i)} teklif hakkın var.`, evet: 'Teklifi gönder' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.firsat) { const [k, i] = d.firsat.split('|').map(Number); const x = firsatBul(s, k, i); if (!x) return ciz(); const o = KULUPLER[k].oyuncular[i]; soru = { tur: 'firsat', k, i, p: enAz(x), yazi: `${esc(o.ad)} için teklifin. Değeri ${para(deger(o))}, en az ${para(enAz(x))} vermelisin.`, evet: 'Teklifi ver' }; mesaj = ''; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.cek) { const [k, i] = d.cek.split('|').map(Number); const o = KULUPLER[k].oyuncular[i]; soru = null; const x0 = firsatBul(s, k, i); if (!x0?.teklif.some(([a]) => a === s.kulup)) { mesaj = 'Bu teklif artık geçerli değil.'; return ciz(true); } if (g) grupIslem({ tur: 'ret', k, i }); else { firsatCek(s, s.kulup, k, i); sakla(); } if (g?.hata?.()) { mesaj = ''; return ciz(true); } mesaj = `${esc(o.ad)} teklifini geri çektin. Kasanda ${para(bosKasa(s, s.kulup))} serbest.`; return ciz(true); }
    if (d.kabul) { const t = s.teklif.find((x) => x.id === d.kabul); if (!t) return ciz(); soru = { tur: 'kabul', r: t.id, yazi: `${esc(ben().oyuncular[t.i].ad)}, ${esc(menAd(t.alici))} (${KULUPLER[t.alici].ad}) takımına ${para(t.p)} karşılığında gitsin mi? Geri alınamaz.`, evet: 'Kabul et' }; ciz(); return onayaKay(); }
    if (d.ret) { grupIslem({ tur: 'ret', r: d.ret }, 'Teklifi reddettin.'); return ciz(true); }
    if (d.oto) { otoDokun(s, d.oto); hazirla(); secili = null; mesaj = ''; sakla(); return ciz(); }
    if (d.calisma) { s.calisma = d.calisma; elle('a'); return ciz(); }
    if (d.antgir) return ropBasla(Number(d.antgir)); if (d.rop) return ropBasla(d.rop); if (d.yanit && rop) return ropYanit(Number(d.yanit));
    if (d.gad) { const y = grupYaziTemiz(gyazi[d.gad]); if (!y) mesaj = 'Grubun adı en az 3 harf olmalı.'; else { if (g) g.grupAdiYaz(d.gad, y); else { ((s.grupYazi ??= {})[d.gad] ??= { ad: '', p: '' }).ad = y; sakla(); } gyazi[d.gad] = undefined; mesaj = g?.hata?.() ? '' : `Grubun yeni adı: ${esc(y)}.`; } ciz(); return kok.querySelector('.bilgi[role=status]')?.scrollIntoView({ block: 'center' }); }
    if (d.tk1) { tk1 = d.tk1; soru = null; mesaj = ''; return ciz(true); }
    if (d.harca) { const [t, x, y] = d.harca.split('|'); const n = Number(x); const i = y === undefined ? undefined : Number(y); if (harcaEngel(s, s.kulup, t, n, i) || coin < n) return ciz(); mesaj = ''; const pk = /^pk[a-d]$/.test(t); const metin = pk || (/^tg[a-d]$/.test(t) && !grupSeviyesi(s, s.kulup, t[2])) ? grupYaziTemiz(gyazi[pk ? `p${t[2]}` : t[2]]) : undefined; if (metin === null) { mesaj = pk ? 'Önce pankarta ne yazılacağını yaz; en az 3 harf.' : 'Önce grubuna ad ver; en az 3 harf.'; ciz(); return kok.querySelector('.bilgi[role=status]')?.scrollIntoView({ block: 'center' }); }
      const grAd = /^(tg|pk)[a-d]$/.test(t) ? esc(pk ? `“${metin}” pankartı` : `${metin ?? gruplarK(s.kulup)?.[t[2]]?.ad ?? 'Taraftar'} grubu`) : ''; soru = { tur: 'harca', t, n, i, metin, yazi: `${i === undefined ? '' : `${esc(ben().oyuncular[i].ad)}: `}${grAd || HARCA[t].ad} için ${n.toLocaleString('tr-TR')} coin harcansın mı? Bakiyen ${(coin - n).toLocaleString('tr-TR')} coin kalır, geri alınamaz.`, evet: 'Harca' }; ciz(); return onayaKay(); }
    if (d.lig1) { lig1 = d.lig1; yeniSahne = true; return ciz(); }
    if (d.kk) { kk1 = d.kk === '1'; secili = null; secY = null; mesaj = ''; yeniSahne = true; return ciz(); }
    if (d.kp) { kp1 = d.kp; return ciz(); }
    if (d.tr1) { tr1 = d.tr1; soru = null; mesaj = ''; return ciz(); }
    if (d.al) { const [k, i] = d.al.split('|').map(Number); const o = KULUPLER[k].oyuncular[i]; soru = { tur: 'al', k, i, yazi: `${esc(o.ad)}, ${KULUPLER[k].ad} kulübünden ${para(istenen(s, k, i))} karşılığında alınsın mı?`, evet: 'Transfer et' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.tret) { const i = Number(d.tret); const ad = esc(ben().oyuncular[i].ad); soru = null; const oldu = `${ad} için gelen teklifi reddettin.`; if (g) { grupIslem({ tur: 'ret', k: s.kulup, i }, oldu); if (g.hata?.()) mesaj = ''; } else { mesaj = teklifRet(s, s.kulup, i) ?? oldu; sakla(); } return ciz(); }
    if (d.bolum) { yayin.bolum(d.bolum); return yayinYaz(); }
    if (d.sat) { const i = Number(d.sat); const t = teklif(s, s.kulup, i); soru = { tur: 'sat', i, yazi: `${esc(ben().oyuncular[i].ad)}, ${KULUPLER[t.k].ad} kulübüne ${para(t.ucret)} karşılığında satılsın mı?`, evet: 'Sat' }; ciz(); return kok.querySelector('.onay')?.scrollIntoView({ block: 'center' }); }
    if (d.coin && g) { const n = Number(d.coin); soru = { tur: 'coin', n, yazi: `${n.toLocaleString('tr-TR')} coin kasana ${para(n / COIN_M)} olarak eklensin mi? Bakiyen ${(coin - n).toLocaleString('tr-TR')} coin kalır, geri alınamaz.`, evet: 'Kasaya ekle' }; ciz(); return onayaKay(); }
    if (d.coin) { const n = coinEkle(s, s.kulup, Math.min(Number(d.coin), coin)); coin -= n; cuzdanYaz(); sakla(); mesaj = `${n.toLocaleString('tr-TR')} coin, kasana ${para(n / COIN_M)} olarak eklendi.`; return ciz(); }
    if (d.takim) { const k = Number(d.takim); if (k === s.kulup) { sekme = 'kulup'; return ciz(true); } takim = { k, oy: null, y: window.scrollY, ac: b.id }; return ciz(true); }
    if (d.toy) { takim.oy = Number(d.toy); ciz(); return kok.querySelector('.tm-sol').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    if (d.fno) { const o = gorevYuzu(s, grOy); gorevKoy(s, { ...gorevOku(''), ...s.gorev, forma: formaVer(s, o.i, Number(d.fno)) }); grOy = o.i; grSirt = true; sakla(); return ciz(); }
    if (d.sekme) { if (rop) { rop = null; ropSes.sus(); } grOy = null; sekme = d.sekme; takim = null; secili = null; secY = null; fxH = fxG = null; soru = null; if (mesaj !== 'menu') mesaj = ''; return ciz(true); }
    if (d.on1) { on1 = d.on1; yeniSahne = true; return ciz(); }
    if (d.krl) { krl = d.krl; return ciz(); }
    if (d.t) { s.taktik[d.t] = d.v; elle(d.t === 'tarz' ? 't' : 's'); return ciz(); }
    if (d.yer) { const n = Number(d.yer); const a = secY !== null ? { o: secY } : secili !== null ? { yer: secili } : null; if (secili === n) secili = null; else if (!a || !koyDene(a, { yer: n })) { secili = n; secY = null; tp1 = 'kadro'; } return ciz(); }
    if (d.oyuncu) { const i = Number(d.oyuncu); if (secili !== null) koyDene({ o: i }, { yer: secili }); else { secY = secY === i ? null : i; mesaj = secY === null ? '' : `${esc(kisaAd(ben().oyuncular[i].ad))} için sahada bir yere dokun.`; } return ciz(); }
    if (d.tp) { tp1 = d.tp; secili = null; secY = null; return ciz(); }
    if (d.dizilis) return dizilisDegis(d.dizilis);
    if (d.fx1) { fx1 = d.fx1; yeniSahne = true; return ciz(); }
    if (d.fxh) { fxH = Number(d.fxh); return ciz(); }
    if (d.fxg) { fxG = Number(d.fxg); return ciz(); }
    if (d.is?.startsWith('g-')) { g.eylem(d.is.slice(2), s); return; }
    if (SESLI.includes(d.is) && window.parent?.garajLig?.sesiAc?.() && b.getAttribute('aria-pressed') === 'true') { const x = { ropses: ropSes, 'tribun-ses': tribunSes }[d.is]; x?.degistir(); x?.degistir(); return; } // Garaj'ın sesi kapalıydı: açıldı, düğme açık kalır
    switch (d.is) {
      case 'geri': return g.geri();
      case 'takimkapa': { const { y } = takim; takim = null; ciz(); return window.scrollTo(0, y); }
      case 'aradaha': araS.n += SAYFA; return araYaz();
      case 'arasil': araS = { f: ARA_ILK, n: SAYFA }; return ciz();
      case 'onayla': { const q = soru; if (q?.tur === 'harca') { soru = null; harcaYap({ ...q, yazi: q.metin }); return ciz(); } if (q?.tur === 'firsat') { const p = document.getElementById('teklif-p').value; soru = null; firsatVer(q, p); return ciz(true); } if (q?.tur === 'teklif' && q.bot) { const p = document.getElementById('teklif-p').value; soru = null; pazarlikVer(q, p); return ciz(); } if (q?.tur === 'kabul' || q?.tur === 'coin') { soru = null; grupIslem(q.tur === 'coin' ? { tur: 'coin', n: q.n } : { tur: 'kabul', r: q.r }, q.tur === 'coin' ? `${q.n.toLocaleString('tr-TR')} coin kasana eklendi.` : 'Transfer tamamlandı.'); return ciz(true); } if (q && g) { const p = q.tur === 'teklif' ? Math.round(Number(String(document.getElementById('teklif-p').value).replace(',', '.')) * 10) / 10 : undefined; soru = null; if (q.tur === 'teklif' && !(p >= 0.1 && p <= 500)) { mesaj = 'Teklif geçersiz; 0,1 ile 500 arasında bir tutar yaz.'; return ciz(true); } const o = (q.tur === 'sat' ? ben() : KULUPLER[q.k]).oyuncular[q.i]; const kac = s.tr.length; grupIslem(q.tur === 'sat' ? { tur: 'sat', i: q.i } : { tur: q.tur, k: q.k, i: q.i, ...(p === undefined ? {} : { p }) }, q.tur === 'al' ? `${esc(o.ad)} artık senin kadronda.` : q.tur === 'sat' ? `${esc(o.ad)} satıldı.` : null); if (q.tur === 'teklif') mesaj = s.tr.length > kac ? `${esc(o.ad)} teklifin kabul edildi, artık senin kadronda.` : s.teklif.some((t) => t.alici === s.kulup && t.k === q.k && t.i === q.i) ? 'Teklifin gitti, cevap bekleniyor.' : p < enAzBedel(o) ? `Teklif gitmedi: ${esc(o.ad)} için en az ${para(enAzBedel(o))} vermelisin.` : g.prova && p <= bosKasa(s, s.kulup) ? 'Teklifin reddedildi. Daha yüksek bir fiyat dene.' : 'Teklif gitmedi; kasandaki para yetmiyor olabilir.'; return ciz(true); } soru = null; if (!q) return ciz(); const o = q.tur === 'al' ? KULUPLER[q.k].oyuncular[q.i] : ben().oyuncular[q.i]; const h = q.tur === 'al' ? al(s, s.kulup, q.k, q.i) : sat(s, s.kulup, q.i); if (!h) onuYaz(); mesaj = h ?? (q.tur === 'al' ? `${esc(o.ad)} artık senin kadronda.` : `${esc(o.ad)} satıldı.`); sakla(); return ciz(true); }
      case 'prova': g = provaKur(); s = null; secL = []; secili = null; mesaj = ''; sekme = 'kulup'; izlenen = -1; yenile(); izlenen = s ? s.gun : -1; return ciz(true);
      case 'tek': g = null; mesaj = ''; secili = null; sekme = 'kulup'; try { s = tamamla(JSON.parse(localStorage.getItem(KAYIT))); } catch { s = null; } try { coin = JSON.parse(localStorage.getItem(CUZDAN))?.coin ?? ILK_COIN; } catch { coin = ILK_COIN; } return ciz(true);
      case 'provasifirla': g.sifirla(); secL = []; mesaj = ''; yenile(); return ciz(true);
      case 'oto': secL = otoListe(g.sirali().findIndex((x) => x.u === g.ben) + 1, secL); mesaj = ''; otoYeni = true; ciz(); otoYeni = false; return;
      case 'listesil': secL = []; mesaj = ''; return ciz();
      case 'tercih': g.tercihYaz(secL); if (!g.prova) { mesaj = g.hata() ? '' : 'Listen gönderildi.'; return ciz(true); } yenile(); izlenen = s ? s.gun : -1; sekme = 'kulup'; if (s) mesaj = `${KULUPLER[s.kulup].ad} senin. ${secL.indexOf(s.kulup) === 0 ? 'İlk tercihini aldın.' : secL.includes(s.kulup) ? `${secL.indexOf(s.kulup) + 1}. tercihin.` : 'Listendekileri senden öncekiler aldı.'}`; return ciz(true);
      case 'ilerle': g.ilerle(); yenile(); if (kupaDisi()) { izlenen = s.gun; sekme = 'lig'; lig1 = 'kupa'; if (s.tk && tkTuru(s.kg - 1) >= 0 && !kupasi(s.kupa, s.kulup)) kp1 = 'tk'; } return ciz(true);
      case 'izle': { const m = izlenecek(); if (!m) return ciz(true); if (m === s.ilkMac) ilkGor = s.gun; else { izlenen = g ? s.gun : izlenen; ikinci = false; } canli = { m, dk: 0, hizli: false, uc: !!uc, sk: [0, 0], gor: [], ozet: false, durak: false, komsu: komsuMaclar(s, m) }; sesBasla(canli.m); ciz(true); return uc ? undefined : yuru(); }
      case 'ropgeri': rop?.y.pop(); return ciz();
      case 'ropoto': if (!rop || !g.otoYanitVar?.()) return; rop.y.push(...otoYanit(s, g.ben, rop.n).slice(rop.y.length, rop.l.length)); return OTURUM[rop.n]?.soz ? ciz() : ropBitir();
      case 'ropses': b.setAttribute('aria-pressed', ropSes.degistir()); return;
      case 'ropkapat': return ropKapat();
      case 'ropbitir': { const y = sonSozTemiz(rop.soz); if (!y) { document.getElementById('rop-soz').focus(); document.getElementById('rop-uyari').textContent = 'En az 3 harf yaz.'; return; } return ropBitir(y); }
      case 'devam': gazete = false; return ciz(true);
      case 'b-geri': yayin.git(-1); return yayinYaz();
      case 'b-ileri': yayin.git(1); return yayinYaz();
      case 'b-dur': case 'b-ses': { if (d.is === 'b-dur') yayin.durdur(); else yayin.sesDegis(); const y = yayin.durum(); const e = document.getElementById('b-dur'); e.setAttribute('aria-label', y.durak ? 'Devam et' : 'Durdur'); e.querySelector('svg').innerHTML = durIkonu(y.durak); document.getElementById('b-ses')?.setAttribute('aria-pressed', y.sesli); return; }
      case 'habere': sekme = 'lig'; lig1 = 'haber'; secili = null; return ciz(true);
      case 'sonucgor': if (izlenecek() === s.ilkMac && s.ilkMac) { ilkGor = s.gun; return ciz(true); } if (g) izlenen = s.gun; ikinci = false; gazete = true; return ciz(true);
      case 'vazgec': soru = null; return ciz();
      case 'kupagec': oynat(); sakla(); sekme = 'lig'; lig1 = 'kupa'; mesaj = ''; return ciz(true);
      case 'basla': if (coin < GIRIS) coin = ILK_COIN; coin -= GIRIS; cuzdanYaz(); s = yeniSezon(secKulup, `t${Date.now()}`, sezonNo, onceki); kp1 = kupasi(s.kupa, s.kulup) ?? 'tk'; ikinci = false; lig1 = 'puan'; araS = { f: ARA_ILK, n: SAYFA }; fxKulup = null; sekme = 'kulup'; mesaj = ''; gazete = false; foto = null; s.oto = OTO_ILK; hazirla(); sakla(); return ciz(true);
      case 'yandiz': s.on = yanDuzen(ben(), s.on, s.taktik.dizilis); secili = null; mesaj = 'Oyuncular kendi yerlerine dizildi.'; yeniSahne = true; elle('d'); return ciz();
      case 'yardimci': if (kk()) { s.on2 = yanli(s, s.kulup, enIyiOn(ben(), disla(Dk(), s.disi), s.taktik.dizilis), s.taktik.dizilis); secili = null; mesaj = 'Kupa için en güçlü ve dinç 11 kuruldu.'; elle('d'); return ciz(); } s.on = yanli(s, s.kulup, enIyi(ben(), disla(D(), s.disi), s.taktik.dizilis).on, s.taktik.dizilis); secili = null; mesaj = 'En güçlü ve dinç 11 kuruldu.'; elle('k', 'd'); return ciz();
      case 'disi': { if (secY === null) return ciz(); const i = secY; const cikti = !s.disi.includes(i); if (cikti && s.disi.length >= 20) { mesaj = 'En çok 20 oyuncu çıkarabilirsin.'; return ciz(); } s.disi = cikti ? [...s.disi, i] : s.disi.filter((x) => x !== i); secY = null; mesaj = `${esc(kisaAd(ben().oyuncular[i].ad))} ${cikti ? 'maç kadrosundan çıktı' : 'yeniden yedeklerde'}.`; hazirla(); sakla(); return ciz(); }
      case 'antgit': sekme = 'taktik'; tk1 = 'antrenman'; soru = null; mesaj = ''; yeniSahne = true; ciz(); return scrollTo(0, 0);
      case 'antsaat': if (antS) g.saatSec(antS); antS = null; return ciz();
      case 'hepsioto': case 'hepsielle': { const spor = new Set(OTO_ILK); s.elle = ''; s.oto = [...s.oto].filter((h) => !spor.has(h)).join(''); if (d.is === 'hepsioto') s.oto = OTO_ILK + s.oto; secili = null; mesaj = ''; hazirla(); sakla(); return ciz(); }
      case 'oyna': { const m = oynat(); ikinci = !!s.ilkMac; sakla(); canli = { m, dk: 0, hizli: false, uc: !!uc, sk: [0, 0], gor: [], ozet: false, durak: false, komsu: komsuMaclar(s, m) }; sesBasla(m); mesaj = ''; ciz(true); return uc ? undefined : yuru(); }
      case 'ozet': canli.ozet = !canli.ozet; canli.kon.hiz(canli.ozet ? 7 : 1); b.setAttribute('aria-pressed', canli.ozet); return;
      case 'dur3': canli.durak = !canli.durak; tribunSes.dur(canli.durak); if (canli.durak) spiker.sus(); canli.kon.dur(canli.durak); b.setAttribute('aria-pressed', canli.durak); b.textContent = canli.durak ? 'Devam et' : 'Durdur'; return;
      case 'hiz': canli.hizli = !canli.hizli; ciz(); return yuru();
      case 'spdene': spiker.dene(); return;
      case 'tribun-ses': b.setAttribute('aria-pressed', tribunSes.degistir()); return;
      case 'spiker': b.setAttribute('aria-pressed', spiker.degistir()); return;
      case 'sonuc': spiker.sus(); tribunSes.sus(); return bitir();
      case 'gec': gazete = false; for (let i = 0; i < 5 && !bitti(); i++) { if (!s.oto.includes('k')) s.on = yanli(s, s.kulup, enIyi(ben(), D(), s.taktik.dizilis).on, s.taktik.dizilis); const kupada = kupaSirasi(s); oynat(); if (kupada) i--; } sakla(); sekme = 'lig'; lig1 = 'puan'; return ciz(true);
      case 'kkyedek': s.on2 = yedekOn(s, s.kulup, s.taktik.dizilis, s.on); secili = null; mesaj = 'Kupaya yedeklerle çıkıyorsun.'; yeniSahne = true; elle('d'); return ciz();
      case 'kkayni': s.on2 = s.donus ? [...s.on] : null; secili = null; mesaj = 'Kupaya aynı kadroyla çıkıyorsun.'; yeniSahne = true; elle('d'); return ciz();
      case 'kkoto': s.on2 = null; secili = null; mesaj = ''; yeniSahne = true; sakla(); return ciz();
      case 'kupakadro': sekme = 'taktik'; tk1 = 'plan'; tp1 = 'kadro'; kk1 = true; secili = null; secY = null; mesaj = ''; return ciz(true);
      case 'menu': mesaj = mesaj === 'menu' ? '' : 'menu'; return ciz();
      case 'yeni': case 'sifirla': dur(); tribunSes.sus(); canli = null; s = null; secKulup = null; mesaj = ''; try { localStorage.removeItem(KAYIT); } catch { /* yok say */ } return ciz(true);
    }
  });
  const dizilisDegis = (d) => {
    const tur = s.on2 && kadroTuru(s); s.taktik.dizilis = d; s.on = yeniYer(s.on); kupaYerles(tur); secili = null; secY = null; mesaj = ''; elle('d'); ciz();
  };
  /** Eldeki 11'i yeni dizilişe dağıtır. */
  const yeniYer = (eski) => {
    const x = enIyi(ben(), D(), s.taktik.dizilis).on; const yer = yerler(s.taktik.dizilis); // eldeki 11 korunur, yeni yerlere en uygun dağıtılır
    const havuz = new Set(eski.filter((i) => i !== null && oynar(Dk()[i]))); const yeni = yer.map((y) => { const l = [...havuz].sort((a, b) => yerGucu(ben().oyuncular[b], y) - yerGucu(ben().oyuncular[a], y)); const i = l[0]; if (i === undefined || yerGucu(ben().oyuncular[i], y) < ben().oyuncular[i].guc - 4) return null; havuz.delete(i); return i; });
    return yanli(s, s.kulup, duzelt(ben(), D(), s.taktik.dizilis, yeni.map((i, ix) => i ?? (x[ix] !== null && !yeni.includes(x[ix]) ? x[ix] : null))), s.taktik.dizilis);
  };
  // ---------- Sürükleme: sahadaki oyuncu 3B'de parmağı izler, yedek kartının kopyası taşınır ----------
  let birakti = false;
  const surukBirak = () => { const x = suruk; suruk = null; x?.golge?.remove(); kok.classList.remove('surukle'); };
  const surukGez = (e) => {
    const x = suruk; const r = x.saha.getBoundingClientRect(); const yz = (a, b) => [((a - r.left) / r.width) * 100, ((b - r.top) / r.height) * 100]; const [fx, fy] = yz(e.clientX, e.clientY); const p = [fx + x.fark[0], fy + x.fark[1]];
    if (x.golge) x.golge.style.transform = `translate(${e.clientX - x.g0[0]}px,${e.clientY - x.g0[1]}px) scale(1.06)`; else kadro3?.tut(x.a.yer, p);
    const kosul = { kaleci: (i) => ben().oyuncular[i].mv === 'K', oynar: (i) => oynar(Dk()[i]) }; let b = null; const n = enYakinYer(x.l, p, 15); if (n >= 0) b = { yer: n }; else if (x.a.yer !== undefined) { const k = document.elementsFromPoint(e.clientX, e.clientY).find((z) => z.matches?.('.yedek:not(.golge)')); if (k) b = { o: Number(k.dataset.oyuncu) }; }
    x.h = b && yerDegis(onu(), x.a, b, kosul) ? b : null; kadro3?.hedef(x.h?.yer ?? -1); kok.querySelectorAll('.hedef').forEach((z) => z.classList.remove('hedef')); if (x.h) document.getElementById(x.h.yer !== undefined ? `f-${x.h.yer}` : `o-${x.h.o}`)?.classList.add('hedef');
  };
  kok.addEventListener('pointerdown', (e) => { birakti = false; if (suruk || sekme !== 'taktik' || e.button) return; const b = e.target.closest('[data-yer],.yedek'); if (!b || b.disabled) return; const a = b.dataset.yer !== undefined ? { yer: Number(b.dataset.yer) } : { o: Number(b.dataset.oyuncu) }; if (a.yer !== undefined && onu()[a.yer] === null) return; suruk = { b, a, id: e.pointerId, x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointermove', (e) => {
    const x = suruk; if (!x || e.pointerId !== x.id) return; if (!x.acik) {
      const [mx, my] = [Math.abs(e.clientX - x.x), Math.abs(e.clientY - x.y)]; if (Math.hypot(mx, my) < 8) return; if (x.a.o !== undefined && e.pointerType === 'touch' && mx > my) { suruk = null; return; } /* yana kaydırma: yedek şeridi kayar */ x.saha = kok.querySelector('.saha3,.saha'); if (!x.saha || !x.b.isConnected) { suruk = null; return; } x.acik = true; try { x.b.setPointerCapture(x.id); } catch { /* parmak kalktı */ }
      const r = x.saha.getBoundingClientRect(); x.l = kadro3 ? kadro3.noktalar() : [...kok.querySelectorAll('.saha .forma')].sort((p, q) => p.dataset.yer - q.dataset.yer).map((z) => { const q = z.getBoundingClientRect(); return [((q.left + q.width / 2 - r.left) / r.width) * 100, ((q.top + q.height / 2 - r.top) / r.height) * 100]; });
      x.fark = x.a.yer !== undefined ? [x.l[x.a.yer][0] - ((x.x - r.left) / r.width) * 100, x.l[x.a.yer][1] - ((x.y - r.top) / r.height) * 100] : [0, 3]; kok.classList.add('surukle');
      if (!kadro3 || x.a.yer === undefined) { const q = x.b.getBoundingClientRect(); const c = x.b.cloneNode(true); c.removeAttribute('id'); c.classList.add('golge'); c.setAttribute('aria-hidden', 'true'); Object.assign(c.style, { left: `${q.left}px`, top: `${q.top}px`, width: `${q.width}px` }); kok.append(c); x.golge = c; x.g0 = [x.x, x.y]; } else x.b.classList.add('tutulan');
    } surukGez(e);
  });
  window.addEventListener('pointerup', (e) => { const x = suruk; if (!x || e.pointerId !== x.id) return; surukBirak(); if (!x.acik) return; birakti = true; setTimeout(() => { birakti = false; }, 60); if (x.h) koyDene(x.a, x.h); else mesaj = ''; secili = null; ciz(); });
  window.addEventListener('pointercancel', (e) => { const x = suruk; if (!x || e.pointerId !== x.id) return; surukBirak(); if (x.acik) ciz(); });
  /** Süzgeç değişti: yalnız sonuç bölümü yenilenir. */
  let araBek = 0; const araYaz = () => { clearTimeout(araBek); const e = document.getElementById('ar-sonuc'); if (!e) return; e.innerHTML = araListe(s, { esc, arma, grup: g }, araS.f, araS.n); document.getElementById('ar-sil').hidden = !suzgecVar(araS.f); };
  kok.addEventListener('input', (e) => { const x = e.target; if (x.dataset.gyazi) { gyazi[x.dataset.gyazi] = x.value; return; } if (x.id === 'rop-soz') { rop.soz = x.value; document.getElementById('rop-uyari').textContent = ''; return; } if (x.dataset.ara) { araS = { f: suzgecYaz(araS.f, x.dataset.ara, x), n: SAYFA }; if (x.type === 'search') { clearTimeout(araBek); araBek = setTimeout(araYaz, 180); } else araYaz(); return; } if (x.type === 'range') { s.taktik[x.id] = Number(x.value); document.getElementById(`${x.id}-d`).textContent = x.value; elleYap(s, 'b'); sakla(); } });
  kok.addEventListener('change', (e) => { if (e.target.dataset.antsaat) { const i = Number(e.target.dataset.antsaat); const l = [...(antS ?? antDurum().saatler)]; l[i] = Number(e.target.value); antS = saatDuzelt(l, i); e.target.blur(); return ciz(); } if (e.target.id === 'oz-oy') { ozOy = Number(e.target.value); mesaj = ''; soru = null; return ciz(); } if (e.target.type === 'range') { e.target.blur(); elle('b'); return ciz(); } if (e.target.id === 'sp-ses' || e.target.id === 'sp-tarz') { spiker[e.target.id === 'sp-ses' ? 'sesSecildi' : 'tarzSecildi'](e.target.value); spiker.dene(); return; } if (e.target.id === 'gr-oy') { grOy = Number(e.target.value); return ciz(); } if (e.target.dataset.gorev) { if (gunGecti()) return yeniGun(); grSirt = false; const v = e.target.value; gorevKoy(s, { ...gorevOku(''), ...s.gorev, [e.target.dataset.gorev]: v === '' ? null : Number(v) }); if (v !== '') grOy = Number(v); sakla(); return ciz(); } if (e.target.id === 'fx-kulup') { fxKulup = Number(e.target.value); yeniSahne = true; return ciz(); } });
  if (g) {
    const GORDU = `garaj-ligi-izlenen-${g.ben}`; let listeAlindi = false; let bekleyen = false; let magS = g.magazin?.()?.surum;
    const tazele = () => {
      if (canli || soru || rop || suruk || filmOynuyor(kok) || document.activeElement?.matches?.('input,select,textarea')) { bekleyen = true; return; } bekleyen = false; const n = s?.gun; const sc = scrollY; const once = secili; const f0 = JSON.stringify(s?.firsat); yenile(); if (f0 !== JSON.stringify(s?.firsat)) mesaj = ''; if (!g.prova && !listeAlindi && !g.ekran() && g.secimAcik()) { listeAlindi = true; secL = g.listem(); }
      if (s && n === undefined) { try { const x = JSON.parse(localStorage.getItem(GORDU)); izlenen = x?.t === s.tohum ? x.g : s.gun - 1; } catch { izlenen = s.gun - 1; } } if (s && s.gun !== n) mesaj = ''; secili = once; ciz(); scrollTo(0, sc);
    };
    g.dinle(tazele); kayitKur(); setInterval(() => { if (suruk) return; if (gunGecti()) return yeniGun(); const ms = g.magazin?.()?.surum; if (ms !== magS) { magS = ms; bekleyen = true; } const ad = s && (sekme === 'kulup' || (sekme === 'taktik' && tk1 === 'antrenman')) ? JSON.stringify(antDurum()?.l.map((x) => x.d) ?? 0) : antSon; if (ad !== antSon) { const ilk = !antSon; antSon = ad; if (!ilk) bekleyen = true; } if (bekleyen) tazele(); else if (sekme === 'mac' && s && !canli && !kalanEski(kalan())) ciz(); if (s && izlenen >= 0) try { localStorage.setItem(GORDU, JSON.stringify({ t: s.tohum, g: izlenen })); } catch { /* yok say */ } }, 3000); yenile();
  }
  ciz();
}
