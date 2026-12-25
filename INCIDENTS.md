# Incidents

## Setup
`npm test` failed on current Node because of `node --test test/`.
Changed the script to `node --test`.

## 1. Late-night leads missing from the morning summary
**How I found it:** Read `server/lib/digest.js`: `end` had a `+05:30`
offset but `start` did not. Added a test with TZ=UTC.

**Cause:** `start` used the server's timezone. On a UTC server (Lambda's
default) the window began at 5:30 AM IST, skipping earlier leads.

**Fix:** Added `+05:30` to `start` and corrected the comment.