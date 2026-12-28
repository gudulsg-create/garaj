import { eskiOdalar } from './lobi-mantik.js';
// Garaj Online — Firebase bağlantısı, profil girişi ve odalar.
// SDK çalışma anında gstatic'ten yüklenir (paketleyiciye girmez). Erişimi firebase/database.rules.json korur.
import { atildiMi } from './oda-mantik.js';
import { FIREBASE_AYAR } from './firebase-ayar.js';
import { pinGecerli, pinHash, odaKodu, uyeSirala, yeniUye } from './hesap.js';
import { israrliDinle } from './israr.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.0';
let hazir = null;

/** Online kullanılabilir mi? (claude.ai görünümü dış bağlantıya izin vermez) */
export const onlineMumkun = () => /^https?:$/.test(location.protocol) && !window.claude;

/** Firebase'i bir kez yükler, anonim oturum açar. */
export function bulut() {
  if (!hazir) {
    hazir = (async () => {
      const [app, auth, db] = await Promise.all([
        import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-database.js`),
      ]);
      const uygulama = app.initializeApp(FIREBASE_AYAR);
      const a = auth.getAuth(uygulama);
      await new Promise((r) => { const kapat = auth.onAuthStateChanged(a, () => { kapat(); r(); }); });
      if (!a.currentUser) await auth.signInAnonymously(a);
      return { uid: a.currentUser.uid, token: () => a.currentUser.getIdToken(), db: db.getDatabase(uygulama), f: db, yenile: () => a.currentUser?.getIdToken(true) };
    })().catch((e) => { hazir = null; throw e; });
  }
  return hazir;
}

async function yol(p) { const b = await bulut(); return { b, r: b.f.ref(b.db, p) }; }
export async function oku(p) { const { b, r } = await yol(p); return (await b.f.get(r)).val(); }
/** Yol boşsa yazar; doluysa dokunmaz. */
export async function birKez(p, v) { const { b, r } = await yol(p); await b.f.runTransaction(r, (x) => (x === null ? v : undefined), { applyLocally: false }); }
/** Değeri sunucudaki son haline göre değiştirir; yol boşsa fn null alır. */
export async function degistir(p, fn) { const { b, r } = await yol(p); await b.f.runTransaction(r, fn, { applyLocally: false }); }
export async function yaz(p, v) { const { b, r } = await yol(p); await b.f.set(r, v); }
export async function sil(p) { const { b, r } = await yol(p); await b.f.remove(r); }
export async function guncelle(p, v) { const { b, r } = await yol(p); await b.f.update(r, v); }
/** Canlı dinleme; kapatma fonksiyonu döner. Sunucu dinlemeyi keserse (telefon uykudan dönünce olur) önce yeniden dener, olmazsa hata çağrılır. */
export async function dinle(p, cb, hata) { const { b, r } = await yol(p); return israrliDinle((al, kes) => b.f.onValue(r, (s) => al(s.val()), kes), cb, hata, { yenile: b.yenile }); }

/** Son n kaydı canlı dinler (anahtar sırasıyla). */
export async function dinleSon(p, n, cb, hata) { const { b, r } = await yol(p); const q = b.f.query(r, b.f.limitToLast(n)); return israrliDinle((al, kes) => b.f.onValue(q, (s) => al(s.val()), kes), cb, hata, { yenile: b.yenile }); }

// ---------- Profil ----------

export async function uyeleriGetir() {
  const [uyeler, pinVar] = await Promise.all([oku('uyeler'), oku('pinVar')]);
  return uyeSirala(uyeler).map((u) => ({ ...u, pinVar: !!pinVar?.[u.id] }));
}

/** Bu telefonun adsız kimliği (misafir masaları için). */
export async function kimlikAl() { return (await bulut()).uid; }

/** Bu cihazda giriş yapılmış üye (yoksa null). */
export async function mevcutUye() {
  const { uid } = await bulut();
  const id = await oku(`uidler/${uid}`);
  if (!id) return null;
  const u = await oku(`uyeler/${id}`);
  return u ? { id, ad: u.ad, yonetici: !!u.yonetici } : null;
}

/** İlk girişte PIN belirler, sonra PIN'i doğrular ve cihazı üyeye bağlar. */
export async function girisYap(uyeId, pin) {
  if (!pinGecerli(pin)) throw new Error('PIN 4 rakam olmalı.');
  const { uid } = await bulut();
  const h = await pinHash(uyeId, pin);
  if (!(await oku(`pinVar/${uyeId}`))) {
    try { await yaz(`pinler/${uyeId}`, h); } catch { /* bu arada başkası belirlemiş olabilir; aşağıda doğrulanır */ }
    try { await yaz(`pinVar/${uyeId}`, true); } catch { /* yok say */ }
  }
  try { await yaz(`kanit/${uyeId}/${uid}`, h); } catch { throw new Error('PIN yanlış.'); }
  await yaz(`uidler/${uid}`, uyeId);
  return mevcutUye();
}

export async function cikisYap() {
  await lobiBirak();
  const { uid } = await bulut();
  await sil(`uidler/${uid}`);
}

/** Yönetici: üyenin PIN'ini siler; üye bir sonraki girişte yeni PIN belirler. */
export async function pinSifirla(uyeId) {
  await sil(`pinler/${uyeId}`);
  await yaz(`pinVar/${uyeId}`, false);
}

/** Yönetici: gruba yeni kişi ekler; kişi ilk girişinde PIN'ini kendisi belirler. */
export async function uyeEkle(ad) {
  const u = yeniUye(ad, await oku('uyeler'));
  await yaz(`uyeler/${u.id}`, { ad: u.ad, sira: u.sira });
  return u;
}

// ---------- Odalar ----------

export async function odaKur(uye, oyun) {
  for (let i = 0; i < 8; i++) {
    const kod = odaKodu();
    if (await oku(`odalar/${kod}/kurucu`)) continue;
    await yaz(`odalar/${kod}`, {
      oyun, kurucu: uye.id, olusturma: Date.now(), durum: 'lobi',
      oyuncular: { [uye.id]: { ad: uye.ad, katilma: Date.now(), cevrimici: true } },
    });
    await cevrimiciTut(kod, uye.id);
    return kod;
  }
  throw new Error('Oda kodu üretilemedi, tekrar dene.');
}

export async function odayaKatil(kod, uye) {
  const oda = await oku(`odalar/${kod}`);
  if (!oda?.kurucu) throw new Error('Bu kodla bir oda yok.');
  if (atildiMi(oda, uye.id)) throw new Error('Kurucu seni bu odadan çıkardı.');
  if (!oda.oyuncular?.[uye.id]?.ad) await yaz(`odalar/${kod}/oyuncular/${uye.id}`, { ad: uye.ad, katilma: Date.now(), cevrimici: true });
  await cevrimiciTut(kod, uye.id);
  return oda;
}

// Çevrimiçi (yeşil ışık): telefon başka uygulamaya geçince bağlantı kopar ve sunucu false yazar.
// Bağlantı her yeniden kurulduğunda ya da sayfa yeniden görünür olduğunda tekrar true yazılır.
let varlik = null;

async function cevrimiciTut(kod, uyeId) {
  if (varlik?.kod === kod && varlik?.uyeId === uyeId) return;
  await cevrimiciBirak();
  const b = await bulut();
  const r = b.f.ref(b.db, `odalar/${kod}/oyuncular/${uyeId}/cevrimici`);
  const isaretle = () => b.f.onDisconnect(r).set(false).then(() => b.f.set(r, true)).catch(() => {});
  const kapatBag = b.f.onValue(b.f.ref(b.db, '.info/connected'), (s) => { if (s.val() === true) isaretle(); });
  const gorunur = () => { if (document.visibilityState === 'visible') isaretle(); };
  document.addEventListener('visibilitychange', gorunur);
  varlik = {
    kod, uyeId,
    async kapat(dusur) {
      kapatBag(); document.removeEventListener('visibilitychange', gorunur);
      await b.f.onDisconnect(r).cancel().catch(() => {});
      if (dusur) await b.f.set(r, false).catch(() => {});
    },
  };
}

/** "Şu an Garaj'da" ışığı: uygulama ekrandayken yazılı durur, arka plana geçince ya da bağlantı kopunca silinir. Kapatma işlevi döner. */
export async function varlikTut(uyeId) {
  const b = await bulut(); const r = b.f.ref(b.db, `burada/${uyeId}/${b.uid}`); let bagli = false; let bitti = false;
  const isle = () => { if (!bagli || bitti) return; if (document.visibilityState === 'visible') b.f.onDisconnect(r).remove().then(() => (bitti ? null : b.f.set(r, { '.sv': 'timestamp' }))).catch(() => {}); else b.f.remove(r).catch(() => {}); };
  const kapat = b.f.onValue(b.f.ref(b.db, '.info/connected'), (s) => { const y = s.val() === true; if (y === bagli) return; bagli = y; isle(); }); document.addEventListener('visibilitychange', isle);
  return () => { bitti = true; kapat(); document.removeEventListener('visibilitychange', isle); b.f.remove(r).catch(() => {}); };
}

/** "Sesteyim" kaydı: bağlantı koparsa sunucu siler, geri gelince yeniden yazılır. Başka telefondan girilmişse onun kaydına dokunulmaz. */
export async function sesVarlik(yol_, uyeId, oturum) {
  const b = await bulut(); const r = b.f.ref(b.db, `${yol_}/kisi/${uyeId}`); const t = b.f.ref(b.db, `${yol_}/tanis/${uyeId}`); let k = false; let bitti = false;
  const isle = () => Promise.all([b.f.onDisconnect(r).remove(), b.f.onDisconnect(t).remove()]).then(() => (bitti ? null : b.f.set(r, { o: oturum, z: { '.sv': 'timestamp' }, ...(k ? { k: true } : {}) })));
  const kes = b.f.onValue(b.f.ref(b.db, '.info/connected'), (s) => { if (s.val() === true) isle().catch(() => {}); });
  return { kapali: (x) => { k = x; return isle(); }, async kapat() { bitti = true; kes(); const v = await b.f.get(r).then((s) => s.val()).catch(() => null); if (!v || v.o === oturum) await Promise.all([b.f.remove(r), b.f.remove(t)]).catch(() => {}); await Promise.all([b.f.onDisconnect(r).cancel(), b.f.onDisconnect(t).cancel()]).catch(() => {}); /* sayfa bu arada kapanırsa kaydı sunucu siler */ } };
}

/** Oda ekranından çıkınca: dinlemeyi bırakır; dusur=true ise yeşil ışığı söndürür. */
export async function cevrimiciBirak(dusur = true) {
  const v = varlik; varlik = null;
  await v?.kapat(dusur);
}

export async function odadanCik(kod, uyeId) {
  await cevrimiciBirak(false); // önce dinlemeyi bırak ki silinen oyuncu kaydı yeniden oluşmasın
  await sil(`odalar/${kod}/oyuncular/${uyeId}`);
}

/** Kurucu: oyuncuyu odadan çıkarır; geri alınana kadar bu odaya giremez. */
export async function odadanAt(kod, uyeId, ad) {
  await guncelle(`odalar/${kod}`, { [`oyuncular/${uyeId}`]: null, [`atilan/${uyeId}`]: { ad, z: Date.now() } });
}
export async function atilaniGeriAl(kod, uyeId) { await sil(`odalar/${kod}/atilan/${uyeId}`); }

/** Odaya bağlı kayıtları siler. Oda önce silinmiş olmalı: kurallar bunlara oda yokken izin verir. */
async function odaSil(kod) {
  for (const p of [`cagrilar/${kod}`, `gizli/${kod}`, `oylar/${kod}`]) { try { await sil(p); } catch { /* yok say */ } }
}
export async function odayiKapat(kod) {
  await cevrimiciBirak(false); // silinen oda bu telefondan yeniden oluşmasın
  await sil(`odalar/${kod}`); await odaSil(kod);
}

// ---------- Profil fotoğrafları (küçültülmüş JPEG, veritabanında) ----------
export async function fotoKaydet(uyeId, dataUrl) { await yaz(`fotolar/${uyeId}`, dataUrl); }
export async function fotoSil(uyeId) { await sil(`fotolar/${uyeId}`); }
export async function lakapKaydet(uyeId, lakap) { if (lakap) await yaz(`lakaplar/${uyeId}`, lakap); else await sil(`lakaplar/${uyeId}`); }

/** Atomik güncelleme: fn mevcut değeri alır, yenisini döner; aynı anda gelen hamleler sırayla işlenir. fn hata atarsa hiçbir şey yazılmaz. */
export async function islem(p, fn) {
  const { b, r } = await yol(p);
  let hata = null;
  await b.f.runTransaction(r, (simdiki) => {
    if (simdiki == null) return simdiki; // önbellek boşsa sunucu gerçek değerle yeniden çağırır
    try { hata = null; return fn(simdiki); } catch (e) { hata = e; return undefined; }
  });
  if (hata) throw hata;
}

// ---------- Lobi: Garajdakiler ve Herkesi çağır ----------
let lobi = null; // { id, ad, oda, oyun, yer, yaz, kapat }
let sonYer = null;

/** Uygulama açıkken cevrimici/{uyeId} kaydını tutar; bağlantı kopunca ya da uygulama arka plana geçince silinir. */
export async function lobiVarlik(uye) {
  if (lobi?.id === uye.id) { lobi.ad = uye.ad; lobi.yaz(); return; }
  await lobiBirak();
  const b = await bulut();
  const r = b.f.ref(b.db, `cevrimici/${uye.id}`); let yazildi = 0;
  const bu = {
    id: uye.id, ad: uye.ad, oda: null, oyun: null, yer: sonYer,
    yaz() {
      if (lobi !== bu || document.visibilityState === 'hidden') return; yazildi = Date.now();
      b.f.onDisconnect(r).remove().then(() => lobi === bu && document.visibilityState !== "hidden" && b.f.set(r, { ad: bu.ad, oda: bu.oda, oyun: bu.oyun, yer: bu.yer, son: Date.now() })).catch(() => {});
    },
    async kapat() {
      kapatBag(); kapatOz(); document.removeEventListener('visibilitychange', gorunurluk); window.removeEventListener('pagehide', gizle);
      await b.f.onDisconnect(r).cancel().catch(() => {});
      await b.f.remove(r).catch(() => {});
    },
  };
  const gizle = () => { b.f.remove(r).catch(() => {}); };
  const gorunurluk = () => { if (document.visibilityState === 'visible') bu.yaz(); else gizle(); };
  lobi = bu;
  const kapatBag = b.f.onValue(b.f.ref(b.db, '.info/connected'), (s) => { if (s.val() === true) bu.yaz(); });
  // Aynı üyenin öteki telefonu kapanınca ortak kayıt silinir; bu telefon açıksa yeniden yazar.
  const kapatOz = b.f.onValue(r, (s) => { if (s.val() === null && Date.now() - yazildi > 5000) bu.yaz(); }, () => {});
  document.addEventListener('visibilitychange', gorunurluk);
  window.addEventListener('pagehide', gizle);
}

/** Çıkışta: lobi kaydını siler ve dinlemeyi bırakır. */
export async function lobiBirak() {
  const l = lobi; lobi = null;
  await l?.kapat();
}

/** Ana sayfadaki "kim online" için: hangi oyunda ya da bölümde. Değişmediyse yazmaz. */
export function lobiYer(yer) {
  if (yer === sonYer) return; sonYer = yer; if (lobi) { lobi.yer = yer; lobi.yaz(); }
}

/** İçinde olunan odada oynanan oyun; oda yoksa null. */
export const lobiOyunu = () => lobi?.oyun ?? null;
/** Lobide "… oynuyor" bilgisi. */
export async function lobiDurum({ oda = null, oyun = null } = {}) {
  if (!lobi) return;
  lobi.oda = oda; lobi.oyun = oyun;
  lobi.yaz();
}

export async function cagriGonder(kod, uye, oyun) {
  await yaz(`cagrilar/${kod}`, { kimden: uye.id, ad: uye.ad, oyun, zaman: { '.sv': 'timestamp' } });
}

/** 24 saatten eski odaları ve bağlı kayıtlarını siler (en iyi çaba). Önce oda: kurallar diğerlerini oda yokken siler. */
export async function lobiTemizle(odalar) {
  for (const kod of eskiOdalar(odalar, Date.now())) {
    try { await sil(`odalar/${kod}`); } catch { /* yok say */ }
    await odaSil(kod);
  }
}
