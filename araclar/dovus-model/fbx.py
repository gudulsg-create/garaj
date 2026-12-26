import struct, zlib, numpy as np
def oku(yol):
    d = open(yol,'rb').read(); v = struct.unpack('<I', d[23:27])[0]; B = v >= 7500
    def ozl(p):
        t = chr(d[p]); p += 1
        if t in 'YCIFDL':
            f = {'Y':'h','C':'?','I':'i','F':'f','D':'d','L':'q'}[t]; n = struct.calcsize(f); return struct.unpack('<'+f, d[p:p+n])[0], p+n
        if t in 'SR':
            n = struct.unpack('<I', d[p:p+4])[0]; s = d[p+4:p+4+n]; return (s.decode('utf8','replace') if t=='S' else s), p+4+n
        n, e, c = struct.unpack('<III', d[p:p+12]); p += 12; h = d[p:p+c]; h = zlib.decompress(h) if e else h
        return np.frombuffer(h, {'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'u1'}[t], n), p+c
    def dugum(p):
        if B: son, n, _ = struct.unpack('<QQQ', d[p:p+24]); p += 24
        else: son, n, _ = struct.unpack('<III', d[p:p+12]); p += 12
        L = d[p]; ad = d[p+1:p+1+L].decode(); p += 1+L
        if not son: return None, p
        oz = []
        for _ in range(n): x, p = ozl(p); oz.append(x)
        c = []
        while p < son:
            k, p = dugum(p)
            if k is None: break
            c.append(k)
        return (ad, oz, c), son
    p = 27; l = []
    while True:
        k, p = dugum(p)
        if k is None: break
        l.append(k)
    return v, l
def bul(k, ad): return next((c for c in (k[2] if isinstance(k, tuple) else k) if c[0]==ad), None)
