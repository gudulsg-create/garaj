// Garaj — oyunun kurulum ekranındaki "Herkes kendi telefonundan" seçeneği. Düğmeyi ana.js dinler ve odayı kurar.
import { onlineMumkun } from './bulut.js';

export const onlineSecim = (oyun) => (onlineMumkun() ? `<section class="kart on-secim"><div><h3>Herkes kendi telefonundan</h3><p>Oda kur, arkadaşların kendi telefonundan katılsın.</p></div>
  <div class="eylem"><button type="button" class="ana" data-online-kur="${oyun}">Oda kur</button></div></section><p class="on-ayrac"><span>ya da tek telefonla oynayın</span></p>` : '');
