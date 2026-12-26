// Garaj — açık sayfa eski kalmasın: sunucudaki sürüm numarası sorulur, yenisi varsa sayfa kendini yeniler.
const GUVENLI = ['', 'oyunlar', 'turnuvalar', 'grup', 'bildirim', 'gunluk', 'turnuva', 'profil']; // oyunu bölmeden yenilenebilen sayfalar

/** '7.6.10' > '7.6.9' */
export const yeniMi = (a, b) => { const [x, y] = [a, b].map((s) => String(s).split('.').map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

export function surumDenetle() {
  const benim = document.querySelector('footer.alt')?.textContent.match(/Garaj (\d+\.\d+\.\d+)/)?.[1]; if (!benim || !location.hostname.endsWith('github.io')) return;
  const acilis = Date.now(); let soruyor = false;
  const yenile = (s) => { try { if (Date.now() - Number(sessionStorage.getItem(`garaj-surum-${s}`)) < 300_000) return; sessionStorage.setItem(`garaj-surum-${s}`, Date.now()); } catch { return; /* gizli sekme: döngüye girmesin */ } location.replace(`${location.pathname}?s=${s}${location.hash}`); };
  const sor = async () => {
    if (soruyor || document.visibilityState !== 'visible') return; soruyor = true;
    try {
      const { surum } = await (await fetch(`surum.json?z=${Date.now()}`, { cache: 'no-store' })).json();
      if (yeniMi(surum, benim)) {
        if (Date.now() - acilis < 15_000 || GUVENLI.includes(location.hash.slice(1).split('/')[0])) yenile(surum);
        else if (!document.querySelector('.surum-bant')) { const b = document.createElement('button'); b.className = 'surum-bant'; b.textContent = 'Yeni sürüm var, yenilemek için dokun'; b.onclick = () => { try { sessionStorage.removeItem(`garaj-surum-${surum}`); } catch { /* gizli sekme */ } yenile(surum); }; document.body.append(b); }
      }
    } catch { /* ağ yok, sonra yeniden sorulur */ }
    soruyor = false;
  };
  sor(); setInterval(sor, 60_000); document.addEventListener('visibilitychange', sor); window.addEventListener('pageshow', sor); window.addEventListener('hashchange', () => { if (document.querySelector('.surum-bant')) sor(); });
}
