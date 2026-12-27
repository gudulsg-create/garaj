// Kaçak Puf — ekranda uçan yazılar ve düşüş cümleleri.
export const CARPTI = { koni: 'Bakır kazanlara takıldın', varil: 'Sandığa takıldın', bariyer: 'Kilim askısına kafa attın', kamyonet: 'Çarşı tezgâhına bindirdin', minibus: 'Örtülü arabaya tosladın', lastikler: 'Sandık yığınına gömüldün' };
/** Eski sahnenin (gerçekçi sokak açılamayınca) engelleri başka eşyalardır. */
export const CARPTI_YEDEK = { koni: 'Konilere takıldın', varil: 'Rulo halıya takıldın', bariyer: 'Bariyere kafa attın', kamyonet: 'Kamyonete bindirdin', minibus: 'Minibüse bindirdin', lastikler: 'Berjerlere gömüldün' };
/** Bu fizik adımının yazısı: pat olaylar, ek kazanılan puan. → [yazı, tür] ya da null */
export function olayYazisi(pat, ek) {
  const var_ = (t) => pat.some((p) => p.t === 0 && p.tur === t); if (var_('tokez')) return ['Sendeledin! Bir daha takılma', 'uyari']; if (!(ek > 0)) return null;
  if (var_('yaka')) return [`Pufu yakaladın! +${ek}`, 'guclu']; if (var_('bin')) return [`Üstünden! +${ek}`, 'guclu']; if (var_('kil')) return [`Kıl payı +${ek}`, ek > 3 ? 'guclu' : '']; return [`Uçtu! +${ek}`, 'guclu'];
}
/** Pufa kalan yol ve göstergenin doluluğu (%) */
export const pufYazisi = (ara) => (typeof ara !== 'number' ? null : [`Pufa ${Math.max(1, Math.round(ara))} m`, Math.round(Math.max(0, Math.min(100, 100 - ((ara - 3) / 36) * 100)))]);
