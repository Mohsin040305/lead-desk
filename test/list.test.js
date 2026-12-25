import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('leads list does not run extra queries for each lead', async (t) => {
  const server = await startTestServer();
  t.after(server.close);
  const { db } = server;

  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  for (let i = 1; i <= 20; i++) {
    db.prepare("INSERT INTO leads (id, name, email, message, owner_id) VALUES (?, 'A', 'a@test.example', 'Hi', 1)").run(i);
    db.prepare("INSERT INTO notes (lead_id, author_id, body) VALUES (?, 1, 'x')").run(i);
  }

  let queries = 0;
  const prepare = db.prepare.bind(db);
  db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };

  const res = await server.request('/api/leads', { userId: 1 });

  assert.equal(res.body.length, 20);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(res.body[0].notes_count, 1);
  assert.ok(queries <= 3, `ran ${queries} queries`);
});