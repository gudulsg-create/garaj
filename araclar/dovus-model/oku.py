# Rocketbox FBX → sade ağ: köşe, uv, normal, malzeme, kemik ağırlığı, eklem yerleri (metre, y yukarı, yüz +z)
import sys; sys.path.insert(0, sys.argv[1]); from fbx import *
AD = ['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot']
def m4(a): return np.array(a, float).reshape(4,4).T
def model(yol):
    _, l = oku(yol); O = bul(l,'Objects')[2]; C = [c[1] for c in bul(l,'Connections')[2]]
    ob = {k[1][0]: k for k in O if len(k[1])}; ad = lambda k: k[1][1].split('\0')[0]
    ust = {}; alt = {}
    for c in C: ust.setdefault(c[1],[]).append(c[2]); alt.setdefault(c[2],[]).append(c[1])
    G = next(k for k in O if k[0]=='Geometry'); mesh = next(ob[u] for u in ust[G[1][0]] if u in ob and ob[u][0]=='Model')
    V = bul(G,'Vertices')[1][0].reshape(-1,3); I = bul(G,'PolygonVertexIndex')[1][0].copy(); assert (I[2::3]<0).all(); I[2::3] = ~I[2::3]
    def kat(isim, dizi, ix, n):
        L = bul(G,isim); m = bul(L,'MappingInformationType')[1][0]; r = bul(L,'ReferenceInformationType')[1][0]; d = bul(L,dizi)[1][0].reshape(-1,n)
        assert m=='ByPolygonVertex', m
        return d[bul(L,ix)[1][0]] if r=='IndexToDirect' else d
    N = kat('LayerElementNormal','Normals','NormalsIndex',3); U = kat('LayerElementUV','UV','UVIndex',2); M = bul(bul(G,'LayerElementMaterial'),'Materials')[1][0]
    M = np.repeat(M, len(I)//3) if len(M)==1 else M; mat = [ad(ob[a]) for a in alt[mesh[1][0]] if a in ob and ob[a][0]=='Material']
    W = {}; J = {}; MG = None
    for k in O:
        if k[0]!='Deformer' or k[1][2]!='Cluster': continue
        b = next(ob[a] for a in alt[k[1][0]] if a in ob and ob[a][0]=='Model'); isim = ad(b).replace('Bip01 ',''); T = m4(bul(k,'Transform')[1][0]); TL = m4(bul(k,'TransformLink')[1][0]); J[isim] = TL; MG = TL@T if MG is None else MG
        if bul(k,'Indexes'): W[isim] = (bul(k,'Indexes')[1][0], bul(k,'Weights')[1][0])
    par = {}
    for k in O:
        if k[0]=='Model': 
            u = [ad(ob[x]) for x in ust.get(k[1][0],[]) if x in ob and ob[x][0]=='Model']
            if u: par[ad(k).replace('Bip01 ','')] = u[0].replace('Bip01 ','')
    P = (np.c_[V,np.ones(len(V))]@MG.T)[:,:3]/100; NN = N@np.linalg.inv(MG[:3,:3]); NN /= np.linalg.norm(NN,axis=1,keepdims=True)
    JP = {a: t[:3,3]/100 for a,t in J.items()}
    return dict(P=P, I=I, N=NN, U=U, M=M, mat=mat, W=W, J=JP, par=par)
if __name__=='__main__':
    for n in ['20','11','01','06','16']:
        m = model(sys.argv[1]+f'/ham/Male_Adult_{n}.fbx'); P = m['P']; print(n, len(P), len(m['I'])//3, m['mat'], P.min(0).round(3), P.max(0).round(3), 'uv', m['U'].min(0).round(2), m['U'].max(0).round(2), 'mat', np.bincount(m['M']))
        if n in('20',): 
            for a in ['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','L Finger0','L Finger1','L Finger2','L Finger4','L Finger42','L Thigh','L Calf','L Foot','L Toe0','LEye']: print(a, m['J'].get(a, np.zeros(3)).round(3), m['par'].get(a))
