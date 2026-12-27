# Haber spikeri: Rocketbox (MIT) kadın modellerinden baş ve ceketli gövdeyi birleştirir; yüz mimikleri ve el-kol kayıtlarıyla tek dosyaya yazar.
# python -X utf8 -I cevir.py <araclar/dovus-model> <araclar/kosu> <ham klasörü> <çıktı.bin>
# Dosya: [başlık boyu u32][JSON][köşe 24 bayt: yer i16×4 (0,1 mm), normal i8×4, doku u16×2, kemik u8×4, ağırlık u8×4][sıra u16][mimik: köşe u16, fark i16×3 (0,01 mm)][hareket: kalça i16×3 (0,1 mm) + kemik başına dördey i16×4]
import sys, json; sys.path[:0] = [sys.argv[1], sys.argv[2]]; from fbx import *; import oku as O; import hareket as H
HAM = sys.argv[3]
PAR = [f'{y} Finger{f}{k}' for y in 'LR' for f in '01234' for k in ('', '1', '2')]
AD = H.AD + PAR; UST = H.UST + [(9 if a[0]=='L' else 13) if len(a)==9 else AD.index(a[:9] if a[-1]=='1' and len(a)==10 else a[:9]+'1') for a in PAR]
MIMIK = {'PP':'AA_VI_01_PP','FF':'AA_VI_02_FF','TH':'AA_VI_03_TH','DD':'AA_VI_04_DD','KK':'AA_VI_05_KK','CH':'AA_VI_06_CH','SS':'AA_VI_07_SS','NN':'AA_VI_08_nn','RR':'AA_VI_09_RR','AA':'AA_VI_10_aa','EE':'AA_VI_11_E','II':'AA_VI_12_I','OO':'AA_VI_13_O','UU':'AA_VI_14_U','kirp':'AU_45_Blink','gul':'AU_12_LipCornerPuller','yanak':'AU_06_CheekRaiser','kasIc':'AU_01_InnerBrowRaiser','kasDis':'AU_02_OuterBrowRaiser','sol':'AU_61_EyesTurnLeft','sag':'AU_62_EyesTurnRight','yukari':'AU_63_EyesUp','asagi':'AU_64_EyesDown'}
def hedef(b, par):
    while b not in AD:
        if b not in par: return 0
        b = par[b]
    return AD.index(b)
def parca(dosya, sec):
    m = O.model(f'{HAM}/{dosya}'); nv = len(m['P']); W = np.zeros((nv, len(AD)))
    for b, (i, w) in m['W'].items(): np.add.at(W[:, hedef(b, m['par'])], i, w)
    _, l = oku(f'{HAM}/{dosya}'); ob = bul(l,'Objects')[2]; G = next(k for k in ob if k[0]=='Geometry' and k[1][2]=='Mesh'); V = bul(G,'Vertices')[1][0].reshape(-1,3)
    A = np.linalg.lstsq(np.c_[V,np.ones(nv)], m['P'], rcond=None)[0][:3]; mim = {}  # ağın yerel ekseninden metreye
    for ad, f in MIMIK.items():
        k = next(k for k in ob if k[0]=='Geometry' and k[1][2]=='Shape' and k[1][1].split('\0')[0]==f); d = np.zeros((nv,3)); d[bul(k,'Indexes')[1][0]] = bul(k,'Vertices')[1][0].reshape(-1,3)@A; mim[ad] = d
    I = m['I'].reshape(-1,3); N = m['N'].reshape(-1,3,3); U = m['U'].reshape(-1,3,2); cik = []
    for x in sec:
        s = m['M']==m['mat'].index(x); i = I[s].ravel(); n = N[s].reshape(-1,3); u = U[s].reshape(-1,2); q = np.c_[i, np.round(n*50).astype(int), np.round(u*8192).astype(int)]
        _, ilk, ters = np.unique(q, axis=0, return_index=True, return_inverse=True); vi = i[ilk]; cik.append(dict(P=m['P'][vi], N=n[ilk], U=u[ilk], W=W[vi], T=ters.ravel(), D={a: d[vi] for a, d in mim.items()}))
    return m, cik
