// Garaj — coin denetimi (saf): bir üyenin coini nereden geldi, kayıtlar birbirini tutuyor mu?
// Günlük coin, kupon ve kasa oyunları zaten sunucu saatinden hesaplanır. Masa ve bot sonucunu ise telefon yazar; asıl bakılan yerler bunlardır.
import { KMASA, kmasaOynat, oturanlar } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI, masaOynat } from '../masa/masa-mantik.js';

export const TUR = { gunluk: 'Günlük giriş', cark: 'Şans çarkı', hediye: 'Yöneticinin verdiği', hafta: 'Haftanın altını', gece: 'Geceye özel hediye', duzeltme: 'Hediye düzeltmesi', borc: 'Borç', turnuva: 'Turnuva', lig: 'Garaj Ligi', bayram: 'Özel gün, katlanan coin', yilbasi: 'Yılbaşı hediyesi', iddaa: 'Garaj İddaa', masa: 'Arkadaşlarla masalar', bot: 'Botlu oyunlar', slot: 'Slot', rulet: 'Rulet', bj: 'Blackjack', irtifa: 'Yüksek İrtifa', ucus: 'Ortak uçuş', yi: 'Yüksek İrtifa', gp: 'Gece Postası' };
export const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;

/** Kaynağa göre toplam: [{t, adet, gir, cik, net}], net kazanca göre sıralı. adet: ayrı oyun/kupon sayısı */
export function kaynaklar(satir) {
  const s = {}; for (const x of satir) { const k = s[x.t] ??= { t: x.t, id: new Set(), gir: 0, cik: 0 }; k.id.add(x.id); if (x.n > 0) k.gir += x.n; else k.cik -= x.n; }
  return Object.values(s).map(({ id, ...k }) => ({ ...k, adet: id.size, net: k.gir - k.cik })).sort((a, b) => b.net - a.net);
}
/** Tek tek oyunların net sonucu: {t, id, net, z}. En çok kazandıranlar önde. */
export function enBuyukler(satir, n = 8) { const s = {}; for (const x of satir) { if (x.t === 'gunluk' || x.t === 'cark' || x.t === 'borc') continue; const k = s[`${x.t}/${x.id}`] ??= { t: x.t, id: x.id, net: 0, z: x.z }; k.net += x.n; k.z = Math.max(k.z, x.z); } return Object.values(s).filter((x) => x.net > 0).sort((a, b) => b.net - a.net).slice(0, n); }

/** İki kişilik masanın yazılan sonucu, hamleler baştan oynatılınca çıkanla aynı mı? → 'tamam' | 'farkli' */
export function masaKontrol(id, m, hamleler) {
  const r = m.sonuc; const o = masaOynat(id, m, hamleler ?? []); const { s, kim } = o; const berabere = r.kazanan === 'berabere';
  if (s.bitti) return r.kazanan === (s.bitti.kazanan === null ? 'berabere' : kim[s.bitti.kazanan]) ? 'tamam' : 'farkli';
  if (r.neden === 'cekildi') return !berabere && r.yazan !== r.kazanan ? 'tamam' : 'farkli'; if (r.neden === 'sure') return !berabere && kim[s.sira] !== r.kazanan && r.zaman >= o.bitis - 2000 ? 'tamam' : 'farkli';
  if (r.neden === 'anlasma') return berabere && kim.some((u) => u !== r.yazan && m.teklif?.[u] !== undefined) ? 'tamam' : 'farkli'; return 'farkli';
}
/** Çok kişilik masa. deste: {el: zaman}. → 'tamam' | 'farkli' | 'eksik' (açılan kartlar okunamadı) */
export function kmasaKontrol(id, m, hamleler, acik, deste) {
  const o = kmasaOynat(id, m, hamleler ?? {}, acik ?? {}, deste ?? {}); if (o.s.bitti) return oturanlar(m).every((x, i) => (m.sonuc.pay?.[x.u] ?? 0) === o.s.bitti.pay[i]) ? 'tamam' : 'farkli'; if (o.eksik || (o.s.faz === 'dagit' && !deste?.[o.s.el])) return 'eksik'; return 'farkli';
}

/** Hamlelere göre kazanması gereken(ler); oyun hamlelerle bitmiyorsa boş. */
export function kmasaKazananlar(id, m, hamleler, acik, deste) { const o = kmasaOynat(id, m, hamleler ?? {}, acik ?? {}, deste ?? {}); return (o.s.bitti?.kazanan ?? []).map((i) => o.kim[i].u); }

