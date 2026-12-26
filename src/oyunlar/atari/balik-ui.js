// Garaj — Cep Balığı ekranı: eski telefonun yeşil ekranı; altında yön kolu, ateş tuşları ve otomatik ateş kilidi.
import { W, H, TAVAN, TABAN, balikKur, balikAdim, torpido } from './balik.js';
import { cerceve, kutu, perde, dongu, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { kumandaKur, atesVar, BUYUK } from './kumanda.js';

const ZEMIN = '#b9c98a'; const SOLUK = '#adbd7f'; const NOKTA = '#232b16'; const O = 8; const ID = 'balik';
// Çizimler: # dolu nokta, . boş
const R = Object.fromEntries(Object.entries({
  balik1: '....###....|#..#####...|##########.|.#######.##|##########.|#..#####...|.....##....', balik2: '....###....|...#####...|.#########.|########.##|.#########.|...#####...|.....##....',
  yavru: '..####.#|.#.#####|########|.######.|..###..#', deniz1: '..###..|.#####.|#######|#.###.#|#######|.#.#.#.|.#.#.#.|#..#..#', deniz2: '..###..|.#####.|#######|#.###.#|#######|.#.#.#.|#..#..#|.#.#.#.',
  kilic: '.....#####..#|....#.#######.|#############|....########.|.....####...#', vatoz1: '....###....|..#######..|##.######..|###########|..#######.#|....###....|...........', vatoz2: '...........|....###....|##.######..|###########|#########.#|..#######..|....###....',
  mayin: '...#...|.#####.|.##.##.|###.###|.##.##.|.#####.|...#...',
  ahtapot1: '.....#######.....|...###########...|..#############..|.###############.|.###..#####..###.|####..#####..####|#################|#################|.######...######.|..#############..|...###########...|..##.##.#.##.##..|.##..#..#..#..##.|##..##..#..##..##|#...#...##..#...#|.##..#....#..##..',
  ahtapot2: '.....#######.....|...###########...|..#############..|.###############.|.###..#####..###.|####..#####..####|#################|#################|.######...######.|..#############..|...###########...|..##.##.#.##.##..|..#..#..#..#..#..|.##.##..#..##.##.|.#...#.##...#..#.|..#..##...##..#..',
  kopek1: '..........##..........|.........####.........|.....##########.....##|..##############..###.|.#.#################..|######################|.####################.|.#.#.#############..##.|..####..#######......##|.........###..........|..........##..........',
  can: '.#.#.|#####|#####|.###.|..#..', torpido: '.###.|#...#|#.#.#|#...#|.###.', nokta: '##|##', yosun: '..#|.#.|#..|.#.|..#|.#.|#..', kaya: '...###....|.#######..|##########', mercan: '#.#.#|#.#.#|#####|..#..|..#..',
}).map(([k, v]) => [k, v.split('|')]));
const RAKAM = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|..#|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map((x) => x.split('|'));
const YON = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }; const OTO = 'garaj-cep-oto';
const KLAVYE = { ...Object.fromEntries(Object.keys(YON).map((k) => [k, k])), ' ': 'ates', j: 'ates', x: 'buyuk', k: 'buyuk', Enter: 'buyuk', o: 'oto' };
const NOTA = { ates: [[1250, 0.03]], vur: [[620, 0.04]], al: [[880, 0.05], [1320, 0.07]], can: [[300, 0.12]], torpido: [[500, 0.05], [900, 0.08]], patron: [[330, 0.12], [262, 0.18]], bolum: [[660, 0.08], [880, 0.08], [1100, 0.16]], son: [[440, 0.12], [330, 0.12], [220, 0.28]] };

