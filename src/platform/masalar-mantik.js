// Garaj — süren oyunların sırası (saf).
/** l: [{sira: sıra bende mi, bot, z: açılış anı}] → sırası bende olan kişi maçları, öteki kişi maçları, bot oyunları; her birinde yeni olan önde. */
export const surenSirasi = (l) => { const g = (x) => (x.bot ? 2 : x.sira ? 0 : 1); return [...l].sort((a, b) => g(a) - g(b) || b.z - a.z); };
