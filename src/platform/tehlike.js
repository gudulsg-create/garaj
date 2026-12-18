// Garaj — oyun hakkı ya da coin bitince çıkan "tehlike" uyarısı ve salondaki oyunların mini emojileri.

export const OYUN_EMOJI = {
  yuzbir: '🀄', batak: '♠️', poker: '💰', pisti: '🃏', tavla: '🪵', antep: '🗺️', tombala: '🎟️', satranc: '♟️', dama: '⚪',
  sudoku: '🔢', zar: '🎲', penalti: '⚽', kapak: '🥤', istif: '🧱', slot: '🎰', rulet: '🎡', blackjack: '♦️',
};

const SOZLER = [
  'Kasa her zaman kazanır. Bugünlük sen dinlen.',
  'Bir el daha derken gün bitti. Yarın yeni hak, yeni umut.',
  'Kazanınca bırakmak zor, kaybedince bırakmak daha zor. Ara ver.',
  'Coinler gerçek para değil ama bu his gerçek. Mola zamanı.',
  'Şans dönmedi, sadece yoruldu. Yarın tekrar dene.',
];

/** hak: bugün kalan oyun hakkı, elde: oynanabilir coin, enAz: en küçük bahis. Sorun yoksa null. */
export function tehlikeMesaji({ hak, elde, enAz, tohum = Math.floor(Date.now() / 86400000) }) {
  const tur = hak < 1 ? 'hak' : elde < enAz ? 'coin' : null; if (!tur) return null;
  return { tur, baslik: tur === 'hak' ? 'Bugünlük oyun hakkın bitti' : 'Sevap Coinin bitti', metin: SOZLER[Math.abs(tohum) % SOZLER.length] };
}

export function tehlikeHtml(m) {
  if (!m) return '';
  return `<section class="tehlike" role="alert"><div class="tehlike-serit" aria-hidden="true"></div>
    <div class="tehlike-ic"><span class="tehlike-isaret" aria-hidden="true">⚠️</span><div><b>${m.baslik}</b><strong>Kumar oynamak böyle bir şey işte.</strong><p>${m.metin}</p>${m.tur === 'coin' ? '<p class="tehlike-not">Her gün 100 coin hakkın geliyor.</p>' : '<p class="tehlike-not">Hakkın gece 00:00\'da yenilenir.</p>'}</div></div>
    <div class="tehlike-serit" aria-hidden="true"></div></section>`;
}
