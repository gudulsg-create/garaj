import { sekil, levhaModeli } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { mekan } from './mekan.js';
import { figurParcalari, tenRengi, sacRengi } from './figur.js';

function sehpa() {
  const s = sekil().silindir(0, .38, 0, .77, .09, 0xae6233, 24, .025);
  for (const x of [-.44, .44]) {
    for (const z of [-.34, .34]) s.cubuk([x, 0, z], [x, .4, z], .04, 0x66331a);
    s.silindir(x, .47, 0, .16, .02, 0xf5efe1, 14).torna([[0, 0], [.082, 0], [.085, .05], [.055, .13], [.089, .23], [0, .23]], 0xb43010, 14, x, .49, 0)
      .silindir(x, .715, 0, .092, .014, 0xffcd82, 14);
  }
  s.torna([[.12, 0], [.21, .11], [.19, .13], [.14, .04]], 0x397f92, 18, 0, .47, 0);
  for (let i = 0; i < 13; i++) s.kure(.14 * Math.sin(4 * i), .59 + .035 * Math.sin(i), .1 * Math.cos(i), .042, .04, .06, i % 2 ? 0xffbc58 : 0xb5612d, 4, 5);
  return s.bitir();
}

function dekor() {
  const s = sekil().kutu(0, 11.2, -3.5, 40, 10.5, .3, 0, 0x98432a).kutu(0, 6.1, -3.1, 40, .3, .5, 0, 0x482e23);
  for (const x of [-2, 0, 2]) {
    s.kutu(x, 7.9, -3.22, 1.52, 1.25, .12, 0, 0x472816).kutu(x, 7.9, -3.14, 1.36, 1.09, .06, 0, 0xf8dcac)
      .kutu(x, 7.9, -3.09, 1.2, .92, .05, 0, x ? 0x245366 : 0x95463a).kure(x + .2, 8, -3.04, .24, .24, .03, 0xffab46, 5, 9)
      .kutu(x, 7.68, -3, 1.2, .42, .03, 0, 0x236263);
  }
  s.kutu(0, 2.93, -3.06, 2.72, 1.58, .16, .04, 0x17161c).kutu(0, 2.93, -2.96, 2.54, 1.4, .04, 0, 0x278956)
    .kutu(0, 2.93, -2.92, .018, 1.4, .02, 0, 0xffffff).simit(0, 2.93, -2.91, .27, .014, 0xffffff);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) s.kutu(a * 1.08, 2.93 + b * .4, -2.92, .37, .02, .02, 0, 0xffffff);
    s.kutu(a * .9, 2.93, -2.92, .02, .82, .02, 0, 0xffffff);
    for (let j = 0; j < 6; j++) s.kure(a * (.19 + j * .17), 2.93 + .49 * Math.sin(j * 4 + a), -2.87, .048, .07, .04, a > 0 ? 0xffcb47 : 0x941d22, 4, 6);
  }
  s.torna([[.24, 0], [.32, .54], [0, .54]], 0xcc5e41, 14, 1.98, 0, -1.85);
  for (let j = -3; j <= 3; j++) s.cubuk([1.98, .48, -1.85], [1.98 + .13 * j, 1.56 - .07 * j * j, -1.82], .08, j % 2 ? 0x469453 : 0x287647);
  for (let j = 0; j < 7; j++) s.kutu(-1.35 + j * .09, .43, -2.04, .092, .59, .07, 0, j % 2 ? 0xe47d54 : 0xffcc89);
  let once;
  for (let j = 0; j <= 36; j++) {
    const p = [(j / 36 - .5) * 11, 4.49 - .45 * Math.sin(j % 12 / 12 * Math.PI), -2.8];
    if (once) s.cubuk(once, p, .015, 0x352117, 5);
    once = p;
  }
  return s.bitir();
}

