// Garaj Dövüşü — hangi parmak neyi tutuyor? Durum her olayda ekrandaki parmakların tam listesinden baştan hesaplanır; kaçan bir "parmak kalktı" haberi kolu ya da tuşu kilitleyemez.
export function parmakKur() {
  let kolda = null; let bilinen = new Set();
  return {
    /** canli: ekrandaki bütün parmaklar [{ id, yer: 'kol' ya da tuş biti, x, y }]. → { kol: kolu tutan parmak ya da null, tus: basılı tuşlar, basildi: yeni basılanlar } */
    esle(canli) {
      const kol = canli.find((p) => p.yer === 'kol' && p.id === kolda) ?? canli.find((p) => p.yer === 'kol') ?? null; kolda = kol?.id ?? null; let tus = 0; let basildi = 0;
      for (const p of canli) if (p.yer !== 'kol') { tus |= p.yer; if (!bilinen.has(p.id)) basildi |= p.yer; }
      bilinen = new Set(canli.map((p) => p.id)); return { kol, tus, basildi };
    },
  };
}
