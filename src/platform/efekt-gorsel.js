const renkler = ['#ffd23f','#ff694e','#39dab9','#78baff','#fff1be'];
const parcalar = [];
let tuval, kalem, son, kare;
function temizle() {
  parcalar.length = 0;
  tuval?.remove();
  tuval = kalem = kare = null;
}
function ciz(t) {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return temizle();
    const dt = Math.max(0, Math.min(.05, (t - son) / 1000));
    son = t;
    const c = kalem;
    c.clearRect(0,0,tuval.width,tuval.height);
    for (let i = parcalar.length-1; i >= 0; i--) {
      const p = parcalar[i];
      p.yas += dt;
      if (p.yas >= p.sure) { parcalar.splice(i,1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.ivme * dt;
      c.save();
      c.globalAlpha = Math.min(1, 2 * (1-p.yas/p.sure));
      c.translate(p.x,p.y);
      c.rotate(p.ad === 'coin' ? 0 : p.aci + p.yas * p.spin);
      c.fillStyle = p.renk;
      c.beginPath();
      if (p.ad === 'yildiz') {
        for (let j=0; j<10; j++) {
          const r = j%2 ? 4 : 9;
          c.lineTo(r*Math.cos(j*Math.PI/5),r*Math.sin(j*Math.PI/5));
        }
      } else if (p.ad === 'coin') {
        c.arc(0,0,11,0,2*Math.PI);
        c.fillStyle = '#ffd23f';
        c.strokeStyle = '#ae6714';
        c.lineWidth = 2;
        c.stroke();
        c.fill();
        c.fillStyle = '#884513';
        c.fillRect(-1,-6,2,12);
        c.restore();
        continue;
      } else if (p.ad === 'toz') {
        c.globalAlpha *= .35;
        c.arc(0,0,3+p.yas*10,0,Math.PI*2);
      } else if (p.ad === 'kivilcim') c.rect(0,-1,14,2);
      else c.rect(-4,-3,8,6*Math.cos(p.yas*13));
      c.fill();
      c.restore();
    }
    if (parcalar.length) kare = requestAnimationFrame(ciz);
    else temizle();
  } catch { temizle(); }
}
export function gorsel(ad, x = .5, y = .43) {
  try {
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (ad === 'sars') {
      document.querySelector('main')?.animate({ translate: ['0','1.6px','-1px','0'] }, 135);
      return;
    }
    if (!tuval) {
      tuval = document.createElement('canvas');
      tuval.width = innerWidth;
      tuval.height = innerHeight;
      tuval.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
      tuval.setAttribute('aria-hidden','true');
      kalem = tuval.getContext('2d');
      document.body.append(tuval);
      son = performance.now();
    }
    const adet = { konfeti:84, coin:5, yildiz:14, kivilcim:12, toz:8 }[ad];
    for (let i=0; i<adet && parcalar.length<140; i++) {
      const aci = Math.random()*Math.PI*2;
      const hiz = (ad === 'konfeti' ? 420 : ad === 'toz' ? 68 : 220) * (.3+.7*Math.random());
      const coin = ad === 'coin';
      parcalar.push({ ad, aci, x:x*innerWidth, y:y*innerHeight, yas:0,
        renk:renkler[i%5], spin: ad === 'kivilcim' ? 0 : 12*Math.random()-6,
        vx:coin ? (i-2)*43 : hiz*Math.cos(aci), vy:coin ? -180-Math.random()*100 : hiz*Math.sin(aci)-75,
        ivme:coin ? 170 : 530, sure:ad === 'konfeti' ? 1.35 : coin ? .93 : .49 });
    }
    if (!kare) kare = requestAnimationFrame(ciz);
    return parcalar.length;
  } catch { temizle(); }
}

export function golKonfetiSil() {
  for (let i = parcalar.length - 1; i >= 0; i--) if (parcalar[i].ad === 'konfeti') parcalar.splice(i, 1);
  if (!parcalar.length && kare) { cancelAnimationFrame(kare); temizle(); }
}

export function yerinde(ad, alan, x, y) {
  try {
    const kutu = alan.getBoundingClientRect();
    gorsel(ad, (kutu.left + kutu.width*x)/innerWidth, (kutu.top + kutu.height*y)/innerHeight);
  } catch { /* Alan kapanmış olabilir. */ }
}
