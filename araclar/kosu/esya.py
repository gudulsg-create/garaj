# Poly Haven dokuları ve eşyaları (CC0) → kosu/: python -X utf8 -I esya.py <indirilen klasör> <çıktı klasörü>
# esya.bin: [başlık boyu u32][JSON][köşeler ve sıralar]. Köşe 20 bayt: yer f32×3, normal i8×4, doku u16×2 (0–2 → 0–65534)
# <ad>-r.webp: renk × ortam gölgesi · <ad>-n.webp: normal x, normal y, pürüz
import sys, os, json, glob, struct, heapq, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
K, C = sys.argv[1], sys.argv[2]; B = 512
YUZEY = {'white_sandstone_blocks_02': 'tas', 'sandstone_blocks_05': 'kaba', 'cobblestone_floor_08': 'yol', 'weathered_brown_planks': 'ahsap', 'painted_metal_shutter': 'kepenk'}
ESYA = {'brass_pot_01': 'kazan', 'brass_pot_02': 'tencere', 'brass_vase_03': 'vazo', 'brass_vase_04': 'ibrik', 'brass_pan_01': 'tava', 'covered_car': 'araba', 'wooden_crate_02': 'sandik', 'Ottoman_01': 'puf', 'painted_wooden_stool': 'tabure', 'plastic_monobloc_chair_01': 'sandalye', 'planter_pot_clay': 'saksi'}
HAFIF = {'kazan': 420, 'tencere': 360, 'vazo': 420, 'ibrik': 380, 'tava': 340, 'saksi': 260, 'sandalye': 900, 'sandik': 420, 'araba': 5200}
def ac(y, b): 
    r = subprocess.run(['ffmpeg','-v','error','-i',y,'-vf',f'scale={b}:{b}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'], capture_output=True, check=True).stdout; return np.frombuffer(r, 'u1').reshape(b, b, 3).astype(float)/255
def yaz(a, y, q): subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{a.shape[1]}x{a.shape[0]}','-i','-','-c:v','libwebp','-quality',str(q),'-compression_level','6',y], input=(np.clip(a,0,1)*255+.5).astype('u1').tobytes(), check=True)
def dok(ph, ad, b):
    f = glob.glob(f'{K}/{ph}/**/*.jpg', recursive=True) + glob.glob(f'{K}/{ph}/**/*.png', recursive=True); al = lambda *s: next((x for x in f if any(k in os.path.basename(x) for k in s)), None)
    d = ac(al('_diff', 'Diffuse'), b); n = ac(al('_nor_gl', 'nor_gl'), b); a = al('_arm', 'arm.'); m = ac(a, b) if a else None; r = m[..., 1] if m is not None else ac(al('_rough', 'Rough'), b)[..., 0]; ao = m[..., 0] if m is not None else (ac(al('_ao', 'AO'), b)[..., 0] if al('_ao', 'AO') else np.ones((b, b)))
    if ad == 'sandik': # sandığın üstündeki yazı, altındaki düz tahtayla örtülür
        for x in (6, 124):
            w = np.minimum(1, np.minimum.reduce([np.arange(72)+1, 72-np.arange(72)])/8)[:, None, None]; d[364:436, x:x+66] = d[364:436, x:x+66]*(1-w)+d[434:506, x:x+66]*w
    yaz(d*(.35+.65*ao[..., None]), f'{C}/{ad}-r.webp', 82); yaz(np.dstack([n[..., 0], n[..., 1], r]), f'{C}/{ad}-n.webp', 78); return ad, None if m is None else round(float(m[..., 2].mean()), 2), d.mean((0, 1)).round(2).tolist(), round(float(r.mean()), 2)
def dug(q): x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def ag(ph):
    y = glob.glob(f'{K}/{ph}/*.gltf')[0]; g = json.load(open(y, encoding='utf-8')); tm = [open(os.path.join(os.path.dirname(y), os.path.basename(b['uri'])), 'rb').read() for b in g['buffers']]; P, N, U, I = [], [], [], []; say = 0
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; o = v.get('byteOffset', 0)+a.get('byteOffset', 0); s = v.get('byteStride') or n*np.dtype(t).itemsize; ham = np.frombuffer(tm[v['buffer']], 'u1')
        return np.lib.stride_tricks.as_strided(ham[o:], (a['count'], n*np.dtype(t).itemsize), (s, 1)).copy().view(t).reshape(a['count'], n)
    def gez(i, M):
        nonlocal say; d = g['nodes'][i]; L = np.eye(4)
        if 'matrix' in d: L = np.array(d['matrix']).reshape(4, 4).T
        else: L[:3, :3] = dug(d.get('rotation', [0, 0, 0, 1])) @ np.diag(d.get('scale', [1, 1, 1])); L[:3, 3] = d.get('translation', [0, 0, 0])
        M = M @ L
        if 'mesh' in d:
            for p in g['meshes'][d['mesh']]['primitives']:
                a = p['attributes']; v = acc(a['POSITION']).astype(float); n = acc(a['NORMAL']).astype(float) @ np.linalg.inv(M[:3, :3]); P.append(v @ M[:3, :3].T + M[:3, 3]); N.append(n/np.linalg.norm(n, axis=1, keepdims=True)); U.append(acc(a['TEXCOORD_0']).astype(float)); I.append(acc(p['indices']).ravel().astype(int)+say); say += len(v)
        for c in d.get('children', []): gez(c, M)
    for i in g['scenes'][g.get('scene', 0)]['nodes']: gez(i, np.eye(4))
    P, N, U, I = np.vstack(P), np.vstack(N), np.vstack(U), np.concatenate(I); u0 = np.floor(U.min(0)+1e-4); return P, N, U-u0, I
