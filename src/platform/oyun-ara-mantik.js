// Garaj — oyun arama (saf): Türkçe harf farkı gözetmeden ad ve başka adlarla bulur.
export const SALON_OYUNLARI = ['yuzbir', 'batak', 'pisti', 'tavla', 'tombala', 'satranc', 'dama', 'sudoku', 'penalti', 'kapak', 'lingo', 'kelimeislem'];
/** Oyunlar sayfasının süzgeçleri; her oyun tek türdedir. */
export const TURLER = [['hepsi', 'Hepsi'], ['masa', 'Masa ve kart'], ['parti', 'Parti'], ['aksiyon', 'Aksiyon']];
const PARTI = ['kapis', 'soyleme', 'sucortagi', 'kimfarkli', 'yarisma', 'pasaparolla', 'ajansensin'];
export const oyunTuru = (id) => (SALON_OYUNLARI.includes(id) ? 'masa' : PARTI.includes(id) ? 'parti' : 'aksiyon');
/** Oyunun akla gelen başka adları; sade yazılır. */
export const ES_AD = { yuzbir: 'okey yuzbir tas istaka', batak: 'kagit iskambil koz ihale', pisti: 'kagit iskambil vale', tavla: 'zar pul backgammon', tombala: 'bingo cinko', satranc: 'chess sah mat', dama: 'checkers', sudoku: 'sayi bulmaca', penalti: 'futbol sut kaleci', kapak: 'gazoz futbol misket fiske', lingo: 'wordle kelime harf', kelimeislem: 'kelime matematik sayi', kapis: 'acik artirma kadro futbol', soyleme: 'tabu yasak kelime', sucortagi: 'vampir koylu hirsiz mafya', kimfarkli: 'imposter kelime', ajansensin: 'imposter casus kelime', yarisma: 'bilgi soru quiz', pasaparolla: 'passaparola harf cemberi bilgi', gece: 'ucak aviator carpan', irtifa: 'ucak aviator carpan', dovus: 'street fighter kavga', kafatopu: 'futbol', cepbalik: 'balik yilan', kacaklastik: 'kosu yaris engel', ucankafa: 'flappy bird', sapan: 'angry birds kutu', parca: 'tetris blok patlatma', teker: 'suika karpuz birlestirme', lig: 'futbol takim transfer menajer' };
export const sade = (s) => String(s).toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
/** liste: [{id, ad}] → eşleşen id'ler: adı öyle başlayan, içindeki kelime öyle başlayan, adında geçen, başka adı uyan. */
export function ara(liste, soz) {
  const q = sade(soz); if (!q) return liste.map((x) => x.id);
  const puan = ({ id, ad }) => { const a = sade(ad); return a.startsWith(q) ? 0 : a.includes(` ${q}`) ? 1 : a.includes(q) ? 2 : ` ${ES_AD[id] ?? ''}`.includes(` ${q}`) ? 3 : 9; };
  return liste.map((x, i) => ({ id: x.id, p: puan(x), i })).filter((x) => x.p < 9).sort((x, y) => x.p - y.p || x.i - y.i).map((x) => x.id);
}