if __name__=='__main__':
    m, [govde, gb] = parca('Business_Female_04_facial.fbx', ['f020_body','f020_head']); _, [bas, sac] = parca('Female_Adult_08_facial.fbx', ['f008_head','f008_opacity'])
    # ceketli gövdenin kendi boyun-göğüs parçası da başa eklenir: iki model arasındaki açıklık kapanır, rengi en yakın tenden gelir
    T = gb['T'].reshape(-1,3); T = T[(gb['P'][T][:,:,1] < 1.462).all(1)]; vi, t = np.unique(T, return_inverse=True); ten = np.flatnonzero((bas['P'][:,1] < 1.47)); yak = ten[np.argmin(((gb['P'][vi][:,None]-bas['P'][ten][None])**2).sum(2), 1)]; nb = len(bas['P'])
    bas = dict(P=np.r_[bas['P'], gb['P'][vi]-gb['N'][vi]*.0006], N=np.r_[bas['N'], gb['N'][vi]], U=np.r_[bas['U'], bas['U'][yak]], W=np.r_[bas['W'], gb['W'][vi]], T=np.r_[bas['T'], t.ravel()+nb], D={a: np.r_[x, np.zeros((len(vi),3))] for a, x in bas['D'].items()}); print('boyun', len(vi), len(T)); L = [govde, bas, sac]; bas_ = 0; T = []; parc = []
    for p in L: parc.append([sum(len(t) for t in T), len(p['T'])]); T.append(p['T']+bas_); bas_ += len(p['P'])
    P = np.concatenate([p['P'] for p in L]); W = np.concatenate([p['W'] for p in L]); U = np.concatenate([p['U'] for p in L]); N = np.concatenate([p['N'] for p in L]); nv = len(P); k4 = np.argsort(-W, axis=1)[:,:4]; w4 = np.take_along_axis(W, k4, 1); w4 /= w4.sum(1, keepdims=True); b4 = np.round(w4*255).astype(int); b4[:,0] += 255-b4.sum(1)
    v = np.zeros(nv, dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('k','u1',4),('w','u1',4)]); v['p'][:,:3] = np.round(P*10000); v['n'][:,:3] = np.round(N*127); v['u'] = np.clip(np.round(np.c_[U[:,0], 1-U[:,1]]*65535), 0, 65535); v['k'] = k4; v['w'] = b4
    veri = [v.tobytes(), np.concatenate(T).astype('<u2').tobytes()]; veri[1] += b'\0'*(-len(veri[1])%4); mim = {}; mb = b''
    for a in MIMIK:
        d = np.concatenate([p['D'][a] for p in L]); i = np.flatnonzero(np.abs(d).max(1) > 5e-5); mim[a] = [len(mb), len(i)]; q = np.zeros(len(i), dtype=[('i','<u2'),('d','<i2',3)]); q['i'] = i; q['d'] = np.clip(np.round(d[i]*1e5), -32767, 32767); mb += q.tobytes()
    B = H.bag(f'{HAM}/Business_Female_04_facial.fbx'); H.AD = AD; har = {}; hb = b''
    for ad, f in [('sakin','relaxed_01'),('anlat','neutral_01'),('vurgu','self-assured_01')]:
        K = H.kayit(f'{HAM}/f_gestic_talk_{f}.max.fbx')[::2]; q = np.zeros((len(K), 3+4*len(AD)), '<i2'); son = None
        for n, G in enumerate(K):
            D = [G[a][:3,:3]@np.linalg.inv(B[a][:3,:3]) for a in AD]; q[n,:3] = np.round(G['Pelvis'][:3,3]*100); r = np.array([H.dort(D[i] if u<0 else np.linalg.inv(D[u])@D[i]) for i, u in enumerate(UST)])
            if son is not None: r[(r*son).sum(1)<0] *= -1
            son = r; q[n,3:] = np.round(r*32767).ravel()
        har[ad] = [len(hb), len(K)]; hb += q.tobytes(); print(ad, len(K), 'kare', (q[::20,:3]/100).round(0).tolist()[:3])
    hb += b'\0'*(-len(hb)%4); h = json.dumps(dict(kose=nv, sira=sum(len(t) for t in T), parca=parc, kemik=AD, ust=UST, eklem=[[round(float(x),5) for x in m['J'][a]] for a in AD], mimik=mim, hareket=har, boy=[len(veri[0]), len(veri[1]), len(mb), len(hb)]), separators=(',',':')).encode(); h += b' '*(-(len(h)+4)%4)
    open(sys.argv[4],'wb').write(struct.pack('<I', len(h))+h+veri[0]+veri[1]+mb+hb); print(nv, parc, [len(veri[0]), len(veri[1]), len(mb), len(hb)], {a: x[1] for a, x in mim.items()})
