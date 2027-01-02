# Basın toplantısındaki menajer: Rocketbox (MIT) erkek modellerinden eşofmanlı gövde ve baş birleşir; masada oturma kayıtlarıyla tek dosyaya yazılır. Dosya düzeni spikerinkiyle aynıdır.
# python -X utf8 -I cevir.py <araclar/dovus-model> <araclar/kosu> <ham klasörü> <çıktı.bin> <araclar/spiker-model/cevir.py>
import sys, json, importlib.util; sys.path[:0] = [sys.argv[1], sys.argv[2]]; from fbx import *; import hareket as H
b = importlib.util.spec_from_file_location('spiker', sys.argv[5]); S = importlib.util.module_from_spec(b); b.loader.exec_module(S); HAM = sys.argv[3]; AD, UST = S.AD, S.UST
MIMIK = ['kirp','gul','yanak','kasIc','kasDis','sol','sag','yukari','asagi','AA','PP','OO','EE']
m, [govde] = S.parca('Male_Adult_10_facial.fbx', ['m024_body']); _, [bas] = S.parca('Male_Adult_13_facial.fbx', ['m010_head'])
def sec(p, kal):  # yalnız kalan üçgenlerin köşeleri
    T = p['T'].reshape(-1,3); T = T[kal(p, T)]; vi, t = np.unique(T, return_inverse=True); return {**{k: p[k][vi] for k in 'PNUW'}, 'T': t.ravel(), 'D': {a: d[vi] for a, d in p['D'].items()}}
bacak = [AD.index(f'{y} {k}') for y in 'LR' for k in ('Calf','Foot')]; govde = sec(govde, lambda p, T: ~((p['W'][:,bacak].sum(1) > .5)[T].all(1)))  # masanın altı görünmez
L = [govde, bas]; kay = 0; T = []; parc = []
for p in L: parc.append([sum(len(t) for t in T), len(p['T'])]); T.append(p['T']+kay); kay += len(p['P'])
P, W, U, N = [np.concatenate([p[k] for p in L]) for k in 'PWUN']; nv = len(P); k4 = np.argsort(-W, axis=1)[:,:4]; w4 = np.take_along_axis(W, k4, 1); w4 /= w4.sum(1, keepdims=True); b4 = np.round(w4*255).astype(int); b4[:,0] += 255-b4.sum(1)
v = np.zeros(nv, dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('k','u1',4),('w','u1',4)]); v['p'][:,:3] = np.round(P*10000); v['n'][:,:3] = np.round(N*127); v['u'] = np.clip(np.round(np.c_[U[:,0], 1-U[:,1]]*65535), 0, 65535); v['k'] = k4; v['w'] = b4
veri = [v.tobytes(), np.concatenate(T).astype('<u2').tobytes()]; veri[1] += b'\0'*(-len(veri[1])%4); mim = {}; mb = b''
for a in MIMIK:
    d = np.concatenate([p['D'][a] for p in L]); i = np.flatnonzero(np.abs(d).max(1) > 5e-5); mim[a] = [len(mb), len(i)]; q = np.zeros(len(i), dtype=[('i','<u2'),('d','<i2',3)]); q['i'] = i; q['d'] = np.clip(np.round(d[i]*1e5), -32767, 32767); mb += q.tobytes()
B = H.bag(f'{HAM}/Male_Adult_10_facial.fbx'); H.AD = AD; har = {}; hb = b''
for ad, f, ilk, bit in [('sakin','idle_neutral_02',226,452),('omuz','gestic_shrug_01',0,106),('dusun','gestic_thoughtful',0,501)]:
    K = H.kayit(f'{HAM}/m_sit_table_{f}.max.fbx')[ilk:bit:2]; q = np.zeros((len(K), 3+4*len(AD)), '<i2'); son = None
    for n, G in enumerate(K):
        D = [G[a][:3,:3]@np.linalg.inv(B[a][:3,:3]) for a in AD]; q[n,:3] = np.round(G['Pelvis'][:3,3]*100); r = np.array([H.dort(D[i] if u<0 else np.linalg.inv(D[u])@D[i]) for i, u in enumerate(UST)])
        if son is not None: r[(r*son).sum(1)<0] *= -1
        son = r; q[n,3:] = np.round(r*32767).ravel()
    har[ad] = [len(hb), len(K)]; hb += q.tobytes(); print(ad, len(K), flush=True)
hb += b'\0'*(-len(hb)%4); h = json.dumps(dict(kose=nv, sira=sum(len(t) for t in T), parca=parc, kemik=AD, ust=UST, eklem=[[round(float(x),5) for x in m['J'][a]] for a in AD], mimik=mim, hareket=har, boy=[len(veri[0]), len(veri[1]), len(mb), len(hb)]), separators=(',',':')).encode(); h += b' '*(-(len(h)+4)%4)
open(sys.argv[4],'wb').write(struct.pack('<I', len(h))+h+veri[0]+veri[1]+mb+hb); print(nv, parc, [len(veri[0]), len(veri[1]), len(mb), len(hb)], {a: x[1] for a, x in mim.items()})
