# Maç dokuları: gövdede forma bölgeleri markasız, nötr kumaşa çevrilir (renk, desen ve numara oyunda boyanır); baş, saç ve çim küçültülür.
# python -X utf8 -I doku.py <ham klasörü> <çıktı klasörü>
import sys, subprocess, zipfile, numpy as np
K, C = sys.argv[1:3]
def tga(ad):
    d = open(f'{K}/{ad}.tga','rb').read(); w, h, b = d[12]|d[13]<<8, d[14]|d[15]<<8, d[16]//8; a = np.frombuffer(d, 'u1', w*h*b, 18+d[0]).reshape(h,w,b); a = a if d[17]&32 else a[::-1]
    return np.concatenate([a[...,2::-1], a[...,3:]], 2).astype(np.float32)
def yaz(a, ad, en, ek):
    a = np.clip(np.round(a),0,255).astype('u1'); h, w, c = a.shape
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba' if c==4 else 'rgb24','-s',f'{w}x{h}','-i','-','-vf',f'scale={en}:{en}:flags=area',*ek,f'{C}/{ad}'], input=a.tobytes(), check=True)
WEBP = lambda q: ['-c:v','libwebp','-quality',str(q)]; JPG = lambda q: ['-pix_fmt','yuvj444p','-q:v',str(q)]; P = lambda a: a[...,:3]@np.array([.3,.59,.11],np.float32)
def yumusat(m, n=2):
    for _ in range(n): m = (m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
def govde():
    b = tga('m301_body_color')[...,:3]; n = tga('m301_body_normal'); H, W = b.shape[:2]; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H; yan = np.minimum(x, 1-x)
    sort = (yan < .345) & (y < .203) & ((yan < .29) | (y < .203)); corap = (yan < .265) & (y > .312) & (y < .575) ; ten = ((yan < .29) & (y >= .203) & (y <= .312)) | ((yan < .30) & (y > .575) & ((y < .84) | (yan < .225))); forma = (yan >= .235) & (y > .07) & (y < .85) & ~sort & ~corap & ~((yan < .30) & (y > .585)); taban = (yan > .235) & (yan < .31) & (y > .69) & (y < .865); ten &= ~taban; tur = (b[...,0] > 120) & (b[...,0] > b[...,1]*2.1) & (y > .25) & (y < .7); tur |= yumusat(tur.astype(np.float32),8) > .15; forma |= tur & ~corap; ten &= ~tur; kramp = ~(sort|corap|ten|forma)
    # çorap üst kenarı dalgalı: ten rengi neyse oradan ayrılır
    et = (b[...,0] > b[...,1]*1.14) & (b[...,1] > b[...,2]*1.02) & (P(b) > 90); corap &= ~(et & (y < .33)); ten |= et & (y < .33) & (yan < .29) & (y >= .203); sort &= ~(et & (y > .19))
    # kırışıkların gölgesi normal haritanın eğiminden çıkar
    nx = n[...,0]/127.5-1; ny = n[...,1]/127.5-1; eg = -(np.gradient(yumusat(nx,3), axis=1)-np.gradient(yumusat(ny,3), axis=0)); cu = np.clip(np.tanh(yumusat(eg,10)*5)*.1+np.tanh(yumusat(eg,40)*12)*.13, -.2, .12); kumas = 205*(1+cu)
    r = np.where((forma|sort|corap)[...,None], kumas[...,None], b); kr = P(b); r = np.where(kramp[...,None], (kr*.9+14)[...,None], r)
    yaz(r, 'g.webp', 1024, WEBP(84)); yaz(np.stack([n[...,0], n[...,1], np.where(ten, 70, np.where(kramp, 120, 26))], 2), 'g-n.jpg', 1024, JPG(4)); m = np.stack([forma|kramp, sort, corap|kramp], 2)*255.; yaz(m, 'g-m.jpg', 512, JPG(3))
def bas(t, ad, sakalli=0):
    h = tga(f'{t}_head_color')[...,:3]; l = P(h); H, W = l.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H; goz = (x < .2) & (y > .6) | (x < .36) & (y > .83); yuz = ((x-.5)/.17)**2+((y-.30)/.15)**2 < 1
    s = (l < (100 if t != 'm300' else 74)) & ~goz & (y < .42) & ~yuz & ~((np.abs(np.abs(x-.5)-.25) < .05) & (y > .29)); s = yumusat(s.astype(np.float32), 5); ten = yumusat((~goz).astype(np.float32), 2)*(1-s); n = tga(f'{t}_head_normal'); yaz(h, f'{ad}.webp', 1024, WEBP(84)); yaz(np.stack([n[...,0], n[...,1], np.where(goz, 200, 62-40*s)], 2), f'{ad}-n.jpg', 512, JPG(4)); yaz(np.stack([0*s, s*255, ten*255], 2), f'{ad}-m.jpg', 256, JPG(4)); print(ad, 'ten', h[yuz & (l>110)].mean(0).round())
govde(); bas('m301','kisa'); bas('m300','rasta'); bas('m021','sakal'); bas('m026','dalga'); yaz(tga('m300_opacity_color'), 'tel.webp', 512, WEBP(80))
b = tga('m301_body_color'); H = b.shape[0]; print('kol teni', b[int(.7*H), int(.15*H)][:3])
z = zipfile.ZipFile(f'{K}/Grass001.zip')
for a, c, en, q in [('Color','cim.webp',1024,WEBP(74)), ('NormalGL','cim-n.webp',512,WEBP(70))]:
    subprocess.run(['ffmpeg','-v','error','-y','-i','-','-vf',f'scale={en}:{en}:flags=area',*q,f'{C}/{c}'], input=z.read(f'Grass001_1K-JPG_{a}.jpg'), check=True)
