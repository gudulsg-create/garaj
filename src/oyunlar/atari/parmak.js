// Garaj — dokunma: alanı hangi parmağın yönettiğini tutar. İkinci parmak ötekinin işini bozmaz, iptal edilen dokunuş takılı kalmaz.
const yakala = (c, e) => { try { c.setPointerCapture(e.pointerId); } catch { /* parmak çoktan kalktı */ } };
/** bas(e) false dönerse dokunuş sahiplenilmez. sonBasan: yeni parmak yönetimi alır; değilse ilk parmak kalkana kadar ötekiler sayılmaz. */
export function tekParmak(c, { bas, kay = () => {}, kalk = () => {}, iptal = () => {}, sonBasan = false }) {
  let id = null; const kopar = (e) => { if (e.pointerId !== id) return; id = null; iptal(e); };
  c.addEventListener('pointerdown', (e) => { if ((id !== null && !sonBasan) || bas(e) === false) return; id = e.pointerId; yakala(c, e); });
  c.addEventListener('pointermove', (e) => { if (e.pointerId === id) kay(e); });
  c.addEventListener('pointerup', (e) => { if (e.pointerId !== id) return; id = null; kalk(e); });
  c.addEventListener('pointercancel', kopar); c.addEventListener('lostpointercapture', kopar);
}
/** Her basışta bas(e), son parmak da kalkınca birak() çağrılır. */
export function tumParmaklar(c, bas, birak) {
  const acik = new Set(); const kalk = (e) => { if (acik.delete(e.pointerId) && !acik.size) birak(); };
  c.addEventListener('pointerdown', (e) => { acik.add(e.pointerId); yakala(c, e); bas(e); });
  for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(o, kalk);
}