def hafiflet(P, N, U, I, hedef):
    """Kenar çöktürme: doku dikişindeki köşeler yerinde kalır, köşe hep var olan bir köşeye taşınır."""
    T = [list(map(int, t)) for t in I.reshape(-1, 3)]; ko = {}
    for i, t in enumerate(T):
        for v in t: ko.setdefault(v, set()).add(i)
    kn = {}
    for t in T:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): k = (min(a, b), max(a, b)); kn[k] = kn.get(k, 0)+1
    kilit = {v for k, n in kn.items() if n == 1 for v in k}; Q = np.zeros((len(P), 4, 4)); boy = np.ptp(P, axis=0).max()
    def nor(t, d=None, y=None): a, b, c = (P[y] if v == d else P[v] for v in t); return np.cross(b-a, c-a)
    for t in T:
        n = nor(t); u = np.linalg.norm(n)
        if u > 0: n = n/u; p = np.append(n, -n @ P[t[0]]); Q[t] += np.outer(p, p)*u
    h = []; surum = [0]*len(P)
    def koy(a, b):
        for x, y in ((a, b), (b, a)):
            if x not in kilit: p = np.append(P[y], 1); heapq.heappush(h, (float(p @ (Q[x]+Q[y]) @ p)+1e-7*float(((P[x]-P[y])**2).sum())*boy, x, y, surum[x], surum[y]))
    for a, b in kn: koy(a, b)
    canli = len(T)
    while canli > hedef and h:
        _, x, y, s1, s2 = heapq.heappop(h)
        if surum[x] != s1 or surum[y] != s2 or x not in ko or y not in ko: continue
        kalan = [i for i in ko[x] if y not in T[i]]
        if any(nor(T[i]) @ nor(T[i], x, y) <= .2*np.linalg.norm(nor(T[i]))*np.linalg.norm(nor(T[i], x, y)) for i in kalan): continue
        for i in ko[x]-set(kalan):
            canli -= 1
            for v in T[i]:
                if v != x: ko[v].discard(i)
            T[i] = None
        for i in kalan: T[i] = [y if v == x else v for v in T[i]]; ko[y].add(i)
        del ko[x]; Q[y] += Q[x]; surum[y] += 1
        for i in ko[y]:
            for v in T[i]:
                if v != y: koy(y, v)
    s = np.array([t for t in T if t]); tek, ters = np.unique(s, return_inverse=True); return P[tek], N[tek], U[tek], ters.ravel()
if __name__ == '__main__':
    os.makedirs(C, exist_ok=True)
    with ThreadPoolExecutor(3) as p:
        for x in p.map(lambda t: dok(*t), [(a, b, B) for a, b in YUZEY.items()]+[(a, b, 256 if b in ('tava', 'ibrik', 'tabure', 'saksi', 'sandalye') else B) for a, b in ESYA.items()]): print(*x)
    govde = b''; bas = {}
    for ph, ad, kac in [(a, b, 0) for a, b in ESYA.items() if b not in ('vazo', 'ibrik', 'tava', 'saksi')]+[(a, b, HAFIF[b]) for a, b in ESYA.items() if b in HAFIF]:
        P, N, U, I = ag(ph)
        if kac: P, N, U, I = hafiflet(P, N, U, I, kac); ad += '2'
        assert U.min() > -.01 and U.max() < 2, (ad, U.min(0), U.max(0)); P[:, 0] -= (P[:, 0].min()+P[:, 0].max())/2; P[:, 2] -= (P[:, 2].min()+P[:, 2].max())/2; P[:, 1] -= P[:, 1].min()
        v = np.zeros(len(P), dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('u', '<u2', 2)]); v['p'] = P; v['n'][:, :3] = np.round(N*127); v['u'] = np.round(np.clip(U, 0, 2)*32767); assert len(P) < 65536
        bas[ad] = dict(k=len(P), n=len(I), v=len(govde), boy=[round(float(x), 3) for x in P.max(0)-P.min(0)]); govde += v.tobytes(); bas[ad]['s'] = len(govde); govde += I.astype('<u2').tobytes(); govde += b'\0'*(-len(govde) % 4); print(ad, bas[ad])
    h = json.dumps(bas, separators=(',', ':')).encode(); h += b' '*(-(len(h)+4) % 4); open(f'{C}/esya.bin', 'wb').write(struct.pack('<I', len(h))+h+govde)
