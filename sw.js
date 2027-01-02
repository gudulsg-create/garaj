// Garaj service worker: telefondaki kopya anında açılır; sunucudaki sürüm farklıysa yeni sayfa indirilir.
const ONBELLEK = 'garaj-v4';
const DOSYALAR = ['./manifest.webmanifest', './ikon/ikon-192.png', './ikon/ikon-512.png', './ikon/apple-touch-icon.png'];
const SAYFA = './index.html';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(ONBELLEK).then((c) => Promise.allSettled(DOSYALAR.map((f) => c.add(f)))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((a) => a !== ONBELLEK).map((a) => caches.delete(a)))).then(() => self.clients.claim()));
});

/** Sunucudaki sürüm numarası; 2,5 saniyede gelmezse null. Dosya birkaç bayttır. */
const sunucuSurumu = () => Promise.race([
  fetch(`surum.json?z=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json()).then((j) => j.surum).catch(() => null),
  new Promise((r) => { setTimeout(r, 2500, null); }),
]);

async function sayfa(e) {
  const c = await caches.open(ONBELLEK); const eski = await c.match(SAYFA);
  const [benim, yeni] = eski ? await Promise.all([eski.clone().text().then((m) => m.match(/Garaj (\d+\.\d+\.\d+)/)?.[1]), sunucuSurumu()]) : [];
  if (eski && (!yeni || yeni === benim)) return eski;
  try {
    // Sürüm numaralı adres: dağıtım ağındaki eski kopya gelmez, aynı sürüm ikinci kez indirilmez.
    const r = await fetch(yeni ? `./?s=${yeni}` : e.request.url); if (!r.ok) throw new Error(r.status);
    e.waitUntil(c.put(SAYFA, r.clone())); return r;
  } catch (h) { if (eski) return eski; throw h; }
}

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin || istek.url.includes('surum.json') || istek.url.includes('.mp4')) return; // film parça parça iner, önbelleğe girmez
  if (istek.mode === 'navigate') { e.respondWith(sayfa(e)); return; }
  e.respondWith(
    fetch(istek)
      .then((cevap) => {
        if (cevap.ok) { const kopya = cevap.clone(); e.waitUntil(caches.open(ONBELLEK).then((c) => c.put(istek, kopya))); }
        return cevap;
      })
      .catch(() => caches.match(istek).then((c) => c || Response.error())),
  );
});

self.addEventListener('push', (e) => {
  const { type, room } = e.data.json();
  if (type === 'test') {
    e.waitUntil(self.registration.showNotification('Garaj • Bildirimler açık', {
      body: 'Oyun davetleri ve sohbet bildirimleri bu cihaza gelecek.',
      icon: './ikon/ikon-192.png', tag: 'test', data: '#bildirim',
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
  if (type === 'antrenman') {
    e.waitUntil(self.registration.showNotification('Garaj Ligi • Antrenman saati', {
      body: 'Takımın sahada. Bir saat içinde gir, çalışmanı seç.',
      icon: './ikon/ikon-192.png', tag: 'antrenman', renotify: true, data: '#lig',
    }));
    return;
  }
  const davet = type === 'davet';
  const salon = room === 'salon';
  e.waitUntil(self.registration.showNotification(davet ? 'Garaj • Oyun daveti' : 'Garaj • Yeni mesaj', {
    body: davet ? 'Bir oyuncu seni masaya çağırıyor.' : salon ? 'Salon sohbetinde yeni mesaj var.' : 'Masa sohbetinde yeni mesaj var.',
    icon: './ikon/ikon-192.png', tag: type + room, data: salon ? '#sohbet' : davet ? '#bildirim' : '#oyunlar',
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL('./', self.registration.scope);
  url.hash = e.notification.data;
  e.waitUntil(clients.openWindow(url.href));
});
