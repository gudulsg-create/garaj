# Rocketbox koşu kayıtlarını (FBX, MIT) 20 kemikli iskeletin duruş dizisine çevirir: python -X utf8 -I hareket.py <araclar/dovus-model> <koşu klasörü> <Male_Adult_20.fbx> <çıktı.json>
# Kare: kalçanın yeri (cm, 0,1 hassasiyet) + 20 kemiğin üst kemiğe göre dönüşü (x, y, z, w ×1000).
import sys, json; sys.path.insert(0, sys.argv[1]); from fbx import *
AD = ['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot']
UST = [-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18]
def rot(e):
    x, y, z = np.radians(e); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]) @ np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]) @ np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def dort(R):
    w = np.sqrt(max(0, 1+R[0,0]+R[1,1]+R[2,2]))/2; x = np.sqrt(max(0, 1+R[0,0]-R[1,1]-R[2,2]))/2; y = np.sqrt(max(0, 1-R[0,0]+R[1,1]-R[2,2]))/2; z = np.sqrt(max(0, 1-R[0,0]-R[1,1]+R[2,2]))/2
    q = np.array([np.copysign(x, R[2,1]-R[1,2]), np.copysign(y, R[0,2]-R[2,0]), np.copysign(z, R[1,0]-R[0,1]), w]); return q/np.linalg.norm(q)
def bag(yol):
    _, l = oku(yol); O = bul(l,'Objects')[2]; J = {}; C = [c[1] for c in bul(l,'Connections')[2]]; ob = {k[1][0]: k for k in O if len(k[1])}; alt = {}
    for c in C: alt.setdefault(c[2],[]).append(c[1])
    for k in O:
        if k[0]=='Deformer' and k[1][2]=='Cluster':
            b = next(ob[a] for a in alt[k[1][0]] if a in ob and ob[a][0]=='Model'); J[b[1][1].split('\0')[0].replace('Bip01 ','')] = np.array(bul(k,'TransformLink')[1][0]).reshape(4,4).T
    return J
def kayit(yol):
    _, l = oku(yol); O = bul(l,'Objects')[2]; ob = {k[1][0]: k for k in O if len(k[1])}; C = [c[1] for c in bul(l,'Connections')[2]]; ust = {}; eg = {}; dug = {}
    for c in C:
        a, b = ob.get(c[1]), ob.get(c[2])
        if a is None or b is None: continue
        if a[0]=='Model' and b[0]=='Model': ust[c[1]] = c[2]
        if a[0]=='AnimationCurveNode' and b[0]=='Model': dug[(c[2], c[3])] = c[1]
        if a[0]=='AnimationCurve' and b[0]=='AnimationCurveNode': eg[(c[2], c[3])] = np.array(bul(a,'KeyValueFloat')[1][0], float)
    n = max(len(v) for v in eg.values()); oz = {}
    for i, k in ob.items():
        if k[0]=='Model': oz[i] = {p[1][0]: np.array(p[1][4:7], float) for p in bul(k,'Properties70')[2] if p[1][0] in ('Lcl Translation','Lcl Rotation','PreRotation','PostRotation')}
    def deger(i, ad, f, yok):
        v = oz[i].get(ad, yok).copy(); d = dug.get((i, ad))
        if d: 
            for e, h in enumerate('XYZ'):
                c = eg.get((d, 'd|'+h))
                if c is not None: v[e] = c[min(f, len(c)-1)]
        return v
    def glob(i, f, G):
        if i in G: return G[i]
        M = np.eye(4); M[:3,:3] = rot(oz[i].get('PreRotation', np.zeros(3))) @ rot(deger(i,'Lcl Rotation',f,np.zeros(3))); M[:3,3] = deger(i,'Lcl Translation',f,np.zeros(3)); G[i] = (glob(ust[i], f, G) if i in ust else np.eye(4)) @ M; return G[i]
    adi = {k[1][1].split('\0')[0].replace('Bip01 ',''): i for i, k in ob.items() if k[0]=='Model'}; L = []
    for f in range(n): G = {}; L.append({a: glob(adi[a], f, G) for a in AD+['L Toe0','R Toe0']})
    return L
if __name__=='__main__':
    import os; B = bag(sys.argv[3]); cik = {}
    for ad in sorted(os.listdir(sys.argv[2])):
        K = kayit(f'{sys.argv[2]}/{ad}'); s = []
        for G in K:
            D = [G[a][:3,:3] @ np.linalg.inv(B[a][:3,:3]) for a in AD]; r = [round(float(v)*10) for v in G['Pelvis'][:3,3]]
            for i, u in enumerate(UST): r += [round(float(v)*1000) for v in dort(D[i] if u<0 else np.linalg.inv(D[u]) @ D[i])]
            s.append(r)
        cik[ad[:-4]] = s; p = np.array([[*G['Pelvis'][:3,3], *G['L Foot'][:3,3], *G['R Foot'][:3,3]] for G in K]); print(ad, len(K)); print(p[::max(1,len(p)//7)].round(1))
    json.dump(cik, open(sys.argv[4],'w'), separators=(',',':')); print(os.path.getsize(sys.argv[4]))
