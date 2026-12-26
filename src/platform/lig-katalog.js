// Garaj — Garaj Ligi duyurusu (#ligkatalog). Katalog ayrı bir sayfadır (katalog/garaj-ligi/); açılınca iner, kendi çerçevesinde durur, stilleri Garaj'a karışmaz.
const YER = 'katalog/garaj-ligi/';
export function ligKatalogSayfasi(kok) {
  let kapandi = false; kok.innerHTML = '<div class="lk-sayfa"><div class="lk-ust"><a class="kucuk geri" href="#turnuvalar">← Turnuvalar</a><b>Garaj Ligi</b></div><p class="lk-durum" role="status">Katalog açılıyor…</p></div>'; const sayfa = kok.firstElementChild;
  document.body.classList.add('lk-acik');
  async function ac() {
    const durum = sayfa.querySelector('.lk-durum');
    try {
      const r = await fetch(`${YER}index.html`); if (!r.ok) throw new Error(r.status); const m = await r.text(); if (kapandi) return;
      // Adresle açılsa service worker çerçeveye ana sayfayı verirdi; bu yüzden içerik doğrudan konur.
      const f = document.createElement('iframe'); f.title = 'Garaj Ligi kataloğu'; f.srcdoc = m.replace('<head>', `<head><base href="${new URL(YER, location.href.split('#')[0]).href}">`); durum.replaceWith(f);
    } catch { if (!kapandi) { durum.innerHTML = 'Katalog açılamadı. Bağlantını denetle. <button class="ana">Yeniden dene</button>'; durum.querySelector('button').addEventListener('click', () => { durum.textContent = 'Katalog açılıyor…'; ac(); }); } }
  }
  ac(); return () => { kapandi = true; document.body.classList.remove('lk-acik'); kok.replaceChildren(); };
}
