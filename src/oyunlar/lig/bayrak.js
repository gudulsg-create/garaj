// Garaj Ligi — Türk bayrağı (saf): 2893 sayılı kanunun ölçüleriyle. Birim bayrağın enidir (yüksekliği); x direkten uca, y ortadan ölçülür.
/** en: boy; dis ve ic: ayın iki dairesinin [merkez x, yarıçap]ı; yildiz: [merkez x, yarıçap]. */
export const BAYRAK = { en: 1.5, dis: [0.5, 0.25], ic: [0.5625, 0.2], yildiz: [0.5625 - 0.2 + 1 / 3 + 0.125, 0.125], renk: '#e30a17' };
/** Yıldızın on köşesi, bir ucu aya bakar: [[x, y]]. */
export const yildizKose = () => Array.from({ length: 10 }, (_, i) => { const r = BAYRAK.yildiz[1] * (i % 2 ? 0.381966 : 1); const a = Math.PI + (i * Math.PI) / 5; return [BAYRAK.yildiz[0] + Math.cos(a) * r, 0.5 + Math.sin(a) * r]; });
/** Bayrağı tuvale çizer; h: yükseklik (piksel). */
export function bayrakCiz(g, h) {
  const daire = ([x, r], c) => { g.fillStyle = c; g.beginPath(); g.arc(x * h, h / 2, r * h, 0, Math.PI * 2); g.fill(); }; g.fillStyle = BAYRAK.renk; g.fillRect(0, 0, BAYRAK.en * h, h); daire(BAYRAK.dis, '#fff'); daire(BAYRAK.ic, BAYRAK.renk);
  g.fillStyle = '#fff'; g.beginPath(); yildizKose().forEach(([x, y], i) => (i ? g.lineTo(x * h, y * h) : g.moveTo(x * h, y * h))); g.fill();
}
const n = (x) => Math.round(x * 1e4) / 100;
/** Yazının yanındaki küçük bayrak. */
export const bayrakSvg = () => `<svg class="bayrak" viewBox="0 0 150 100" role="img" aria-label="Türk bayrağı"><path fill="${BAYRAK.renk}" d="M0 0h150v100H0z"/><circle cx="${n(BAYRAK.dis[0])}" cy="50" r="${n(BAYRAK.dis[1])}" fill="#fff"/><circle cx="${n(BAYRAK.ic[0])}" cy="50" r="${n(BAYRAK.ic[1])}" fill="${BAYRAK.renk}"/><path fill="#fff" d="M${yildizKose().map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z"/></svg>`;
