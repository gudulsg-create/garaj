# Dokular: renk (giysi bölgesi nötr parlaklığa çevrilir), ayrıntı (normal xy + parlaklık), maske (R giysi, G saç, B ten)
import sys, subprocess, numpy as np
K = sys.argv[1]
def tga(ad):
    d = open(f'{K}/ham/{ad}.tga','rb').read(); w, h, b = d[12]|d[13]<<8, d[14]|d[15]<<8, d[16]//8; a = np.frombuffer(d, 'u1', w*h*b, 18+d[0]).reshape(h,w,b); a = a if d[17]&32 else a[::-1]
    return np.concatenate([a[...,2::-1], a[...,3:]], 2).astype(np.float32)
def yaz(a, ad, en, ek):
    a = np.clip(np.round(a),0,255).astype('u1'); h, w, c = a.shape
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba' if c==4 else 'rgb24','-s',f'{w}x{h}','-i','-','-vf',f'scale={en}:{en}:flags=area',*ek,f'{K}/cikti/{ad}'], input=a.tobytes(), check=True)
def yumusat(m, n=2):
    for _ in range(n): m = (m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
def buyuk(l, m, r):  # maskeli geniş bulanıklık (kutu, iki geçiş)
    def kut(a):
        for e in (0,1):
            c = np.cumsum(np.concatenate([np.zeros_like(np.take(a,[0],e)), a],e),e); n = a.shape[e]; i = np.arange(n); u = np.minimum(i+r,n-1)+1; t = np.maximum(i-r,0); a = np.take(c,u,e)-np.take(c,t,e); 
        return a
    return kut(l*m)/np.maximum(kut(m.astype(np.float64)),1e-3)
def isle(t, en, dovuscu, ref):
    b = tga(f'{t}_body_color'); H, W, _ = b.shape; y, x = np.mgrid[0:H,0:W]; x = x/W; y = y/H; l = b@np.array([.3,.59,.11],np.float32); mx = b.max(2); mn = b.min(2); doy = (mx-mn)/np.maximum(mx,1)
    ten = (b[...,0] > b[...,1]*1.12) & (b[...,1] > b[...,2]*1.02) & (l > 105) & (doy < .62)
    if dovuscu:
        orta = (x>.315)&(x<.69)&(y<.965); kol = (y>.44)&(y<.74)&((x<.315)|(x>.69)); zeytin = (t!='m001')|((b[...,1]>b[...,0]*.87)&(b[...,2]<b[...,0]*1.05)); orta&=zeytin; kol&=zeytin; u = np.abs(b-np.array(ref)).sum(2); g = (orta|kol)&~ten&(l>6)&(l<105); g = yumusat(g.astype(np.float32)); ort = l[g>.9].mean(); print(t,'giysi',round(float((g>.5).mean()),3),'ort',ort)
        gen = buyuk(l, g>.5, 60); n = np.clip((l/np.maximum(gen,4)-1)*0.85+(gen/ort-1)*0.5+1, .25, 1.75)*150; b = b*(1-g[...,None])+n[...,None]*g[...,None]
        nr = tga(f'{t}_body_normal'); sp = tga(f'{t}_body_specular')[...,:1]; yaz(np.concatenate([nr[...,:2],np.minimum(255,sp*2.2)],2), f'{t}g-n.jpg', 1024, ['-pix_fmt','yuvj444p','-q:v','4'])
        yaz(np.stack([g*255, np.zeros_like(g), ten*255.],2), f'{t}g-m.jpg', 512, ['-pix_fmt','yuvj444p','-q:v','4'])
    yaz(b, f'{t}g.webp', en, ['-c:v','libwebp','-quality','84'])
    h = tga(f'{t}_head_color'); l = h@np.array([.3,.59,.11],np.float32)
    if dovuscu:
        yuz = ((x-.5)/.2)**2+((y-.30)/.2)**2 < 1; s = (l<118)&(y<.44)&~yuz&(l>3); s = yumusat(s.astype(np.float32),4); hn = tga(f'{t}_head_normal'); hs = tga(f'{t}_head_specular')[...,:1]
        yaz(np.concatenate([hn[...,:2],np.minimum(255,hs*2)],2), f'{t}k-n.jpg', 1024, ['-pix_fmt','yuvj444p','-q:v','4']); yaz(np.stack([0*s, s*255, ((l>90)&(y<.72))*255.*(1-s)],2), f'{t}k-m.jpg', 512, ['-pix_fmt','yuvj444p','-q:v','4']); print('saç ort', h[s>.9].mean(0), 'ten ort', h[(l>140)&yuz].mean(0))
    yaz(h, f'{t}k.webp', en, ['-c:v','libwebp','-quality','84'])
A = sys.argv[2]
is_ = [('m027',1024,True,(60,42,34)),('m001',1024,True,(45,45,32)),('m002',512,False,0),('m011',512,False,0),('m019',512,False,0)]
for a in is_:
    if a[0]==A: isle(*a)

