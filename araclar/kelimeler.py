"""Garaj — kelime listesini üretir (src/masa/kelimeler.js). Seyrek çalışır, çıktısı depoda durur.

Kaynak: zemberek-python 0.2.3 paketindeki lexicon.csv (Apache 2.0).
Kullanım: python3 araclar/kelimeler.py lexicon.csv > src/masa/kelimeler.js
Özel adlar, kısaltmalar ve birleşik okunuş kayıtları alınmaz; â, î, û sade harfe çevrilir. 3-9 harfliler kalır.
"""
import csv
import sys

HARF = set('abcçdefgğhıijklmnoöprsştuüvyz')
SADE = str.maketrans('âîû', 'aiu')
TUR = {'Noun', 'Adj', 'Verb', 'Adv', 'Pron', 'Num', 'Conj', 'Postp', 'Interj', 'Det'}
KABA = {'sıçmak', 'sikmek', 'sik', 'siktir', 'göt', 'götlek', 'amcık', 'yarak', 'yarrak', 'orospu', 'piç', 'ibne', 'kahpe', 'kaltak', 'fahişe', 'puşt', 'pezevenk', 'gavat', 'taşak', 'daşak', 'dalyarak', 'osuruk', 'zenci', 'dürzü', 'godoş', 'sikiş', 'sikici', 'sikişmek', 'dallama', 'oğlancı', 'kerhane'}

kelime = {n: set() for n in range(3, 10)}
with open(sys.argv[1], encoding='utf8') as f:
    for r in csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
        if len(r) < 9 or r[3] not in TUR or r[4] in ('Prop', 'Abbrv') or 'Dummy' in r[8] or 'Ext' in r[8].split():
            continue
        x = r[1].translate(SADE)
        if len(x) in kelime and not set(x) - HARF and x not in KABA:
            kelime[len(x)].add(x)

print('// Garaj — Türkçe kelime listesi (3–9 harf). araclar/kelimeler.py üretir, elle değiştirme.')
print('// Kaynak: Zemberek sözlüğü, Apache 2.0 (github.com/ahmetaa/zemberek-nlp). Her kelime: öncekiyle ortak harf sayısı + kalan harfler.')
print('export const SIKI = {')
for n, l in kelime.items():
    once, s = '', ''
    for x in sorted(l):
        k = 0
        while k < len(once) and once[k] == x[k]:
            k += 1
        s += f'{k}{x[k:]}'
        once = x
    print(f"  {n}: '{s}',")
    print(n, len(l), file=sys.stderr)
print('};')
