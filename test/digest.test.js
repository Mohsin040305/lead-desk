import test from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

test('digest covers the full IST day on a UTC server', () => {
  process.env.TZ = 'UTC'; // behave like Lambda
  const { start, end } = digestWindow(new Date('2026-12-25T09:00:00+05:30'));

  assert.equal(start.toISOString(), '2026-12-23T18:30:00.000Z');
  assert.equal(end.toISOString(), '2026-12-24T18:29:59.999Z');
});