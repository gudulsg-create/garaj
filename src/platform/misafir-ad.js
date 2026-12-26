// Garaj — misafirin adı: telefonda saklanır, masaya ve odaya girerken sorulur.
const AD = 'garaj-misafir-ad'; let bellek = '';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const misafirAdi = () => { let v = bellek; try { v = localStorage.getItem(AD) ?? bellek; } catch { /* bellekteki kalır */ } return v.trim().slice(0, 24); };
export const adKutusu = (dugme) => `<section class="kart sl-ac"><label for="ms-ad"><b>Adın ne?</b></label><input id="ms-ad" maxlength="24" autocomplete="off" autocapitalize="words" value="${esc(misafirAdi())}"><button class="ana" data-ad>${dugme}</button><p class="not">Üyelik ve şifre gerekmez. Adını yalnız oynadığın kişiler ve Garaj üyeleri görür.</p></section>`;
/** Kutudaki adı saklar; boşsa kutuya döner ve false verir. */
export const adAl = (kok) => { const g = kok.querySelector('#ms-ad'); const v = g.value.trim().replace(/\s+/g, ' ').slice(0, 24); if (!v) { g.focus(); return false; } bellek = v; try { localStorage.setItem(AD, v); } catch { /* bellekte durur */ } return true; };
