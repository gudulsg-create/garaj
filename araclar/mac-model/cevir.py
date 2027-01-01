# Maçtaki futbolcular: Rocketbox (MIT) formalı gövde ve dört baş, üç ayrıntı düzeyiyle; koşu, sevinç ve bekleme kayıtları (Rocketbox), vuruşlar (CMU hareket arşivi) tek dosyada.
# python -X utf8 -I cevir.py <araclar/dovus-model> <araclar/kosu> <araclar/mac-model> <ham klasörü> <bvh klasörü> <çıktı.bin>
# Dosya: [başlık boyu u32][JSON][köşe 24 bayt: yer i16×4 (0,1 mm), normal i8×4, doku u16×2, kemik u8×4, ağırlık u8×4][sıra u16][hareket: kalça i16×3 (0,1 mm) + 20 kemiğe dördey i16×4]
import sys, json; sys.path[:0] = sys.argv[1:4]; from fbx import *; import oku as O; import hareket as H; import bvh as V; from sade import sade
HAM, BVH = sys.argv[4:6]; AD = H.AD; UST = H.UST
def hedef(b, par):
    while b not in AD:
        if b not in par: return 0
        b = par[b]
    return AD.index(b)
def parca(n, sec, kes=None):
    m = O.model(f'{HAM}/Sports_Male_{n}.fbx'); nv = len(m['P']); W = np.zeros((nv, len(AD)))
    for b, (i, w) in m['W'].items(): np.add.at(W[:, hedef(b, m['par'])], i, w)
    I = m['I'].reshape(-1,3); N = m['N'].reshape(-1,3,3); U = m['U'].reshape(-1,3,2); s = m['M'] == m['mat'].index(sec)
    if kes is not None: s &= (m['P'][I][:,:,1].max(1) > kes)
    i = I[s].ravel(); n_ = N[s].reshape(-1,3); u = U[s].reshape(-1,2); q = np.c_[i, np.round(n_*40).astype(int), np.round(u*8192).astype(int)]; _, ilk, ters = np.unique(q, axis=0, return_index=True, return_inverse=True); vi = i[ilk]
    return m, dict(P=m['P'][vi], N=n_[ilk], U=u[ilk], W=W[vi], T=ters.reshape(-1,3))
