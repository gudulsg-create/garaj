# Menajerin öteki yüzleri: aynı setin erkek başları, doku yerleri ortak olduğu için menajerin baş ağına taşınır. Her yüz bir şekil dosyası (köşe başına yer i16×3, 0,1 mm; normal i8×3) ile renk, ayrıntı ve maske dokusudur.
# python -X utf8 -I yuzler.py <araclar/dovus-model> <menajer.bin> <çıktı klasörü> <sıra>=<model.fbx>+<doku öneki, ör. klasör/m001_head> ...
import sys, json, struct, subprocess; sys.path.insert(0, sys.argv[1]); from fbx import *; import oku as O
BIN, C = sys.argv[2:4]; d = open(BIN,'rb').read(); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4+n]); v = np.frombuffer(d, np.dtype([('p','<i2',4),('n','i1',4),('u','<u2',2),('k','u1',4),('w','u1',4)]), h['kose'], 4+n); sira = np.frombuffer(d, '<u2', h['sira'], 4+n+h['boy'][0]); ilk = int(sira[h['parca'][1][0]:].min())
P0 = v['p'][ilk:,:3]/1e4; N0 = v['n'][ilk:,:3]/127; U0 = np.c_[v['u'][ilk:,0]/65535, 1-v['u'][ilk:,1]/65535]
def tga(f):
    d = open(f,'rb').read(); w, h, b = d[12]|d[13]<<8, d[14]|d[15]<<8, d[16]//8; a = np.frombuffer(d, 'u1', w*h*b, 18+d[0]).reshape(h,w,b); a = a if d[17]&32 else a[::-1]; return a[...,2::-1].astype(np.float32)
def yaz(a, ad, en, ek): a = np.clip(np.round(a),0,255).astype('u1'); subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{a.shape[1]}x{a.shape[0]}','-i','-','-vf',f'scale={en}:{en}:flags=area',*ek,f'{C}/{ad}'], input=a.tobytes(), check=True)
def yumusat(m, k):
    for _ in range(k): m = (m+np.roll(m,1,0)+np.roll(m,-1,0)+np.roll(m,1,1)+np.roll(m,-1,1))/5
    return m
def tasi(f, ad):  # menajerin her baş köşesi, öteki yüzde aynı doku noktasının yerini alır
    m = O.model(f); s = m['M'] == m['mat'].index(ad); I = m['I'].reshape(-1,3)[s]; U = m['U'].reshape(-1,3,2)[s]; N = m['N'].reshape(-1,3,3)[s]; X = m['P'][I]; yon = np.sign(np.where(np.abs(X[...,0]) > .002, X[...,0], 0).sum(1)); A = U[:,0]; e1 = U[:,1]-A; e2 = U[:,2]-A; D = e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]; D = np.where(np.abs(D) < 1e-12, 1e-12, D); P = P0.copy(); R = N0.copy(); uzak = 0
    for i, u in enumerate(U0):
        q = u-A; b = (q[:,0]*e2[:,1]-q[:,1]*e2[:,0])/D; c = (e1[:,0]*q[:,1]-e1[:,1]*q[:,0])/D; b = np.clip(b, 0, 1); c = np.clip(c, 0, 1); t = b+c; b = np.where(t > 1, b/np.maximum(t,1), b); c = np.where(t > 1, c/np.maximum(t,1), c); w = np.c_[1-b-c, b, c]; k = np.hypot(*((w[...,None]*U).sum(1)-u).T)
        x = P0[i,0]; k = k+(.5 if abs(x) > .004 else 0)*(yon*np.sign(x) < 0)+.15*np.linalg.norm((w[...,None]*X).sum(1)-P0[i], axis=1); j = int(np.argmin(k)); P[i] = w[j]@X[j]; r = w[j]@N[j]; R[i] = r/max(np.linalg.norm(r), 1e-6); uzak = max(uzak, np.linalg.norm(P[i]-P0[i]))
    g = np.clip((P0[:,1]-1.495)/.035, 0, 1); g = (g*g*(3-2*g))[:,None]; P = P0*(1-g)+P*g; R = N0*(1-g)+R*g; return P, R/np.linalg.norm(R, axis=1, keepdims=True), uzak  # boynun altı yakaya oturan hâliyle kalır
for a in sys.argv[4:]:
    no, y = a.split('=',1); f, t = y.rsplit('+',1); ad = t.replace('\\','/').split('/')[-1]; f = f if f.endswith('.fbx') else f+'.fbx'; P, R, uzak = tasi(f, ad); open(f'{C}/y{no}.bin','wb').write(np.round(P*1e4).astype('<i2').tobytes()+np.round(R*127).astype('i1').tobytes())
    r = tga(t+'_color.tga'); H, W, _ = r.shape; yy, xx = np.mgrid[0:H,0:W]; xx = xx/W; yy = yy/H; l = r@np.array([.3,.59,.11],np.float32); goz = (xx < .36) & (yy > .58); tn = r[int(.36*H):int(.40*H), int(.34*W):int(.40*W)].reshape(-1,3).mean(0); lt = float(tn@np.array([.3,.59,.11])); bos = (l < 8) & (yy > .36) & (yy < .84) & ~goz; r = np.where(bos[...,None], tn*.9, r); l = np.where(bos, lt*.9, l); sari = (r[...,1]-r[...,2])-(r[...,0]-r[...,1])-((tn[1]-tn[2])-(tn[0]-tn[1]))
    sac = ((l < lt*.66) | (sari > 16)) & (yy < .46) & ((np.abs(xx-.5) > .135) | (yy < .17)) & ~goz & (l > 4); sac = np.clip(yumusat(sac.astype(np.float32), 4)*1.3, 0, 1); ten = yumusat(((l > lt*.6) & ~goz).astype(np.float32), 3)*(1-sac); n_ = tga(t+'_normal.tga'); s = np.where(goz, 200*(yy > .84)*(xx > .2)+40, 62*(1-.75*sac)+np.clip(l-lt, -30, 30)*.5)
    yaz(r, f'y{no}.webp', 1024, ['-c:v','libwebp','-quality','82']); yaz(np.stack([n_[...,0], n_[...,1], s], 2), f'y{no}-n.jpg', 768, ['-pix_fmt','yuvj444p','-q:v','4']); yaz(np.stack([0*l, sac*255, ten*255], 2), f'y{no}-m.jpg', 384, ['-pix_fmt','yuvj444p','-q:v','4']); print(no, ad, 'en çok kayma', round(float(uzak),3), 'saç', round(float(sac.mean()),3), flush=True)
