// Süreler milisaniye. Mutlak yaştan örneklemek, atlanan karelerde de aynı pozu verir.
const bir = (t) => Math.min(1, Math.max(0, t));
const yumusak = (t) => bir(t) ** 2 * (3 - 2 * bir(t));
const nabiz = (t) => t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t);
export const tasOlayi = (eski, yeni, ilk, az) => !az && !ilk && !!yeni && eski !== yeni;

export function tasYolu(ms, dx, dy, az = false) {
  const d = Math.hypot(dx, dy); const t = az ? 1 : bir(ms / (260 + Math.min(190, d * .65)));
  const u = bir(t / .68); const v = t === 1 ? 1 : bir((t - .68) / .32);
  const yay = nabiz(v * 2) * .035 - nabiz(v * 2 - 1) * .009;
  const kalan = 1 - yumusak(u) - yay; const kemer = 4 * u * (1 - u) * Math.min(1, d / 70);
  return { x: dx * kalan, y: dy * kalan + Math.min(56, d * .27) * kemer, z: 64 * kemer,
    rx: .26 * dy / (d || 1) * kemer, ry: -.32 * dx / (d || 1) * kemer,
    ez: Math.min(1, d / 80) * (.14 * nabiz(v * 2) - .045 * nabiz(v * 2 - 1) - .06 * kemer) };
}

export function tasPozu(ad, ms, az = false, dalga = 0) {
  const p = { x: 0, y: 0, z: 0, rx: 0, rz: 0, boy: 1, ez: 0, isik: 0, eski: false, kivilcim: 0 };
  if (az) return p;
  if (['ac', 'bildi', 'domino', 'makara'].includes(ad)) {
    const t = bir(ms / (ad === 'makara' ? 820 : 440));
    const a = ad === 'makara' ? 4 * (1 - (1 - t) ** 2) : yumusak((t - .12) / .76);
    p.eski = a < .5; p.rx = (a - Math.floor(a + .5)) * Math.PI - .13 * nabiz(t * 6) + .09 * nabiz((t - .88) / .12);
    p.z = 22 * nabiz(t); p.y = 10 * nabiz(t) - 3 * nabiz(t * 6);
    if (ad === 'bildi' && ms >= 440 + dalga) return tasPozu('dalga', ms - 440 - dalga);
  } else if (ad === 'dus') {
    const t = bir(ms / 520); const h = (1 - bir(t / .55) ** 2) + .18 * nabiz((t - .55) / .29) + .04 * nabiz((t - .84) / .16);
    p.z = 48 * h; p.y = 52 * h; p.rx = -.45 * h; p.ez = .16 * nabiz((t - .5) / .14) + .06 * nabiz((t - .81) / .09);
  } else if (ad === 'dalga' || ad === 'patla') {
    const t = bir(ms / 520); const h = nabiz((t - .14) / .58);
    p.y = ad === 'dalga' ? h * 19 - nabiz(t * 6) * 3 : 0; p.z = h * 32; p.boy += .12 * h;
    p.ez = .13 * nabiz(t * 5) - .08 * h + .12 * nabiz((t - .68) * 6);
    p.isik = .62 * h; p.kivilcim = bir((t - .24) / .76);
  } else if (ad === 'ret' || ad === 'pas') {
    const t = bir(ms / 430); const s = Math.sin(6 * Math.PI * t) * nabiz(t) * (1 - t);
    if (ad === 'ret') { p.x = 12 * s; p.rz = .14 * s; } else { p.rx = -.54 * nabiz(t); p.z = -6 * nabiz(t); }
  } else if (ad === 'dagil' || ad === 'uc') {
    const t = bir(ms / 220); if (t === 1) return { ...p, boy: 0 }; p.boy = 1 - yumusak(t); p.z = 36 * t; p.y = (ad === 'uc' ? 54 : -36) * t * t; p.rz = .58 * t;
  } else if (ad === 'dagit') {
    const t = bir(ms / 410); p.rz = (1 - t) * Math.sin(t * 10 + .6); p.boy = .62 + .38 * yumusak(t);
  } else if (ad === 'dog') {
    const t = bir(ms / 300); p.boy = yumusak(t * 1.6) + .12 * nabiz((t - .45) / .55);
  }
  return p;
}
export const tusCokmesi = (ms, basili, az) => az ? 0 : basili ? 1 : ms >= 250 ? 0 : (1 - bir(ms / 250)) ** 2 * Math.cos(9 * bir(ms / 250));

export function carkPozu(eski, yeni, ms, az) {
  const t = az ? 1 : bir(ms / 620);
  const fark = Math.atan2(Math.sin(yeni - eski), Math.cos(yeni - eski));
  const a = eski + fark * (yumusak(t / .8) + .04 * nabiz((t - .7) / .3));
  const b = .043 + .028 * nabiz(t);
  return { a, rx: b * Math.cos(a), ry: -b * Math.sin(a) };
}
