// Garaj service worker: önce ağ (güncel sürüm), ağ yoksa son kaydedilen kopya.
const ONBELLEK = 'garaj-v3';
const taze = (u) => { const y = new URL(u); y.searchParams.set('z', Date.now()); return fetch(y.href, { cache: 'no-store' }); }; // dağıtım ağının 10 dakikalık kopyasını da atlar
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './ikon/ikon-192.png', './ikon/ikon-512.png', './ikon/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(ONBELLEK).then((c) => Promise.all(DOSYALAR.map(async (f) => { const r = await fetch(`${f}?z=${Date.now()}`, { cache: 'no-store' }); if (r.ok) await c.put(f, r); }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const k = await caches.keys(); await Promise.all(k.filter((a) => a !== ONBELLEK).map((a) => caches.delete(a))); await self.clients.claim();
    // v2 sayfaları sürümünü kendi denetleyemiyor: açık olanlar bir kez yeni sürüme geçirilir.
    if (k.includes('garaj-v2')) for (const c of await self.clients.matchAll({ type: 'window' })) { const u = new URL(c.url); u.searchParams.set('s', Date.now()); c.navigate(u.href).catch(() => {}); }
  })());
});

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin) return;
  e.respondWith(
    // Sayfa açılışında telefondaki saklı kopya yerine her zaman sunucuya sorulur: yeni sürüm hemen gelir.
    (istek.mode === 'navigate' ? taze(istek.url) : fetch(istek))
      .then((cevap) => {
        if (cevap.ok && !istek.url.includes('surum.json')) { const kopya = cevap.clone(); caches.open(ONBELLEK).then((c) => c.put(istek.mode === 'navigate' ? './index.html' : istek, kopya)); }
        return cevap;
      })
      .catch(() => (istek.mode === 'navigate' ? caches.match('./index.html') : caches.match(istek).then((c) => c || Response.error()))),
  );
});

self.addEventListener('push', (e) => {
  const { type, room } = e.data.json();
  if (type === 'test') {
    e.waitUntil(self.registration.showNotification('Garaj • Bildirimler açık', {
      body: 'Oyun davetleri ve sohbet bildirimleri bu cihaza gelecek.',
      icon: './ikon/ikon-192.png', tag: 'test', data: '#profil',
    }));
    return;
  }
  if (type === 'cuma') {
    e.waitUntil(self.registration.showNotification('Hayırlı cumalar 🤲', {
      body: 'Garaj ailesine hayırlı cumalar.',
      icon: './ikon/ikon-192.png', tag: 'cuma', renotify: true, data: '',
    }));
    return;
  }
  const davet = type === 'davet';
  const salon = room === 'salon';
  e.waitUntil(self.registration.showNotification(davet ? 'Garaj • Oyun daveti' : 'Garaj • Yeni mesaj', {
    body: davet ? 'Bir oyuncu seni masaya çağırıyor.' : salon ? 'Salon sohbetinde yeni mesaj var.' : 'Masa sohbetinde yeni mesaj var.',
    icon: './ikon/ikon-192.png', tag: type + room, data: salon ? '#salon/sohbet' : '#salon',
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL('./', self.registration.scope);
  url.hash = e.notification.data;
  e.waitUntil(clients.openWindow(url.href));
});
