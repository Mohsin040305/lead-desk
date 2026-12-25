import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is counted from the database, for the IST day', async (t) => {
  process.env.TZ = 'UTC';
  const server = await startTestServer({ clock: () => new Date('2026-12-25T10:00:00+05:30') });
  t.after(server.close);

  // Saved directly, as if another copy of the API had handled them.
  const insert = server.db.prepare(
    "INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@test.example', 'Hi', ?)",
  );
  insert.run('2026-12-24T20:30:00.000Z'); // 2:00 AM IST today
  insert.run('2026-12-24T17:30:00.000Z'); // 11:00 PM IST yesterday

  const res = await server.request('/api/stats');
  assert.equal(res.body.leadsToday, 1);
});