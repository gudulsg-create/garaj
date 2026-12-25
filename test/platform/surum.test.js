import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { yeniMi } from '../../src/platform/surum.js';

test('sürüm karşılaştırması sayıyla yapılır', () => { assert.ok(yeniMi('7.6.10', '7.6.9')); assert.ok(yeniMi('8.0.0', '7.9.9')); assert.ok(!yeniMi('7.6.2', '7.6.2')); assert.ok(!yeniMi('7.6.1', '7.6.2')); });
test('surum.json, sayfa ve package.json aynı sürümü söyler', () => { const s = JSON.parse(readFileSync('surum.json', 'utf8')).surum; assert.equal(s, JSON.parse(readFileSync('package.json', 'utf8')).version); assert.ok(readFileSync('index.html', 'utf8').includes(`Garaj ${s}`)); });
