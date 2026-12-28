import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../api/lead.js';

const req = body => new Request('http://x/api/lead', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const good = { name: 'Ana', reach: 'ana@example.com', msg: 'Quotes' };

test('saves a lead, then sends the notice', async () => {
  const saved = [], told = [];
  const res = await handle(req(good), async (p, t) => saved.push([p, JSON.parse(t)]), async l => told.push(l));
  assert.equal(res.status, 200);
  assert.match(saved[0][0], /^leads\/\d{4}-\d\d-\d\d\//);
  assert.equal(saved[0][1].name, 'Ana');
  assert.equal(told.length, 1);
});
test('a lead that is not saved is never reported as sent', async () => {
  const res = await handle(req(good), async () => { throw new Error('down'); });
  assert.equal(res.status, 503);
});
test('a failed notice does not lose a saved lead', async () => {
  const res = await handle(req(good), async () => {}, async () => { throw new Error('down'); });
  assert.equal(res.status, 200);
});
test('rejects missing contact details and bad input', async () => {
  const never = async () => assert.fail('must not save');
  assert.equal((await handle(req({ name: 'Ana' }), never)).status, 400);
  assert.equal((await handle(req('nope'), never)).status, 400);
  assert.equal((await handle(req('x'.repeat(9000)), never)).status, 413);
});
test('drops spam without saving', async () => {
  const res = await handle(req({ ...good, site2: 'http://spam' }), async () => assert.fail('must not save'));
  assert.equal(res.status, 200);
});