export function baslat(kok) {
  let s = balikKur(); let sesAcik = false; let sesCtx = null; const klavye = new Set(); let oto = false; try { oto = localStorage.getItem(OTO) === '1'; } catch { /* kapalı başlar */ } let kapandi = 0;
  kok.innerHTML = cerceve('Cep Balığı', kutu('Puan', 'puan') + kutu('Bölüm', 'bolum') + kutu('Rekor', 'rekor'), `<div class="cb-telefon"><div class="cb-cam at-alan"><canvas width="${W * O}" height="${H * O}" aria-label="Cep Balığı oyun ekranı"></canvas><div class="at-perde"></div></div>
    <div class="cb-kumanda"><div class="cb-kol"><div class="cb-yuva" data-kol aria-label="Yön kolu"><div class="cb-topuz" data-topuz></div></div></div><div class="cb-vur"><button type="button" class="buyuk" data-tus="2" aria-label="Büyük ateş">Büyük<b data-buyuk>3</b></button><button type="button" class="ates" data-tus="1">Ateş</button></div></div>
    <div class="cb-alt"><button type="button" data-ses aria-pressed="false">Ses kapalı</button><button type="button" class="cb-oto" data-oto aria-pressed="${oto}"><i aria-hidden="true"></i><span>Otomatik ateş</span></button><button type="button" data-dur>Durdur</button></div></div>`, 'Kolla yüz, Ateş ile kabarcık at. Büyük ateş önündeki her şeyi temizler, mayını yalnız o patlatır. Otomatik ateşi açarsan tuşa basmadan atar.');
  const c = kok.querySelector('canvas'); const g = c.getContext('2d'); const yaz = (k, v) => { const e = kok.querySelector(`b[data-${k}]`); const y = sayi(v); if (e.textContent !== y) e.textContent = y; }; yaz('rekor', rekorAl(ID)); let durdu = false;
  const giris = () => perde(kok, 'Cep Balığı', 'Sürülerden kaç, kabarcık at, bölüm sonunda deniz canavarını yen.', [['basla', 'Dal']]); giris();
  const sira = siraKur(kok, ID, () => rekorAl(ID), (p) => { rekorYaz(ID, p); yaz('rekor', rekorAl(ID)); });
  const cal = (l) => { if (!sesAcik || !sesCtx) return; let z = sesCtx.currentTime; for (const [hz, sn] of l) { const o = sesCtx.createOscillator(); const k = sesCtx.createGain(); o.type = 'square'; o.frequency.value = hz; k.gain.value = 0.05; o.connect(k).connect(sesCtx.destination); o.start(z); o.stop(z + sn); z += sn; } };

  // Ekran: her nokta ayrı kare, aralarında ince boşluk
  const n = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g.fillRect(x * O, y * O, O - 1, O - 1); };
  const ciz1 = (r, x, y) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < r.length; j++) for (let i = 0; i < r[j].length; i++) if (r[j][i] === '#') n(x + i, y + j); };
  const rakamlar = (v, sag, y) => { const l = String(v); for (let i = 0; i < l.length; i++) ciz1(RAKAM[Number(l[i])], sag - (l.length - i) * 4, y); };
  const ciz = () => {
    g.fillStyle = ZEMIN; g.fillRect(0, 0, W * O, H * O); g.fillStyle = SOLUK; for (let y = 0; y < H; y++) for (let x = (y % 2); x < W; x += 2) g.fillRect(x * O, y * O, O - 1, O - 1); g.fillStyle = NOKTA; const k = Math.floor(s.t * 5) % 2 + 1;
    for (let i = 0; i < s.can; i++) ciz1(R.can, 1 + i * 6, 1); ciz1(R.torpido, 37, 1); rakamlar(s.torpido, 47, 1); rakamlar(s.puan, W - 1, 1);
    // Deniz dibi bölüme göre değişir
    const yol = s.yol; for (let x = 0; x < W; x++) { const d = Math.floor(x + yol); n(x, 47); if ((d * 7) % 11 < 5) n(x, 46); } for (let i = -1; i < 5; i++) { const o = Math.floor(yol / 24) + i; const x = i * 24 - (yol % 24) + 10; const r = [R.yosun, R.kaya, R.mercan][(((o * 5 + s.bolum) % 3) + 3) % 3]; ciz1(r, x, 47 - r.length); }
    if (s.patron) { const w = Math.round((s.patron.can / s.patron.tam) * 30); for (let i = 0; i < 30; i++) { n(27 + i, 7); if (i < w) n(27 + i, 8); } }
    for (const e of s.dusman) { if (e.vur > 0 && Math.floor(e.vur * 40) % 2) continue; const r = R[e.t] ?? R[e.t + k] ?? R[e.t + 1]; ciz1(r, e.x, e.y); }
    for (const e of s.esya) if (Math.floor(s.t * 6) % 3) ciz1(R[e.t], e.x, e.y); for (const m of s.dmermi) ciz1(R.nokta, m.x, m.y);
    for (const m of s.mermi) if (m.buyuk) { for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; n(m.x + 4 + Math.cos(a) * 4, m.y + 6 + Math.sin(a) * 6); } } else { n(m.x, m.y); n(m.x + 1, m.y); n(m.x + 2, m.y); }
    if (!s.bitti && (!s.dokunmaz || Math.floor(s.dokunmaz * 9) % 2 || !s.basladi)) ciz1(R[`balik${k}`], s.x, s.y); for (const p of s.pat) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const r = (2 + p.t * 16) * p.b * 0.8; n(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
  };
  const yon = () => { let { x, y } = kum.durum; for (const t of klavye) if (YON[t]) { x += YON[t][0]; y += YON[t][1]; } return { x, y }; };
  const kum = kumandaKur(kok.querySelector('.cb-kumanda'), (t) => { if (t & BUYUK && !durdu) torpido(s); }); const buyukB = kok.querySelector('[data-buyuk]');
  const otoYap = () => { oto = !oto; kok.querySelector('[data-oto]').setAttribute('aria-pressed', oto); try { localStorage.setItem(OTO, oto ? '1' : '0'); } catch { /* bu oyunluk */ } };
  const dur = dongu(1 / 60, (dt) => {
    if (durdu) return; const once = s.bitti; balikAdim(s, dt, yon(), atesVar(kum.durum.tus, klavye.has('ates'), oto)); for (const e of s.ses.splice(0)) cal(NOTA[e] ?? []); if (once || !s.bitti) return;
    kapandi = performance.now(); const yeni = rekorYaz(ID, s.puan); yaz('rekor', rekorAl(ID)); sira.bitti(s.puan); navigator.vibrate?.(80); perde(kok, yeni ? 'Yeni rekor!' : 'Yakalandın', `${s.bolum}. bölüme kadar yüzdün, ${sayi(s.puan)} puan.`, [['basla', 'Tekrar dal']]);
  }, () => { yaz('puan', s.puan); yaz('bolum', s.bolum); if (buyukB.textContent !== String(s.torpido)) { buyukB.textContent = s.torpido; buyukB.parentElement.classList.toggle('bos', !s.torpido); } ciz(); });
  const basla = () => { s = balikKur(); s.basladi = true; durdu = false; durYazi(); perde(kok); };
  const durYazi = () => { kok.querySelector('[data-dur]').textContent = durdu ? 'Sürdür' : 'Durdur'; };
  const durdur = (d) => { if (!s.basladi || s.bitti) return; durdu = d; durYazi(); if (d) perde(kok, 'Durduruldu', 'Balık seni bekliyor.', [['devam', 'Sürdür']]); else perde(kok); };
  kok.addEventListener('click', (e) => {
    const is = e.target.closest('[data-is]')?.dataset.is; if (is === 'basla') basla(); else if (is === 'devam') durdur(false); else if (e.target.closest('[data-dur]')) { durdur(!durdu); e.target.blur(); } else if (e.target.closest('[data-oto]')) { otoYap(); e.target.closest('button').blur(); }
    else if (e.target.closest('[data-ses]')) { sesAcik = !sesAcik; try { sesCtx ??= new (window.AudioContext ?? window.webkitAudioContext)(); sesCtx.resume(); } catch { sesAcik = false; } const b = kok.querySelector('[data-ses]'); b.setAttribute('aria-pressed', sesAcik); b.textContent = sesAcik ? 'Ses açık' : 'Ses kapalı'; cal(NOTA.al); b.blur(); }
  });
  const tusla = (e, bas) => { const t = KLAVYE[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!t || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (bas && (!s.basladi || (s.bitti && performance.now() - kapandi > 600))) { if (!e.repeat) basla(); return; } if (t === 'buyuk' || t === 'oto') { if (bas && !e.repeat) { if (t === 'oto') otoYap(); else if (!durdu) torpido(s); } return; } if (bas) klavye.add(t); else klavye.delete(t); };
  const birak = () => klavye.clear(); window.addEventListener('blur', birak); const asagi = (e) => tusla(e, true); const yukari = (e) => tusla(e, false); document.addEventListener('keydown', asagi); document.addEventListener('keyup', yukari); const gizli = () => { if (document.hidden) durdur(true); }; document.addEventListener('visibilitychange', gizli);
  return () => { dur(); sira.kapat(); sesCtx?.close?.(); kum.kapat(); window.removeEventListener('blur', birak); document.removeEventListener('keydown', asagi); document.removeEventListener('keyup', yukari); document.removeEventListener('visibilitychange', gizli); };
}
export const CB_RESIM = R;
