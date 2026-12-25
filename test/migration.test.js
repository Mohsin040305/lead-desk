import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

test('notes written before migration 003 keep their text', () => {
  const dir = new URL('../server/migrations/', import.meta.url);
  const files = readdirSync(dir).sort();
  const db = new DatabaseSync(':memory:');
  const run = (file) => db.exec(readFileSync(new URL(file, dir), 'utf8'));

  files.filter((f) => f < '003').forEach(run);
  db.exec(`
    INSERT INTO users VALUES (1, 'U', 'u@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'L', 'l@test.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called back');
  `);
  files.filter((f) => f >= '003').forEach(run);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called back');
});