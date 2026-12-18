// Classes Lona dans la vue Catégorie : sexe, format et tranche FFC par code `LONA:…`.
// Code extrait de index.html (pas recopié). Usage : node --test tests/lona-category.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function block(start, endMark) {
  const i = src.indexOf(start);
  if (i < 0) throw new Error('marqueur introuvable : ' + start);
  const j = src.indexOf(endMark, i);
  if (j < 0) throw new Error('fin de bloc introuvable pour : ' + start);
  return src.slice(i, j + endMark.length);
}
const H = new Function(
  'let codeSex = null, codeFormat = null;\nlet lonaCls = new Map();\n' +
  block('function lonaTkOf(code) {', '\n  }\n') + '\n' +
  block('function codeSexOf(code) {', '\n  }\n') + '\n' +
  block('function fmtOfCode(code) {', '\n  }\n') + '\n' +
  'return { lonaTkOf, codeSexOf, fmtOfCode, __set: (m, sx, fm) => { lonaCls = m; codeSex = sx; codeFormat = fm; } };'
)();

const map = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'stats', 'categories-2026.json'), 'utf8'));
const lona = new Map();
for (const c of Object.values(map.lona.classes)) lona.set(c.code, { sex: c.sex, format: c.format, tk: c.ffcTranche || null });

test('classe Lona « G de 2019 » : garçon, 20″, tranche gU9', () => {
  H.__set(lona, new Map(), new Map());
  assert.equal(H.codeSexOf('LONA:M2019'), 'M');
  assert.equal(H.fmtOfCode('LONA:M2019'), '20p');
  assert.equal(H.lonaTkOf('LONA:M2019'), 'gU9');
  assert.equal(H.codeSexOf('LONA:F2018-2019'), 'F');
  assert.equal(H.lonaTkOf('LONA:F2018-2019'), 'fU9');
});

test('classes Lona sans tranche unique : pas de tranche de repli (Novice, mixte, multi-tranches)', () => {
  H.__set(lona, new Map(), new Map());
  assert.equal(H.lonaTkOf('LONA:M2016-2017#1'), null); // U11 Garçon Novice
  assert.equal(H.lonaTkOf('LONA:X2018-2021'), null);   // U7 et U9 mixte
  assert.equal(H.codeSexOf('LONA:X2018-2021'), null);  // sexe indéterminé : jamais mélangé
});

test('classe Lona cruiser : format cruiser', () => {
  H.__set(lona, new Map(), new Map());
  assert.equal(H.fmtOfCode('LONA:M2010-2011:CR'), 'cruiser');
});

test('un code Sqorz n\'est pas affecté, et sans categories-2026.json Lona est ignoré', () => {
  H.__set(new Map(), new Map([['U9GR', 'M']]), new Map([['U9GR', '20p']]));
  assert.equal(H.codeSexOf('U9GR'), 'M');
  assert.equal(H.codeSexOf('LONA:M2019'), null);
  assert.equal(H.lonaTkOf('LONA:M2019'), null);
  assert.equal(H.fmtOfCode('LONA:M2019'), '20p');
});
