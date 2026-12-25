import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot reach accounts leads', async (t) => {
  const server = await startTestServer();
  t.after(server.close);
  addUser(server.db, { id: 1, role: 'manager', team: 'sales' });
  server.db.exec(`INSERT INTO leads (id, name, email, message, team) VALUES
    (1, 'S', 's@test.example', 'Hi', 'sales'),
    (2, 'A', 'a@test.example', 'Hi', 'accounts')`);

  const list = await server.request('/api/leads', { userId: 1 });
  assert.deepEqual(list.body.map((l) => l.id), [1]);

  const detail = await server.request('/api/leads/2', { userId: 1 });
  assert.equal(detail.status, 404);

  const note = await server.request('/api/leads/2/notes', { method: 'POST', userId: 1, body: { text: 'x' } });
  assert.equal(note.status, 404);
});