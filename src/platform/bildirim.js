import { bulut } from './bulut.js';

const api = 'https://garaj-bildirim.gudul-sg.workers.dev';
const anahtar = 'garaj-push';
async function istek(veri) {
  const b = await bulut();
  for (let i = 0; i < 2; i++) {
    const token = i ? await b.yenile() : await b.token();
    const r = await fetch(api, {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...veri, uid: b.uid }), keepalive: veri.type !== 'subscribe',
      signal: AbortSignal.timeout?.(25000),
    });
    if (r.ok) return;
    const kod = (await r.json().catch(() => null))?.error || 'http-' + r.status;
    if (!i && kod === 'firebase-401') continue;
    throw Object.assign(Error(), { kod });
  }
}

export function haberVer(type, room, id) {
  istek({ type, room, id }).catch(() => {}); // Bildirim hatası oyun akışını durdurmasın.
}

const planAnahtari = 'garaj-antrenman'; let planYolda = '';
/** Garaj Ligi'nin antrenman saatlerini bildirim sunucusuna verir; yalnız bu cihazda bildirim açıksa ve plan değiştiyse. Gitmezse beş dakika sonra yeniden denenir. */
export function antrenmanBildir(uye, plan) {
  const v = JSON.stringify(plan); if (localStorage.getItem(anahtar) !== uye || localStorage.getItem(planAnahtari) === v || planYolda === v) return;
  planYolda = v; istek({ type: 'antrenman', ...plan }).then(() => localStorage.setItem(planAnahtari, v)).then(() => { planYolda = ''; }, () => { setTimeout(() => { planYolda = ''; }, 300_000); });
}

export async function bildirimKapat() {
  if (!localStorage.getItem(anahtar)) return;
  const kayit = await navigator.serviceWorker.getRegistration();
  const sub = await kayit?.pushManager?.getSubscription();
  if (sub) await sub.unsubscribe();
  localStorage.removeItem(anahtar); localStorage.removeItem(planAnahtari);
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
      'Bu cihazda oyun davetleri, salon ve masa sohbetleri, lig antrenmanın ve cuma kutlaması için uyarı al. Mesaj içeriği gizli kalır.';
    buton.disabled = Notification.permission === 'denied';
  }
  goster();
  let hazir;
  function hazirla() {
    return Promise.all([
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready),
      fetch(api, { signal: AbortSignal.timeout?.(15000) }).then(async r => {
        if (!r.ok) throw Error();
        const k = (await r.json()).replaceAll('-', '+').replaceAll('_', '/');
        return Uint8Array.from(atob(k.padEnd(Math.ceil(k.length / 4) * 4, '=')), c => c.charCodeAt(0));
      }),
    ]);
  }
  if (!acik() && Notification.permission !== 'denied') hazir = hazirla().catch(() => null);
  buton.onclick = async () => {
    buton.disabled = true;
    let adim = 'İzin';
    try {
      if (acik()) { adim = 'Kapatma'; await bildirimKapat(); }
      else {
        if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') { goster(); return; }
        adim = 'Bildirim servisi';
        bilgi.textContent = 'Cihaz kaydediliyor…';
        const [kayit, key] = (await hazir) || await hazirla();
        adim = 'Cihaz aboneliği';
        const pm = kayit.pushManager;
        let sub = await pm.getSubscription();
        const eski = sub?.options?.applicationServerKey;
        if (eski && (eski.byteLength !== key.length || new Uint8Array(eski).some((v,i) => v !== key[i]))) {
          await sub.unsubscribe();
          sub = null;
        }
        for (let i = 0; i < 2; i++) {
          adim = 'Cihaz aboneliği';
          sub ??= await pm.subscribe({ userVisibleOnly: true, applicationServerKey: key });
          adim = 'Sunucu kaydı';
          try {
            await istek({ type: 'subscribe', sub: sub.toJSON() });
            break;
          } catch (e) {
            if (i || !['push-404','push-410','push-403','push-400'].includes(e.kod)) throw e;
            await sub.unsubscribe();
            sub = null;
          }
        }
        adim = 'Cihaza kaydetme';
        localStorage.setItem(anahtar, uye); localStorage.removeItem(planAnahtari);
      }
      goster();
      if (acik()) bilgi.textContent = 'Bildirimler bu cihazda açık.';
    } catch (e) {
      goster();
      hazir = null;
      const kod = e.kod || e.name;
      bilgi.textContent = adim + ' başarısız (' + kod + '). ' +
        (kod === 'member' || kod === 'firebase-401' ? 'Garaj hesabından çıkıp yeniden giriş yap.' :
         kod === 'NotAllowedError' ? 'Bildirim iznini kontrol et ve tekrar dokun.' : 'Tekrar dene veya bu kodu bildir.');
    }
  };
}
