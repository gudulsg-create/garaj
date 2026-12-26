// Garaj Dövüşü — yüzey dokularını (tuğla, beton, ahşap, kumaş, deri, sıva, metal) üretir. Tarayıcıda çalışır; çıktısı dovus/y-*.webp olarak saklanır.
// Oyunda üretilmez: gölgelendiricinin derlenmesi bazı bilgisayarlarda yarım dakika sürüyor.
const BOY = { tugla: 1.5, beton: 3, ahsap: 1.2, kumas: 0.36, deri: 0.5, siva: 2, metal: 0.8 }; const COZ = { tugla: 1024, beton: 1024, ahsap: 1024, kumas: 512, deri: 512, siva: 512, metal: 512 };
const FIRIN = `#version 300 es\nprecision highp float;\n#define uTur TURNO\nuniform int uGec; in vec2 vU; out vec4 o;
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gu(vec2 p, vec2 per){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, per); vec2 b = mod(i + 1., per); return mix(mix(h1(a), h1(vec2(b.x, a.y)), f.x), mix(h1(vec2(a.x, b.y)), h1(b), f.x), f.y); }
float fb(vec2 u, float k){ float s = 0.; float a = .5; for (int i = 0; i < 6; i++) { s += a * gu(u * k + float(i) * 7., vec2(k)); k *= 2.; a *= .5; } return s; }
vec2 vor(vec2 u, float k){ vec2 p = u * k; vec2 i = floor(p); vec2 f = fract(p); float a = 9.; float b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec2 c = mod(i + g, k); float d = length(g + vec2(h1(c), h1(c + 41.)) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b); }
vec4 mal(vec2 u, out float h){
#if uTur == 0
  { vec2 t = u * vec2(6., 18.); float r = floor(t.y); t.x += mod(r, 2.) * .5 + (h1(vec2(r, 3.)) - .5) * .06; vec2 i = vec2(mod(floor(t.x), 6.), r); vec2 f = fract(t); float ka = fb(u, 24.); vec2 k = min(f, 1. - f) * vec2(.25, .0833) + (ka - .5) * .006; float t1 = smoothstep(.004, .010, min(k.x, k.y)); float v = h1(i + 9.); float pu = fb(u + 3., 40.);
    vec3 c = mix(vec3(.40, .30, .27), vec3(.66, .49, .42), v) * (.72 + .56 * pu); c = mix(c, vec3(.30, .27, .26), smoothstep(.82, .95, h1(i + 77.)) * .7); c = mix(vec3(.56, .53, .50) * (.7 + .5 * fb(u, 60.)), c, t1); c *= .82 + .36 * fb(u + 9., 3.); h = t1 * (.0075 + .003 * (v - .5)) + pu * .0035; return vec4(c, .93 - .1 * t1 * v); }
#elif uTur == 1
  { float a = fb(u, 4.); float b = fb(u + 5., 24.); float leke = smoothstep(.52, .72, fb(u + 13., 6.)); vec3 c = vec3(.5, .49, .47) * (.62 + .5 * a + .28 * b); c = mix(c, c * vec3(.72, .7, .68), leke * .55); float nk = step(.985, h1(floor(u * 512.))) * .06; h = b * .0007; return vec4(c + nk, .30 + .34 * b + .16 * leke); }
#elif uTur == 2
  { float s = u.y * 8.; float r = floor(s); float f = fract(s); vec2 w = vec2(u.x + h1(vec2(r, 1.)), u.y); float da = gu(vec2(w.x * 3., u.y * 64. + 5. * gu(vec2(w.x * 4., r * 3.), vec2(4., 64.))), vec2(3., 64.)); float in1 = gu(vec2(w.x * 10., u.y * 460.), vec2(10., 460.)); float dl = smoothstep(.0, .035, min(f, 1. - f)); float uc = smoothstep(.0, .0025, abs(fract(w.x * 1.) - .5)); float v = h1(vec2(r, 7.));
    vec3 c = vec3(.56, .5, .44) * (.62 + .34 * v + .34 * da + .22 * in1); c *= mix(.3, 1., dl * uc); h = dl * uc * .003 + in1 * .0005 + da * .0004; return vec4(c, .42 + .22 * in1); }
#elif uTur == 3
  { vec2 t = u * 128.; vec2 i = floor(t); vec2 f = fract(t) - .5; float ust = mod(i.x + i.y, 2.); float a = ust > .5 ? 1. - 2. * abs(f.x) : 1. - 2. * abs(f.y); float n = fb(u, 6.); float l = h1(mod(i, 128.)); vec3 c = vec3(.5) * (.55 + .4 * a + .22 * l) * (.8 + .4 * n); h = a * .0007 + n * .002; return vec4(c, .96); }
#elif uTur == 4
  { vec2 v = vor(u, 44.); float k = smoothstep(.0, .16, v.y - v.x); float n = fb(u, 5.); float kir = abs(fb(u + 4., 7.) - .5); float kr = smoothstep(.0, .02, kir); vec3 c = vec3(.5) * (.62 + .24 * k + .42 * n) * mix(.72, 1., kr); h = k * .0006 + kr * .0008 + n * .003; return vec4(c, .40 + .2 * (1. - k) + .16 * n); }
#elif uTur == 5
  { float n = fb(u, 5.); float i = fb(u + 2., 60.); vec3 c = vec3(.5) * (.84 + .24 * n + .1 * i); h = i * .0016 + n * .002; return vec4(c, .85); }
#else
  float c0 = gu(vec2(u.x * 6., u.y * 300.), vec2(6., 300.)); float n = fb(u, 6.); h = c0 * .00025 + n * .0008; float pas = smoothstep(.66, .8, n) * .3; return vec4(mix(vec3(.5) * (.86 + .2 * c0), vec3(.34, .27, .22), pas * .5), .34 + .2 * c0 + pas * .35);
#endif
}
void main(){ float h; vec4 c = mal(vU, h); if (uGec == 0) { o = vec4(c.rgb, 1.); return; } float e = 1. / 1024.; float hx; float hy; mal(fract(vU + vec2(e, 0.)), hx); mal(fract(vU + vec2(0., e)), hy); o = vec4((vec2(hx, hy) - h) / e * .5 * BOYU + .5, c.a, 1.); }`;

/** kaydet(ad, blob): her yüzey için renk (-r) ve ayrıntı (-n: eğim x, eğim y, pürüz) resmi. */
export async function yuzeyUret(kaydet, kalite = 0.86) {
  for (const [no, [ad, boy]] of Object.entries(BOY).entries()) for (const gec of [0, 1]) {
    const c = document.createElement('canvas'); c.width = c.height = COZ[ad]; const g = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); const p = g.createProgram(); const VS = '#version 300 es\nout vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }';
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FIRIN.replace('TURNO', no).replace('BOYU', `(1. / ${boy.toFixed(2)})`)]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); g.useProgram(p); g.uniform1i(g.getUniformLocation(p, 'uGec'), gec); g.drawArrays(g.TRIANGLES, 0, 3); await kaydet(`y-${ad}-${gec ? 'n' : 'r'}.webp`, await new Promise((r) => { c.toBlob(r, 'image/webp', gec ? Math.min(0.95, kalite + 0.06) : kalite); })); g.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
