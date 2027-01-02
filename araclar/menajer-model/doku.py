# Menajerin dokuları: renk (webp), ayrıntı (normal xy + parlaklık) ve maske (R kulübün rengine boyanan eşofman, G saç, B ten).
# python -X utf8 -I doku.py <ham klasörü> <çıktı klasörü>
import sys, subprocess, numpy as np
K, C = sys.argv[1:3]
def tga(ad):
    d = open(f'{K}/{ad}.tga','rb').read(); w, h, b = d[12]|d[13]<<8, d[14]|d[15]<<8, d[16]//8; a = np.frombuffer(d, 'u1', w*h*b, 18+d[0]).reshape(h,w,b); a = a if d[17]&32 else a[::-1]
    return a[...,2::-1].astype(np.float32)
def yaz(a, ad, en, ek):
    a = np.clip(np.round(a),0,255).astype('u1'); h, w, _ = a.shape
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-i','-','-vf',f'scale={en}:{en}:flags=area',*ek,f'{C}/{ad}'], input=a.tobytes(), check=True)
WEBP = lambda q: ['-c:v','libwebp','-quality',str(q)]; JPG = lambda q: ['-pix_fmt','yuvj444p','-q:v',str(q)]
def yumusat(m, n=2):
    for _ in range(n): m = (m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
P = lambda a: a@np.array([.3,.59,.11],np.float32)
g = tga('m024_body_color'); l = P(g); H, W = l.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H
kirmizi = yumusat(((g[...,0] > g[...,1]*1.9) & (g[...,0] > g[...,2]*1.9)).astype(np.float32), 2); el = yumusat(((y > .83) & ((x < .25) | (x > .75)) & (g[...,0] > 90)).astype(np.float32), 2)*(1-kirmizi)
k = g[...,0]; o = np.median(k[(kirmizi > .9) & (y > .12) & (y < .8)]); gri = np.clip(k/o, .25, 1.5)**.9*150; r = g*(1-kirmizi[...,None])+gri[...,None]*kirmizi[...,None]; r = r*(1-el[...,None])+g*np.array([.97,.93,.9],np.float32)*el[...,None]
n = tga('m024_body_normal'); s = tga('m024_body_specular')[...,0]; yaz(r, 'g.webp', 1024, WEBP(86)); yaz(np.stack([n[...,0], n[...,1], np.minimum(255, s*1.4+10)], 2), 'g-n.jpg', 1024, JPG(3)); yaz(np.stack([kirmizi*255, 0*l, el*255], 2), 'g-m.jpg', 512, JPG(4)); print('kırmızı orta', o)
h = tga('m010_head_color'); H, W, _ = h.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H; r = np.random.default_rng(3)
# tepedeki seyrek saç kısa kesilmiş saçla kapanır, kaşlar belirginleşir: renk şakaklardaki saçtan gelir
yama = np.roll(h[int(.09*H):int(.27*H), int(.13*W):int(.31*W)], 0, 0); yama = np.concatenate([yama, yama[::-1]]); yama = np.concatenate([yama, yama[:,::-1]], 1); yama = np.tile(yama, (4,4,1))[:H,:W]; yama = yama*.55+yama.mean((0,1))*.45
def tel(n, en, boy):  # dikey saç telleri gibi uzayan gürültü
    g = r.normal(size=(H, W)).astype(np.float32); g = sum(np.roll(g, i, 0) for i in range(boy))/boy**.5; return sum(np.roll(g, i, 1) for i in range(en))/en**.5*n
u = np.abs(x-.5); cizgi = .128-.03*np.exp(-((u-.095)/.03)**2)+.05*np.clip((u-.125)/.03, 0, 1); k = np.clip((cizgi+tel(.0035, 2, 22)-y)/.014, 0, 1)*np.clip((.185-u)/.04, 0, 1)*.96; kas = np.zeros_like(x)
for s in (-1, 1): v = (x-.5)*s; kas = np.maximum(kas, np.exp(-((y-(.262-.02*np.exp(-((v-.085)/.045)**2)))/.0075)**2)*np.clip((v-.03)/.014, 0, 1)*np.clip((.128-v)/.03, 0, 1))
kas = np.clip(kas*(.62+tel(.12, 2, 5)), 0, .8); k = np.maximum(k, 0)[...,None]; h = h*(1-k)+yama*k; h = h*(1-kas[...,None])+h*np.array([.36,.33,.32],np.float32)*kas[...,None]; l = P(h); goz = (x < .36) & (y > .58); sac = np.maximum(yumusat(((l < 98) & (y < .46) & ((x < .37) | (x > .63)) & ~goz).astype(np.float32), 3), np.maximum(k[...,0], kas)); ten = yumusat(((l > 90) & ~goz).astype(np.float32), 3)*(1-sac)
n = tga('m010_head_normal'); s = tga('m010_head_specular')[...,0]; s = np.where(goz, np.maximum(s, 200*(y > .84)*(x > .2)), s*1.15*(1-.8*k[...,0])); n = n*(1-.7*k)+np.array([128,128,255],np.float32)*.7*k; yaz(h, 'b.webp', 1536, WEBP(84)); yaz(np.stack([n[...,0], n[...,1], np.minimum(255, s)], 2), 'b-n.jpg', 1024, JPG(3)); yaz(np.stack([0*l, sac*255, ten*255], 2), 'b-m.jpg', 512, JPG(4))