if __name__ == '__main__':
    M, govde = parca('02', 'm301_body'); baslar = [('kisa', parca('02','m301_head')[1]), ('rasta', parca('03','m300_head')[1]), ('sakal', parca('01','m021_head', 1.478)[1]), ('dalga', parca('04','m026_head')[1])]; tel = parca('03','m300_opacity')[1]
    L = [('govde', govde, (None, 1500, 460))]+[(a, p, (None, 620, 150)) for a, p in baslar]+[('tel', tel, (None, 420, 160))]
    K = []; S = []; par = {}; kb = 0; sb = 0
    for ad, p, duz in L:
        dz = []
        for h in duz:
            T = p['T'] if h is None else sade(p['P'], p['N'], p['T'], h); S.append(T.ravel()+kb); dz.append([sb, T.size]); sb += T.size
        par[ad] = dz; K.append(p); kb += len(p['P']); print(ad, len(p['P']), [x[1]//3 for x in dz])
    P = np.concatenate([p['P'] for p in K]); N = np.concatenate([p['N'] for p in K]); U = np.concatenate([p['U'] for p in K]); W = np.concatenate([p['W'] for p in K]); nv = len(P)
    k4 = np.argsort(-W, axis=1)[:,:4]; w4 = np.take_along_axis(W, k4, 1); w4 /= w4.sum(1, keepdims=True); b4 = np.floor(w4*255).astype(int); b4[:,0] += 255-b4.sum(1)
    v = np.zeros(nv, dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('k','u1',4),('w','u1',4)]); v['p'][:,:3] = np.round(P*10000); v['n'][:,:3] = np.round(N*127); v['u'] = np.clip(np.round(np.c_[U[:,0], 1-U[:,1]]*65535), 0, 65535); v['k'] = k4; v['w'] = b4
    B = H.bag(f'{HAM}/Sports_Male_02.fbx'); J = {a: B[a][:3,3]/100 for a in AD}; har = {}; hb = b''
    def yaz(ad, kalca, D, fps, hiz=0, **ek):
        """kalca: kare×3 metre; D: kare × kemik × 3×3 (bağ duruşundan genel dönüş)"""
        global hb; q = np.zeros((len(D), 3+4*len(AD)), '<i2'); son = None
        for n, d in enumerate(D):
            r = np.array([H.dort(d[i] if u < 0 else d[u].T@d[i]) for i, u in enumerate(UST)])
            if son is not None: r[(r*son).sum(1) < 0] *= -1
            son = r; q[n,:3] = np.round(kalca[n]*1e4); q[n,3:] = np.round(r*32767).ravel()
        har[ad] = dict(b=len(hb), n=len(D), fps=fps, hiz=round(hiz,3), **ek); hb += q.tobytes(); print(ad, len(D), 'kare', fps, 'fps', round(hiz,2), 'm/s', ek)
    def rb(f): G = H.kayit(f'{HAM}/m_{f}.max.fbx'); return np.array([g['Pelvis'][:3,3]/100 for g in G]), np.array([[g[a][:3,:3]@np.linalg.inv(B[a][:3,:3]) for a in AD] for g in G])
    def dongu(ad, f):  # yerinde döngü: ilerleme düz çizgi olarak çıkarılır, baş ile son birleşir
        k, D = rb(f); n = len(k); t = np.arange(n)/(n-1); il = k[-1]-k[0]; y = np.arctan2(il[0], il[2]); R = np.array([[np.cos(y),0,-np.sin(y)],[0,1,0],[np.sin(y),0,np.cos(y)]]); k = k-k[0]*[1,0,1]-np.outer(t, il*[1,0,1]); k -= k.mean(0)*[1,0,1]; yaz(ad, (k@R.T)[:-1], np.einsum('ij,nbjk->nbik', R, D)[:-1], 30, np.hypot(il[0], il[2])/((n-1)/30), dongu=1)
    for ad, f in [('sprint','run_fast_01'),('kos','run_neutral_01'),('hafif','run_slow_01'),('hizliyuru','walk_fast_01'),('yuru','walk_neutral_01')]: dongu(ad, f)
    def duz(ad, f, a=0, b=None, adim=1): k, D = rb(f); k = k[a:b:adim]; D = D[a:b:adim]; yaz(ad, k-k[0]*[1,0,1], D, 30//adim)
    for ad, f, *ar in [('bekle','idle_neutral_01',0,240,2),('solu','idle_breathe_01',0,None,2),('comel','crouch_idle',0,90,2),('sevinc1','cheer_01',0,None,2),('sevinc2','cheer_02',0,None,2),('sevinc3','cheer_03',0,None,2),('sevinc4','cheer_04',0,None,2),('sevinc5','cheer_05',0,None,2),('alkis','claphands_01',0,None,2),('dur','run_stop',0,None,1)]: duz(ad, f, *ar)
    for ad, f, a, b in V.VURUS: k, D = V.cevir(f'{BVH}/{f}.bvh', J, AD); yaz(ad, *V.kirp(k, D, a, b), 60, temas=V.ONCE)
    hb += b'\0'*(-len(hb)%4); kose = v.tobytes(); sira = np.concatenate(S).astype('<u2').tobytes(); sira += b'\0'*(-len(sira)%4); h = json.dumps(dict(kose=nv, sira=sb, parca=par, kemik=AD, ust=UST, eklem=[[round(float(x),5) for x in J[a]] for a in AD], hareket=har, boy=[len(kose), len(sira), len(hb)]), separators=(',',':')).encode(); h += b' '*(-(len(h)+4)%4)
    open(sys.argv[6],'wb').write(struct.pack('<I', len(h))+h+kose+sira+hb); print(nv, sb//3, [len(kose), len(sira), len(hb)])
