# Karakterleri oyunun ikili dosyasına çevirir: yumruk pişirilir, 81 kemik 20'ye iner. python -I cevir.py <klasör> <çıktı>
import sys, json; sys.path.insert(0, sys.argv[1]); from fbx import *; from oku import model, AD
bir = lambda v: v/np.linalg.norm(v)
def don(p, e, a):
    e = bir(e); a = np.radians(a); K = np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]); R = np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K; M = np.eye(4); M[:3,:3] = R; M[:3,3] = p-R@p; return M
def yumruk(J, y, k=1.0):
    j = lambda a: J[f'{y} {a}']; h = j('Hand'); d = bir((j('Finger1')+j('Finger2')+j('Finger3')+j('Finger4'))/4-h); s = bir(j('Finger4')-j('Finger1')); n = np.cross(d, s); n = bir(n if n[0]*h[0] < 0 else -n); O = {}
    for f in '1234':
        e = np.cross(bir(j(f'Finger{f}1')-j(f'Finger{f}')), n); M = np.eye(4)
        for b, a in zip([f'Finger{f}',f'Finger{f}1',f'Finger{f}2'], [78,98,62]): M = M@don(j(b), e, a*k); O[f'{y} {b}'] = M
    t = bir(j('Finger01')-j('Finger0')); M = np.eye(4)
    for b, e, a in [('Finger0', np.cross(t, bir(n*0.9+s*0.5)), 30), ('Finger01', np.cross(t, bir(s+n*0.35)), 48), ('Finger02', np.cross(t, bir(s+n*0.1)), 52)]: M = M@don(j(b), e, a*k); O[f'{y} {b}'] = M
    return O
def hedef(b, par):
    while b not in AD:
        if b in ('Footsteps','Bip01','Root') or b not in par: return 0
        b = par[b]
    return AD.index(b)
def cevir(n, kapali):
    m = model(sys.argv[1]+f'/ham/Male_Adult_{n}.fbx'); P = m['P']; nv = len(P); W = np.zeros((nv,20)); T = np.zeros((nv,4,4)); top = np.zeros(nv); F = {**yumruk(m['J'],'L',kapali), **yumruk(m['J'],'R',kapali)}
    for b,(i,w) in m['W'].items(): np.add.at(W[:,hedef(b,m['par'])], i, w); T[i] += w[:,None,None]*F.get(b, np.eye(4)); top[i] += w
    assert top.min() > 0.5, top.min(); T /= top[:,None,None]; P = np.einsum('nij,nj->ni', T, np.c_[P,np.ones(nv)])[:,:3]
    I = m['I']; N = np.einsum('nij,nj->ni', T[I][:,:3,:3], m['N']); N /= np.linalg.norm(N,axis=1,keepdims=True)
    q = np.c_[I, np.round(N*60).astype(int), np.round(m['U']*8192).astype(int), np.repeat(m['M'],3)]; _, ilk, ters = np.unique(q, axis=0, return_index=True, return_inverse=True); ters = ters.ravel()
    sira = np.argsort(m['M'], kind='stable'); tri = ters.reshape(-1,3)[sira]; mm = m['M'][sira]
    vi = I[ilk]; k4 = np.argsort(-W[vi],axis=1)[:,:4]; w4 = np.take_along_axis(W[vi],k4,1); w4 /= w4.sum(1,keepdims=True); b4 = np.round(w4*255).astype(int); b4[:,0] += 255-b4.sum(1)
    vb = np.zeros(len(ilk), dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('k','u1',4),('w','u1',4)])
    vb['p'][:,:3] = np.round(P[vi]*10000); vb['n'][:,:3] = np.round(N[ilk]*127); u = m['U'][ilk]; vb['u'] = np.clip(np.round(np.c_[u[:,0],1-u[:,1]]*65535),0,65535); vb['k'] = k4; vb['w'] = b4
    parca = [[int(np.argmax(mm==x))*3, int((mm==x).sum())*3] for x in range(len(m['mat']))]
    return vb.tobytes(), tri.astype('<u2').tobytes(), dict(kose=len(vb), sira=len(tri)*3, parca=parca), m
if __name__=='__main__':
    govde = b''; bas = []; J = None
    for n, ad, kap in [('20','kapusonlu',1),('11','gomlekli',1),('01','polo',.35),('06','kirmizi',.35),('16','tisort',.35)]:
        v, s, b, m = cevir(n, kap); b['ad'] = ad; b['v'] = len(govde); govde += v; b['s'] = len(govde); govde += s; govde += b'\0'*(-len(govde)%4); bas.append(b); J = J or {a: [round(float(x),4) for x in m['J'][a]] for a in AD+['L Toe0','R Toe0','L Finger2','R Finger2','LEye']}; print(ad, b)
    h = json.dumps(dict(eklem=J, kisi=bas), separators=(',',':')).encode(); h += b' '*(-(len(h)+4)%4); open(sys.argv[2],'wb').write(struct.pack('<I',len(h))+h+govde); print(len(govde)+len(h))
