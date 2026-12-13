// Garaj Online — Firebase bağlantısı, profil girişi ve odalar.
// SDK çalışma anında gstatic'ten yüklenir (paketleyiciye girmez). Erişimi firebase/database.rules.json korur.
import { FIREBASE_AYAR } from './firebase-ayar.js';
import { pinGecerli, pinHash, odaKodu, uyeSirala } from './hesap.js';
import { eskiOdalar } from './lobi-mantik.js';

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
      return { uid: a.currentUser.uid, db: db.getDatabase(uygulama), f: db };
    })().catch((e) => { hazir = null; throw e; });
  }
  return hazir;
}

async function yol(p) { const b = await bulut(); return { b, r: b.f.ref(b.db, p) }; }
export async function oku(p) { const { b, r } = await yol(p); return (await b.f.get(r)).val(); }
export async function yaz(p, v) { const { b, r } = await yol(p); await b.f.set(r, v); }
export async function sil(p) { const { b, r } = await yol(p); await b.f.remove(r); }
export async function guncelle(p, v) { const { b, r } = await yol(p); await b.f.update(r, v); }
/** Canlı dinleme; kapatma fonksiyonu döner. */
export async function dinle(p, cb) { const { b, r } = await yol(p); return b.f.onValue(r, (s) => cb(s.val())); }

// ---------- Profil ----------

export async function uyeleriGetir() {
  const [uyeler, pinVar] = await Promise.all([oku('uyeler'), oku('pinVar')]);
  return uyeSirala(uyeler).map((u) => ({ ...u, pinVar: !!pinVar?.[u.id] }));
}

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
  await lobiBirak(); // üye bağı silinmeden önce: kural cevrimici kaydını yalnız bağlı cihaza sildirir
  const { uid } = await bulut();
  await sil(`uidler/${uid}`);
}

/** Yönetici: üyenin PIN'ini siler; üye bir sonraki girişte yeni PIN belirler. */
export async function pinSifirla(uyeId) {
  await sil(`pinler/${uyeId}`);
  await yaz(`pinVar/${uyeId}`, false);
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
  if (!oda.oyuncular?.[uye.id]) await yaz(`odalar/${kod}/oyuncular/${uye.id}`, { ad: uye.ad, katilma: Date.now(), cevrimici: true });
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

/** Oda ekranından çıkınca: dinlemeyi bırakır; dusur=true ise yeşil ışığı söndürür. */
export async function cevrimiciBirak(dusur = true) {
  const v = varlik; varlik = null;
  await v?.kapat(dusur);
}

export async function odadanCik(kod, uyeId) {
  await cevrimiciBirak(false); // önce dinlemeyi bırak ki silinen oyuncu kaydı yeniden oluşmasın
  await sil(`odalar/${kod}/oyuncular/${uyeId}`);
}

// ---------- Profil fotoğrafları (küçültülmüş JPEG, veritabanında) ----------
export async function fotoKaydet(uyeId, dataUrl) { await yaz(`fotolar/${uyeId}`, dataUrl); }
export async function fotoSil(uyeId) { await sil(`fotolar/${uyeId}`); }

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
let lobi = null; // { id, ad, oda, oyun, yaz, kapat }

/** Uygulama açıkken cevrimici/{uyeId} kaydını tutar; bağlantı kopunca ya da uygulama arka plana geçince silinir. */
export async function lobiVarlik(uye) {
  if (lobi?.id === uye.id) { lobi.ad = uye.ad; lobi.yaz(); return; }
  await lobiBirak();
  const b = await bulut();
  const r = b.f.ref(b.db, `cevrimici/${uye.id}`);
  const bu = {
    id: uye.id, ad: uye.ad, oda: null, oyun: null,
    yaz() {
      if (lobi !== bu || document.visibilityState === 'hidden') return;
      b.f.onDisconnect(r).remove().then(() => b.f.set(r, { ad: bu.ad, oda: bu.oda, oyun: bu.oyun, son: Date.now() })).catch(() => {});
    },
    async kapat() {
      kapatBag(); document.removeEventListener('visibilitychange', gorunurluk); window.removeEventListener('pagehide', gizle);
      await b.f.onDisconnect(r).cancel().catch(() => {});
      await b.f.remove(r).catch(() => {});
    },
  };
  const gizle = () => { b.f.remove(r).catch(() => {}); };
  const gorunurluk = () => { if (document.visibilityState === 'visible') bu.yaz(); else gizle(); };
  lobi = bu;
  const kapatBag = b.f.onValue(b.f.ref(b.db, '.info/connected'), (s) => { if (s.val() === true) bu.yaz(); });
  document.addEventListener('visibilitychange', gorunurluk);
  window.addEventListener('pagehide', gizle);
}

/** Çıkışta: lobi kaydını siler ve dinlemeyi bırakır. */
export async function lobiBirak() {
  const l = lobi; lobi = null;
  await l?.kapat();
}

/** Lobide "… oynuyor" bilgisi. */
export async function lobiDurum({ oda = null, oyun = null } = {}) {
  if (!lobi) return;
  lobi.oda = oda; lobi.oyun = oyun;
  lobi.yaz();
}

export async function cagriGonder(kod, uye, oyun) {
  await yaz(`cagrilar/${kod}`, { kimden: uye.id, ad: uye.ad, oyun, zaman: Date.now() });
}

/** 24 saatten eski odaları ve bağlı kayıtlarını siler (en iyi çaba). Önce oda: kurallar diğerlerini oda yokken siler. */
export async function lobiTemizle(odalar) {
  for (const kod of eskiOdalar(odalar, Date.now())) {
    for (const p of [`odalar/${kod}`, `cagrilar/${kod}`, `gizli/${kod}`, `oylar/${kod}`]) {
      try { await sil(p); } catch { /* yok say */ }
    }
  }
}
