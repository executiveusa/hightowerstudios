import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkName } from '../site/names.js';
const data = { words: { air: 1174, ac: 859, bayou: 6 } };

test('counts shared words and finds the one that is yours', () => {
  const r = checkName('Delgado Air & A/C, LLC', data);
  assert.deepEqual(r.rows.map(x => [x.word, x.count]), [['air', 1174], ['ac', 859], ['delgado', 0]]);
  assert.deepEqual(r.own, ['delgado']);
});
test('a name made only of shared words has nothing of its own', () => assert.deepEqual(checkName('Bayou Air', data).own, []));
test('initials and legal words leave nothing to check', () => assert.equal(checkName('J & R LLC', data).rows.length, 0));
test('the numbers printed on the page match the data', () => {
  const d = JSON.parse(readFileSync(new URL('../site/names.json', import.meta.url))), html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(d.total.toLocaleString('en-US')) && html.includes(d.airOrAc.toLocaleString('en-US')) && html.includes(Math.round(d.airOrAc / d.total * 100) + '%'));
});
