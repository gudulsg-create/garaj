import { bulut } from './bulut.js';

const api = 'https://garaj-bildirim.gudul-sg.workers.dev';
const anahtar = 'garaj-push';
async function istek(veri) {
  const b = await bulut();
  const r = await fetch(api, {
    method: 'POST', headers: { Authorization: 'Bearer ' + await b.token(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...veri, uid: b.uid }), keepalive: true, signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw Error('Bildirim sunucusuna ulaşılamadı.');
}

export function haberVer(type, room, id) {
  istek({ type, room, id }).catch(() => {}); // Bildirim hatası oyun akışını durdurmasın.
}

export async function bildirimKapat() {
  if (!localStorage.getItem(anahtar)) return;
  const kayit = await navigator.serviceWorker.getRegistration();
  const sub = await kayit?.pushManager?.getSubscription();
  if (sub) await sub.unsubscribe();
  localStorage.removeItem(anahtar);
  await istek({ type: 'off' }).catch(() => {});
}

export function bildirimKur(kok, uye) {
  const alan = kok.querySelector('[data-bildirim]');
  const buton = alan.querySelector('button');
  const bilgi = alan.querySelector('p');
  if (!('PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator && isSecureContext)) {
    bilgi.textContent = 'iPhone’da Safari’den Paylaş → Ana Ekrana Ekle’yi seçip Garaj’ı simgesinden aç. Diğer cihazlarda bildirim destekleyen bir tarayıcı kullan.';
    buton.hidden = true;
    return;
  }
  const acik = () => localStorage.getItem(anahtar) === uye && Notification.permission === 'granted';
  function goster() {
    buton.textContent = acik() ? 'Bildirimleri kapat' : 'Bildirimleri aç';
    bilgi.textContent = Notification.permission === 'denied' ? 'Bu siteye tarayıcı ayarlarından bildirim izni ver.' :
      'Bu cihazda oyun davetleri, salon ve masa sohbetleri için uyarı al. Mesaj içeriği gizli kalır.';
    buton.disabled = Notification.permission === 'denied';
  }
  goster();
  buton.onclick = async () => {
    buton.disabled = true;
    try {
      if (acik()) await bildirimKapat();
      else {
        if (await Notification.requestPermission() !== 'granted') { goster(); return; }
        const kayit = await navigator.serviceWorker.register('sw.js');
        await navigator.serviceWorker.ready;
        const publicKey = await (await fetch(api)).json();
        const sub = await kayit.pushManager.getSubscription() || await kayit.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
        await istek({ type: 'subscribe', sub });
        localStorage.setItem(anahtar, uye);
      }
      goster();
    } catch {
      goster();
      bilgi.textContent = 'İşlem tamamlanamadı. Bağlantını ve bildirim iznini kontrol edip tekrar dene.';
    }
  };
}
