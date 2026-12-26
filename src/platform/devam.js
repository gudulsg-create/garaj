// Garaj — oyun bitince "Devam et": aynı ayarlı yeni masanın kimliği herkesin telefonunda aynı çıkar, ilk basan masayı kurar.
export const devamId = (id) => { const m = id.match(/^(.*)d(\d+)$/); return m ? `${m[1]}d${Number(m[2]) + 1}` : `${id}d1`; };
/** Devam masası zaten kurulmuşsa oraya gidince bir kereliğine kendiliğinden oturulur. */
export const oturIste = (id) => { try { sessionStorage.setItem(`garaj-otur-${id}`, '1'); } catch { /* yok say */ } };
export const oturIstendi = (id) => { try { const v = sessionStorage.getItem(`garaj-otur-${id}`); sessionStorage.removeItem(`garaj-otur-${id}`); return !!v; } catch { return false; } };
/** Bitmiş masanın altındaki düğmeler. */
export const devamDugmesi = (geri) => `<div class="ms-dugme"><button class="ana" data-is="devam">Devam et</button><a class="dugme" href="${geri}">Oyunlara dön</a></div>`;
