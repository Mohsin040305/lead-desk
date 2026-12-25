import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice creates one lead and one email', async (t) => {
  const server = await startTestServer();
  t.after(server.close);
  const body = { name: 'A', email: 'a@test.example', message: 'Hi', submission_id: 'abc' };
  const send = () => server.request('/api/leads', { method: 'POST', body });

  const [first, second] = await Promise.all([send(), send()]);

  const count = (table) => server.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
  assert.equal(count('leads'), 1);
  assert.equal(count('outbox'), 1);
  assert.equal(first.body.id, second.body.id);
});