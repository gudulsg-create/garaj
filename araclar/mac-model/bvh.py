# CMU BVH kaydını Rocketbox iskeletine taşır: kemik yönleri T duruşundan bağ duruşuna hizalanır, kalça yüksekliği bacak boyuna göre ölçeklenir.
import numpy as np
ES = {'Pelvis':'Hips','Spine':'LowerBack','Spine1':'Spine','Spine2':'Spine1','Neck':'Neck','Head':'Head','L Clavicle':'LeftShoulder','L UpperArm':'LeftArm','L Forearm':'LeftForeArm','L Hand':'LeftHand','R Clavicle':'RightShoulder','R UpperArm':'RightArm','R Forearm':'RightForeArm','R Hand':'RightHand','L Thigh':'LeftUpLeg','L Calf':'LeftLeg','L Foot':'LeftFoot','R Thigh':'RightUpLeg','R Calf':'RightLeg','R Foot':'RightFoot'}
UC = {'L UpperArm':('L Forearm','LeftForeArm'),'L Forearm':('L Hand','LeftHand'),'R UpperArm':('R Forearm','RightForeArm'),'R Forearm':('R Hand','RightHand'),'L Thigh':('L Calf','LeftLeg'),'L Calf':('L Foot','LeftFoot'),'R Thigh':('R Calf','RightLeg'),'R Calf':('R Foot','RightFoot')}
# ad, kayıt, topa değme karesi (60 fps), vuruşun yönü (x, z)
VURUS = [('sut1','11_01',203,(-.24,.9)),('sut2','10_03',69,(-.08,.97)),('sut3','10_06',205,(-.12,.94)),('pas','10_01',299,(-.23,.93))]; ONCE, SONRA = 34, 56
def oku(yol):
    l = open(yol).read().split(); ust = []; ad = []; off = []; kan = []; yig = []; i = 0; son = None
    while l[i] != 'MOTION':
        if l[i] in ('ROOT','JOINT'): ad.append(l[i+1]); ust.append(yig[-1] if yig else -1); son = len(ad)-1; kan.append([]); off.append(None); i += 2
        elif l[i] == 'End': son = None; i += 2
        elif l[i] == '{': yig.append(son if son is not None else -2); i += 1
        elif l[i] == '}': yig.pop(); i += 1
        elif l[i] == 'OFFSET':
            if son is not None: off[son] = np.array(l[i+1:i+4], float)
            i += 4
        elif l[i] == 'CHANNELS': n = int(l[i+1]); kan[son] = l[i+2:i+2+n]; i += 2+n
        else: i += 1
    n = int(l[i+2]); d = np.array(l[i+6:], float).reshape(n, -1); return ad, ust, np.array(off), kan, d
def eks(e, a): c, s = np.cos(a), np.sin(a); return {'X': np.array([[1,0,0],[0,c,-s],[0,s,c]]), 'Y': np.array([[c,0,s],[0,1,0],[-s,0,c]]), 'Z': np.array([[c,-s,0],[s,c,0],[0,0,1]])}[e]
def hiza(a, b):  # a yönünü b'ye çeviren en kısa dönüş
    a = a/np.linalg.norm(a); b = b/np.linalg.norm(b); v = np.cross(a, b); c = a@b; K = np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def cevir(yol, J, AD):
    """→ kalça (kare×3, m), D (kare×kemik×3×3), 60 fps"""
    ad, ust, off, kan, d = oku(yol); d = d[1::2]; no = {a: i for i, a in enumerate(ad)}; R0 = np.zeros((len(ad),3))
    for i, u in enumerate(ust): R0[i] = (R0[u]+off[i]) if u >= 0 else 0
    duz = {}
    for a in AD: duz[a] = hiza(J[UC[a][0]]-J[a], R0[no[UC[a][1]]]-R0[no[ES[a]]]) if a in UC else np.eye(3)
    duz['L Hand'] = duz['L Forearm']; duz['R Hand'] = duz['R Forearm']; D = []; K = []
    for s in d:
        G = []; o = 0; yer = None
        for i, u in enumerate(ust):
            R = np.eye(3)
            for c in kan[i]:
                if c[1:] == 'position': yer = yer if yer is not None else np.zeros(3); yer['XYZ'.index(c[0])] = s[o]
                else: R = R@eks(c[0], np.radians(s[o]))
                o += 1
            G.append(R if u < 0 else G[u]@R)
        K.append(yer); D.append([G[no[ES[a]]]@duz[a] for a in AD])
    D = np.array(D); K = np.array(K); olc = (np.linalg.norm(J['L Thigh']-J['L Calf'])+np.linalg.norm(J['L Calf']-J['L Foot']))/(np.linalg.norm(off[no['LeftLeg']])+np.linalg.norm(off[no['LeftFoot']])); return K*olc, D
def kirp(k, D, t, yon):
    """Vuruşun çevresini kırpar; vuruş yönü +z, kalça vuruş anında sıfırdadır, ayak tabanı yere iner."""
    k = k[t-ONCE:t+SONRA]-k[t]*[1,0,1]-[0,.05,0]; D = D[t-ONCE:t+SONRA]; y = np.arctan2(*yon); R = np.array([[np.cos(y),0,-np.sin(y)],[0,1,0],[np.sin(y),0,np.cos(y)]]); return k@R.T, np.einsum('ij,nbjk->nbik', R, D)
