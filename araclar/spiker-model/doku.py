# Spiker dokuları: renk (webp), ayrıntı (normal xy + parlaklık) ve maske (G saç, B ten). Ceketin ince çizgileri silinir, kumaş gece siyahına çekilir.
# python -X utf8 -I doku.py <ham klasörü> <çıktı klasörü>
import sys, subprocess, numpy as np
K, C = sys.argv[1:3]
def tga(ad):
    d = open(f'{K}/{ad}.tga','rb').read(); w, h, b = d[12]|d[13]<<8, d[14]|d[15]<<8, d[16]//8; a = np.frombuffer(d, 'u1', w*h*b, 18+d[0]).reshape(h,w,b); a = a if d[17]&32 else a[::-1]
    return np.concatenate([a[...,2::-1], a[...,3:]], 2).astype(np.float32)
def yaz(a, ad, en, ek):
    a = np.clip(np.round(a),0,255).astype('u1'); h, w, c = a.shape
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba' if c==4 else 'rgb24','-s',f'{w}x{h}','-i','-','-vf',f'scale={en}:{en}:flags=area',*ek,f'{C}/{ad}'], input=a.tobytes(), check=True)
WEBP = lambda q: ['-c:v','libwebp','-quality',str(q)]; JPG = lambda q: ['-pix_fmt','yuvj444p','-q:v',str(q)]
def kay(a, n, f, e):
    r = a
    for i in range(1, n+1): r = f(r, np.roll(a, i, e)); r = f(r, np.roll(a, -i, e))
    return r
def yumusat(m, n=2):
    for _ in range(n): m = (m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
P = lambda a: a@np.array([.3,.59,.11],np.float32)
def govde():
    b = tga('f020_body_color')[...,:3]; l = P(b); H, W = l.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H
    ten = (b[...,0] > b[...,1]*1.1) & (b[...,1] > b[...,2]*1.02) & (l > 95); ten = yumusat(ten.astype(np.float32)); ic = yumusat(((l > 105) & (ten < .3) & (y > .44) & (y < .66) & ((x < .3) | (x > .7) | ((x > .46) & (x < .54)))).astype(np.float32), 3)
    # çizgi silme: iki yönde açma (önce en koyu, sonra en açık komşu), ikisinin küçüğü
    ac = np.minimum(kay(kay(l, 6, np.minimum, 1), 6, np.maximum, 1), kay(kay(l, 6, np.minimum, 0), 6, np.maximum, 0)); ac = yumusat(ac, 2); g = 1-np.maximum(ten, ic); k = 6+ac*.46+np.minimum(l-ac, 4)*.4; kumas = np.stack([k*.98, k*1.0, k*1.09], 2)
    el = b*np.array([.96,.9,.84],np.float32); ince = np.stack([np.minimum(255, 70+l*.95)]*3, 2)*np.array([.99,1,1.02],np.float32); r = kumas*g[...,None]+el*ten[...,None]+ince*(ic*(1-ten))[...,None]
    # kapalı yaka: göğüs açıklığı ve altındaki beyaz üst tek parça bluz kumaşı olur; üstte yuvarlak yaka çizgisi kalır
    yaka = .468+.5*(x-.5)**2; bolge = ((x > .43) & (x < .57) & (y > .44) & (y < .66)) & ((ten > .02) | (ic > .02)); bolge = (bolge & (y < .64)).astype(np.float32); acik = lambda m, f, n: kay(kay(m, n, f, 1), n, f, 0); bolge = acik(acik(bolge, np.minimum, 9), np.maximum, 10); bluz = yumusat(bolge*(y > yaka), 2); biye = np.exp(-((y-yaka-.006)/.0022)**2)
    kumas2 = (212-90*(x-.5)**2/.0049*.35-14*biye)[...,None]*np.array([.97,.985,1.02],np.float32); r = r*(1-bluz[...,None])+kumas2*bluz[...,None]; ten = ten*(1-bluz)
    n = tga('f020_body_normal'); s = tga('f020_body_specular')[...,0]; n = n*(1-bluz[...,None])+np.array([128,128,255]+[255]*(n.shape[2]-3),np.float32)*bluz[...,None]; s = s*(1-bluz)+18*bluz; yaz(r, 'g.webp', 1024, WEBP(86)); yaz(np.stack([n[...,0], n[...,1], np.minimum(255, s*1.6)], 2), 'g-n.jpg', 1024, JPG(3)); yaz(np.stack([0*l, 0*l, ten*255], 2), 'g-m.jpg', 512, JPG(4))
def bas():
    h = tga('f008_head_color')[...,:3]; l = P(h); H, W = l.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H; goz = (x < .15) & (y > .6) | (x < .34) & (y > .86); sac = yumusat(((l < 84) & ~goz & ~(((x-.5)/.2)**2+((y-.33)/.13)**2 < 1)).astype(np.float32), 3); ten = yumusat(((l > 96) & ~goz).astype(np.float32), 3)*(1-sac)
    n = tga('f008_head_normal'); s = tga('f008_head_specular')[...,0]; s = np.where(goz, 255, s*1.5); yaz(h, 'b.webp', 2048, WEBP(84)); yaz(np.stack([n[...,0], n[...,1], np.minimum(255, s)], 2), 'b-n.jpg', 1024, JPG(3)); yaz(np.stack([0*l, sac*255, ten*255], 2), 'b-m.jpg', 512, JPG(4)); yaz(tga('f008_opacity_color'), 's.webp', 1024, WEBP(86)); print('ten', h[(l>140)&(((x-.5)/.2)**2+((y-.33)/.13)**2<1)].mean(0))
govde() if sys.argv[3]=='g' else bas()
