// Garaj — ses denemesi (saf): sesin telefonda nerede kesildiğini adım adım bulur, sade sözle yazar. Profil sayfasındaki düğme kullanır.
const NEDEN = {
  sinir: 'Bugünkü günlük ses hakkın doldu. Yarın 03.00’te yenilenir, o zamana kadar telefonun kendi sesi konuşur.', hak: 'Spikerin aylık ses hakkı bitti. Ay başında yenilenir, o zamana kadar telefonun kendi sesi konuşur.', 'haber-hak': 'Haber sesinin hakkı bitti. Yarın biraz daha açılır.',
  site: 'İnsan sesi yalnız Garaj sitesinde konuşur. Burada telefonun kendi sesi var.', kapali: 'Ses servisi şu an kapalı. Yöneticiye haber ver.', uye: 'Garaj bu telefonu tanımadı. Profil’den çıkış yapıp yeniden gir.', ag: 'Ses sunucusuna ulaşamadım. İnternet bağlantını denetle.', servis: 'Ses servisi yanıt vermedi. Birazdan yeniden dene.',
};
/** bip(): kısa ses. getir(metin) → klip, hata.kod nedeni verir. cal(klip) → sonuna kadar çaldıysa true. → [{iyi, m}] */
export async function sesTesti({ acikMi, ac, baglam, uyandir, bip, getir, cal, saat }) {
  const l = []; const ekle = (iyi, m) => { l.push({ iyi, m }); return l; };
  if (acikMi()) ekle(true, 'Garaj’ın sesi açık.'); else { ac(); ekle(true, 'Garaj’ın sesi kapalıydı, açtım.'); }
  if (baglam() && baglam().state !== 'running') await uyandir();
  const c = baglam(); if (c?.state !== 'running') return ekle(false, `Telefon ses çıkışını açmadı (${c?.state ?? 'yok'}). Garaj’ı tamamen kapatıp yeniden aç.`);
  bip(); ekle(true, 'Kısa bir bip çaldım.'); let klip;
  try { klip = await getir(`Ses denemesi, saat ${saat}. Beni duyuyorsan her şey yolunda.`); ekle(true, 'Spikerin sesi geldi.'); } catch (e) { return ekle(false, NEDEN[e?.kod] ?? `Spikerin sesi gelmedi (${e?.kod ?? e?.name ?? 'bilinmiyor'}).`); }
  return await cal(klip) ? ekle(true, 'Spikeri çaldım. Duymadıysan telefonun sesini yükselt, kulaklık ya da hoparlör bağlantısını denetle.') : ekle(false, `Spikerin sesi geldi ama telefon çalmadı (${baglam()?.state ?? 'yok'}).`);
}