export function tasOdasi(K, l, yazi, tepki, ms) {
  const isik = mekan(K, l, 'garaj', 1, false, 1.4);
  const kepenk = K.ag('kapi');
  for (const x of l) {
    if (x.a === kepenk) x.r = 0xb19988;
    if (x.g === false && x.m[13] > 3) {
      const a = .26 * Math.sin(K.t * 1.8 + x.m[12]);
      x.a = K.ag('lamba', () => sekil().kure(0, 0, 0, 1, 1.15, 1, [1, .91, .64, .98], 7, 9)
        .silindir(0, .95, 0, .49, .56, 0x7c4a1c, 8).silindir(0, 1.51, 0, .12, .66, 0x382018, 6).bitir());
      x.m = yerlestir(x.m[12] + .19 * Math.sin(a), x.m[13] + .19 * (1 - Math.cos(a)), -2.8, 0, 0, a, .09);
    }
  }
  l.push({ a: K.ag('dekor', dekor), m: yerlestir(0, 0, 0) }, { a: K.ag('sehpa', sehpa), m: yerlestir(0, 0, -1.05) });
  l.push({ a: K.ag('levha', levhaModeli), m: yerlestir(0, 6.86, -2.9, 0, 0, 0, [1.02, .33, 1]), d: yazi('GARAJ', '#ea8536').d, dm: 2, i: .46 + .24 * Math.sin(K.t * 2), g: false });
  l.push({ a: K.ag('top', () => sekil().kure(0, 0, 0, .05, .05, .05, 0xffffff, 5, 8).bitir()), m: yerlestir(.78 * Math.sin(K.t), 2.92 + .28 * Math.sin(2 * K.t), -2.8), i: .6 });
  const t = Math.min(1, Math.max(0, ms / 950)); const dalga = Math.sin(t * Math.PI) ** 2;
  const sevinc = tepki === 'dogru' ? dalga : 0; const kalk = tepki === 'sure' ? Math.min(1, t * t * 5) : 0;
  const eg = tepki === 'yanlis' ? dalga : 0; const y = .58 + .25 * kalk + .11 * sevinc; const z = -2.35 + .5 * kalk;
  K.fig ??= figurParcalari();
  l.push({ a: K.ag('arkadas', () => sekil().ekle(K.fig.govde, yerlestir(0, 0, 0), 0xcf4435).ekle(K.fig.dugme, yerlestir(0, 0, 0)).bitir()), m: yerlestir(0, y, z, .16 * eg) });
  l.push({ a: K.ag('bas', () => sekil().ekle(K.fig.kafa, yerlestir(0, 0, 0), tenRengi(1)).ekle(K.fig.kisa, yerlestir(0, 0, 0), sacRengi(1)).ekle(K.fig.goz, yerlestir(0, 0, 0)).ekle(K.fig.gulus, yerlestir(0, 0, 0)).bitir()), m: yerlestir(0, y + 1 - .11 * eg, z + .16 * eg, .65 * eg - .23 * sevinc, .14 * Math.sin(K.t)) });
  for (const a of [-1, 1]) {
    l.push({ a: K.ag('kol', () => sekil().cubuk([0, 0, 0], [0, -.48, .18], .087, 0xce4131).kure(0, -.5, .18, .11, .11, .11, tenRengi(1), 6, 8).bitir()), m: yerlestir(a * .31, y + .5, z, -.46, 0, a * (.28 + 2.18 * sevinc)) });
    l.push({ a: K.ag('bacak', () => sekil().cubuk([0, 0, 0], [0, -.4, 0], .115, 0x25385a).bitir()), m: yerlestir(a * .2, y, z, -1.46 * (1 - kalk)) });
    l.push({ a: K.ag('ayak', () => sekil().cubuk([0, 0, 0], [0, -.34, 0], .1, 0x25385a).kure(0, -.36, .05, .12, .08, .18, 0xefdfbc, 5, 8).bitir()), m: yerlestir(a * .2, y - .4 * Math.cos(1.46 * (1 - kalk)), z + .4 * Math.sin(1.46 * (1 - kalk))) });
  }
  return isik;
}
