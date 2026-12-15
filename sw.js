// Garaj service worker: önce ağ (güncel sürüm), ağ yoksa son kaydedilen kopya.
const ONBELLEK = 'garaj-v2';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './ikon/ikon-192.png', './ikon/ikon-512.png', './ikon/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(ONBELLEK).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((a) => a !== ONBELLEK).map((a) => caches.delete(a)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin) return;
  e.respondWith(
    // Sayfa açılışında telefondaki saklı kopya yerine her zaman sunucuya sorulur: yeni sürüm hemen gelir.
    fetch(istek.mode === 'navigate' ? new Request(istek.url, { cache: 'no-cache' }) : istek)
      .then((cevap) => {
        if (cevap.ok) { const kopya = cevap.clone(); caches.open(ONBELLEK).then((c) => c.put(istek, kopya)); }
        return cevap;
      })
      .catch(() => caches.match(istek).then((c) => c || caches.match('./index.html'))),
  );
});