export const EN_KISA = { zar: 3, penalti: 10, kapak: 15, bilardo: 25, pisti: 35, batak: 45, poker: 8, yuzbir: 25, antep: 45, istif: 25, sudoku: 120, lingo: 25, kelimeislem: 15, tombala: 60, tavla: 45, satranc: 12, dama: 25 }; // bir botu yenmenin makul en kısa süresi (sn)
/** Botlu oyunlar: {oyun, kazandi, beklenen, kisa: [...], tuhaf: [...]} */
export function botKontrol(kayitlar) {
  const l = Object.entries(kayitlar ?? {}).map(([id, k]) => ({ id, ...k })).filter((k) => k.s); const kz = l.filter((k) => k.s.p > k.b);
  const tuhaf = kz.filter((k) => !['poker', 'tombala'].includes(k.o) && !Array.from({ length: k.n }, (_, i) => Math.floor((k.b * k.n) / (i + 1))).some((p) => Math.abs(p - k.s.p) <= 1));
  return { oyun: l.length, kazandi: kz.length, beklenen: l.reduce((t, k) => t + 1 / k.n, 0), yarim: Object.values(kayitlar ?? {}).filter((k) => !k.s).length, kisa: kz.filter((k) => k.s.z - k.z < (EN_KISA[k.o] ?? 10) * 1000), tuhaf };
}
/** Kuponlarda yayındaki orandan belirgin yüksek yazılmış seçimler. (Oran sonradan düşmüş de olabilir.) */
export function kuponKontrol(kuponlar) { return kuponlar.filter((k) => k.durum !== 'gecersiz' && k.ayak.some((a) => { const t = Math.max(a.m?.oran?.[a.kod] ?? 0, a.m?.garajOran?.[a.kod] ?? 0); return t && a.oran > t * 1.02; })); }
/** Aynı kişiden hep kazanılan, çok kısa süren ya da hemen çekilinen masalar. → [{r, oyun, kazandi, hizli, net}] */
export function rakipler(u, masalar, kmasalar, gecerli) {
  const s = {}; const ekle = (r, kazandi, hizli, net) => { const x = s[r] ??= { r, oyun: 0, kazandi: 0, hizli: 0, net: 0 }; x.oyun++; x.net += net; if (kazandi) x.kazandi++; if (kazandi && hizli) x.hizli++; };
  for (const [id, m] of Object.entries(masalar ?? {})) { if (!m.sonuc || !m.bahis || m.tur || !gecerli[id]) continue; const l = [m.kurucu, m.katilim.uye]; if (!l.includes(u) || m.sonuc.kazanan === 'berabere') continue; const k = m.sonuc.kazanan === u; ekle(l.find((x) => x !== u), k, m.sonuc.zaman - m.katilim.zaman < 60_000, k ? m.bahis : -m.bahis); }
  for (const [id, m] of Object.entries(kmasalar ?? {})) { if (!m.sonuc || !m.bahis || m.tur || !gecerli[id]) continue; const l = oturanlar(m).map((x) => x.u); if (l.length !== 2 || !l.includes(u)) continue; const p = (m.sonuc.pay?.[u] ?? 0) - m.bahis; if (p) ekle(l.find((x) => x !== u), p > 0, m.oyun !== 'zar' && (m.sonuc.neden === 'ayrildi' || m.sonuc.neden === 'kalan') && m.sonuc.z - m.basla.z < 60_000, p); }
  return Object.values(s).sort((a, b) => b.net - a.net);
}
/** Üyenin coinli, sonuçlanmış masaları, yeniden eskiye. */
export const uyeMasalari = (u, masalar, kmasalar, gecerli) => [...Object.entries(masalar ?? {}).filter(([id, m]) => m.sonuc && m.bahis && !m.tur && gecerli[id] && [m.kurucu, m.katilim?.uye].includes(u)).map(([id, m]) => ({ id, m, iki: true, z: m.sonuc.zaman })), ...Object.entries(kmasalar ?? {}).filter(([id, m]) => m.sonuc && m.bahis && !m.tur && gecerli[id] && oturanlar(m).some((x) => x.u === u)).map(([id, m]) => ({ id, m, iki: false, z: m.sonuc.z }))].sort((a, b) => b.z - a.z);
