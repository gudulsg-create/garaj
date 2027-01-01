// Garaj Ligi 3B — taraftar gruplarının pankartları: boyanmış kumaş görüntüsü ve rüzgârda dalgalanan bez. Yerleri de buradadır.
import { KAT } from './koltuk.js';

const YT = 'Barlow, system-ui, sans-serif'; const isik = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
/** Grupların karşı tribündeki yeri: [orta x, basamağa göre yarı en]. */
const ORTA = { a: -12, b: 12, c: -34, d: 34 }; const YARI = [0, 6, 7.5, 9, 10];
/** gr: {a: basamak}, adlar: {a: {ad, p}} → [{h, sv, x, en, ad, p}] */
export const grupYerleri = (gr, adlar = {}) => Object.entries(gr ?? {}).filter(([h, n]) => ORTA[h] !== undefined && n > 0).map(([h, sv]) => ({ h, sv, x: ORTA[h], en: YARI[sv], ad: adlar?.[h]?.ad ?? '', p: adlar?.[h]?.p ?? '' }));
/** Kumaş: dokuma, lekeler, katlanma izleri; kenarda dikiş ve ip halkaları. */
function kumas(g, W, H, zemin) {
  g.fillStyle = zemin; g.fillRect(0, 0, W, H); let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(r() * W, r() * H, 2 + r() * 26, 1); }
}
function yipranma(g, W, H) {
  let t = 99; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; for (let i = 0; i < 9; i++) { const x = (i + 0.5 + (r() - 0.5) * 0.5) * (W / 9); const q = g.createLinearGradient(x - 26, 0, x + 26, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.45, 'rgba(0,0,0,.2)'); q.addColorStop(0.55, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - 26, 0, 52, H); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.setLineDash([14, 9]); g.strokeRect(11, 11, W - 22, H - 22); g.setLineDash([]); for (let i = 0; i <= 8; i++) for (const y of [20, H - 20]) { const x = 20 + (i / 8) * (W - 40); g.fillStyle = '#b9bdc6'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#15171d'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
}
/** Fırçayla boyanmış yazı: kenarları hafif kaçık, içinde boya izleri. */
function boya(g, yazi, x, y, boy, en, renk, kontur) {
  let p = boy; do { g.font = `800 ${p}px ${YT}`; p -= 4; } while (g.measureText(yazi).width > en && p > 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = kontur; g.lineWidth = p * 0.16; g.strokeText(yazi, x, y); g.fillStyle = renk; for (const [a, b, s] of [[-2, 1, 0.5], [2, -1, 0.5], [0, 0, 1]]) { g.globalAlpha = s; g.fillText(yazi, x + a, y + b); } g.globalAlpha = 1;
  let t = yazi.length * 31 + 5; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; for (let i = 0; i < 90; i++) { g.fillStyle = kontur; g.globalAlpha = 0.07; g.fillRect(x - en / 2 + r() * en, y - p / 2 + r() * p, 30 + r() * 120, 1.5 + r() * 2); } g.globalAlpha = 1;
}
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
/** Grubun adı: kulüp renginde bez, uçlarda ikinci renk kuşakları. */
export function isimBezi(ev, ad) {
  const W = 1536; const H = 208; const [c, g] = tuval(W, H); const [a, b] = ev.renk; kumas(g, W, H, a); g.fillStyle = b; for (const x of [0, 70, W - 110, W - 40]) { g.beginPath(); g.moveTo(x + 24, 0); g.lineTo(x + 64, 0); g.lineTo(x + 40, H); g.lineTo(x, H); g.fill(); }
  const koyu = isik(a) < 0.5; const yazi = Math.abs(isik(a) - isik(b)) > 0.35 ? b : koyu ? '#ffffff' : '#101014'; boya(g, ad.toLocaleUpperCase('tr'), W / 2, H / 2 + 6, 168, W - 340, yazi, isik(yazi) > 0.5 ? '#101014' : '#ffffff'); yipranma(g, W, H); return c;
}
/** Pankart sözü: ham bez üstüne kulüp renginde el yazısı gibi boya. */
export function sozBezi(ev, soz) {
  const W = 1536; const H = 256; const [c, g] = tuval(W, H); const [a, b] = ev.renk; kumas(g, W, H, '#ece7da'); const koyu = isik(a) < 0.6 ? a : isik(b) < 0.6 ? b : '#15151a'; g.save(); g.translate(W / 2, H / 2 + 8); g.rotate(-0.008); boya(g, soz.toLocaleUpperCase('tr'), 0, 0, 190, W - 150, koyu, '#fbf8ef'); g.restore(); g.fillStyle = koyu; g.globalAlpha = 0.85; for (let i = 0; i < 7; i++) { const x = 130 + i * ((W - 260) / 6); g.fillRect(x + (i % 2) * 7, H - 48, 4, 14 + (i * 13) % 22); } g.globalAlpha = 1; yipranma(g, W, H); return c;
}
const BAS = '#version 300 es\nprecision highp float;\n';
const VS = `${BAS}layout(location=0) in vec2 k; uniform mat4 uPV; uniform vec4 uY; uniform vec4 uB; out vec2 vU; out float vI; float dal(vec2 q){ float s = .25 + .75 * q.y; return (sin(q.x * 9. + uY.w * 1.7 + uB.w) * .11 + sin(q.x * 21. - uY.w * 2.6 + q.y * 4. + uB.w) * .045) * s; }
void main(){ vec2 q = vec2(k.x, k.y); float d = dal(q); float e = .01; vec2 n = vec2(dal(q + vec2(e, 0.)) - d, dal(q + vec2(0., e)) - d) / e; float c = cos(uB.z); float s = sin(uB.z); float y = (.5 - k.y) * uB.y - abs(sin(k.x * 25.1)) * .05 * (1. - k.y); vec3 w = uY.xyz + vec3((k.x - .5) * uB.x, y * c + d * s, -y * s + d * c); vU = k; vI = clamp(.86 + n.x * .16 - n.y * .12, .45, 1.25); gl_Position = uPV * vec4(w, 1.); }`;
const FS = `${BAS}in vec2 vU; in float vI; uniform sampler2D uD; out vec4 o; void main(){ vec3 c = pow(texture(uD, vU).rgb, vec3(2.2)) * vI * 1.05; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;
/** m: motor. ciz(pv, z, l): l: [{x, y, z, en, boy, egim, d: doku}] */
export function bezKur(m) {
  const { g } = m; let P = null; const N = 44; const M = 5; const v = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) v.push((i + a) / N, (j + b) / M);
  m.kurulum(() => { P = { p: m.derle(VS, FS), v: g.createVertexArray() }; g.bindVertexArray(P.v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null); });
  return { ciz(pv, z, l) { if (!l.length) return; const { u } = P.p; g.useProgram(P.p.p); g.uniformMatrix4fv(u.uPV, false, pv); g.activeTexture(g.TEXTURE0); g.bindVertexArray(P.v); l.forEach((b, i) => { g.bindTexture(g.TEXTURE_2D, b.d.t); g.uniform4f(u.uY, b.x, b.y, b.z, z % 1000); g.uniform4f(u.uB, b.en, b.boy, b.egim ?? 0, i * 2.3); g.drawArrays(g.TRIANGLES, 0, v.length / 2); }); g.bindVertexArray(null); } };
}
/** Bezlerin yeri: ad, üst katın önündeki korkulukta; tek katlı statta sahanın kenarındaki duvarda. Söz, grubun ön sırasının önünde; ortadakiler yedek kulübelerinin üstünden görünecek kadar yüksekte. */
export function bezYerleri(l, kat) {
  const ust = KAT[kat][1]; return l.flatMap((x) => [...(x.ad ? [ust ? { h: x.h, t: 'ad', x: x.x, y: ust[1] - 1.45, z: -42.5 - ust[0] + 0.55, en: x.en * 2, boy: 2.1, egim: 0.06 } : { h: x.h, t: 'ad', x: x.x, y: 1.05, z: -42.1, en: x.en * 2, boy: 1.7, egim: 0.05 }] : []), ...(x.p ? [{ h: x.h, t: 'p', x: x.x, y: Math.abs(x.x) < 24 ? 3.6 : ust ? 2.25 : 3.1, z: -42.35, en: x.en * 1.8, boy: 2.4, egim: 0.16 }] : [])]);
}
