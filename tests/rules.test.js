import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBuyer, checkItem, totalThc } from '../site/rules.js';
const T = '2026-12-28', ok = { lot: 'A', coa: 1, d9: 0, mg: 0 };

test('buyer must be 21 with a current ID', () => {
  assert.equal(checkBuyer(null, T).ok, false);
  assert.equal(checkBuyer({ dob: '2005-12-28', expires: '2027-01-01' }, T).ok, true, '21st birthday');
  assert.equal(checkBuyer({ dob: '2005-12-29', expires: '2027-01-01' }, T).ok, false, 'one day short');
  assert.equal(checkBuyer({ dob: '1980-01-01', expires: '2026-12-27' }, T).ok, false, 'expired');
  assert.equal(checkBuyer({ dob: '1980-01-01', expires: T }, T).ok, true, 'expires today');
});
test('THCA counts toward total THC', () => {
  assert.equal(totalThc({ d9: 0.1, thca: 1 }).toFixed(3), '0.977');
  assert.equal(checkItem({ ...ok, d9: 0.2, thca: 22 }).ok, false);
  assert.equal(checkItem({ ...ok, d9: 0.3 }).ok, true, 'at the limit');
});
test('lab report, lot, recall and delta-8 stop a sale', () => {
  assert.equal(checkItem(ok).ok, true);
  for (const bad of [{ coa: 0 }, { lot: '' }, { recalled: 1 }, { d8: 1 }]) assert.equal(checkItem({ ...ok, ...bad }).ok, false);
});
test('an expired lab report stops a sale', () => {
  assert.equal(checkItem({ ...ok, exp: '2026-12-27' }, true, T).ok, false);
  assert.equal(checkItem({ ...ok, exp: T }, true, T).ok, true, 'last day');
});
test('federal limit stops or warns, as the owner sets', () => {
  assert.equal(checkItem({ ...ok, mg: 100 }).ok, false);
  const r = checkItem({ ...ok, mg: 100 }, false);
  assert.equal(r.ok, true); assert.equal(r.warn.length, 1);
  assert.equal(checkItem({ ...ok, mg: 0.4 }).ok, true);
});
