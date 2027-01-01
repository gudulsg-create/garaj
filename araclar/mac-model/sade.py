# Ağ sadeleştirme: karesel hata ölçüsüyle yarım kenar çökertme. Doku dikişleri ve deri ağırlıkları bozulmaz, çünkü kalan köşeler hep asıl köşelerdir.
import heapq, numpy as np
def sade(P, N, T, hedef):
    """P: köşe yerleri, N: köşe normalleri, T: üçgenler (m×3), hedef: üçgen sayısı → yeni üçgenler (aynı köşe numaraları)."""
    _, yer = np.unique(np.round(P*1e5).astype(np.int64), axis=0, return_inverse=True); yer = yer.ravel(); nv = yer.max()+1; X = np.zeros((nv,3)); X[yer] = P
    F = [list(map(int, t)) for t in T]; canli = [len({yer[a] for a in t}) == 3 for t in F]; kom = [set() for _ in range(nv)]; Q = np.zeros((nv,4,4)); kenar = {}
    for i, t in enumerate(F):
        if not canli[i]: continue
        a, b, c = (yer[x] for x in t); n = np.cross(X[b]-X[a], X[c]-X[a]); u = np.linalg.norm(n)
        for x in (a, b, c): kom[x].add(i)
        if u < 1e-12: continue
        n = n/u; p = np.r_[n, -n@X[a]]; K = np.outer(p, p)*u
        for x in (a, b, c): Q[x] += K
        for x, y in ((a,b),(b,c),(c,a)): kenar.setdefault((min(x,y),max(x,y)), []).append(n)
    for (x, y), l in kenar.items():
        if len(l) == 1:  # açık kenar yerinde kalsın
            e = X[y]-X[x]; n = np.cross(e, l[0]); u = np.linalg.norm(n)
            if u > 1e-12: n = n/u; p = np.r_[n, -n@X[x]]; K = np.outer(p, p)*(e@e)*12; Q[x] += K; Q[y] += K
    def maliyet(u, v): h = np.r_[X[v], 1]; return float(h@(Q[u]+Q[v])@h)+1e-9*float(((X[u]-X[v])**2).sum())
    sur = [0]*nv; H = []
    def koy(u):
        for v in {yer[x] for i in kom[u] for x in F[i]}-{u}: heapq.heappush(H, (maliyet(u, v), u, v, sur[u], sur[v])); heapq.heappush(H, (maliyet(v, u), v, u, sur[v], sur[u]))
    for u in range(nv): koy(u)
    say = sum(canli); ol = [False]*nv
    while say > hedef and H:
        m, u, v, su, sv = heapq.heappop(H)
        if ol[u] or ol[v] or sur[u] != su or sur[v] != sv: continue
        es = {}; uygun = True
        ort = [i for i in kom[u] if any(yer[x] == v for x in F[i])]
        for i in ort:
            wu = next(x for x in F[i] if yer[x] == u); wv = next(x for x in F[i] if yer[x] == v)
            if es.setdefault(wu, wv) != wv: uygun = False
        if not ort or not uygun: continue
        kal = [i for i in kom[u] if i not in ort]
        ku = {yer[x] for i in kom[u] for x in F[i]}-{u, v}; kv = {yer[x] for i in kom[v] for x in F[i]}-{u, v}
        if len(ku & kv) > len(ort): continue
        for i in kal:
            w = next(x for x in F[i] if yer[x] == u)
            if w not in es: uygun = False; break
            e = [X[yer[x]] for x in F[i]]; y = [X[v] if yer[x] == u else X[yer[x]] for x in F[i]]; n0 = np.cross(e[1]-e[0], e[2]-e[0]); n1 = np.cross(y[1]-y[0], y[2]-y[0])
            if n0@n1 <= .15*np.linalg.norm(n0)*np.linalg.norm(n1): uygun = False; break
        if not uygun: continue
        for i in ort:
            canli[i] = False; say -= 1
            for x in F[i]: kom[yer[x]].discard(i)
        for i in kal: F[i] = [es[x] if yer[x] == u else x for x in F[i]]; kom[v].add(i)
        kom[u] = set(); ol[u] = True; Q[v] += Q[u]; sur[v] += 1; koy(v)
    return np.array([t for i, t in enumerate(F) if canli[i]], int)
