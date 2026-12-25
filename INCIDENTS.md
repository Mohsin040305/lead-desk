## 1. Late-night leads missing from the morning summary

**How I found it:** Read `server/lib/digest.js` and saw that `end` had a
`+05:30` offset but `start` did not. Wrote a test with TZ=UTC that failed.

**Cause:** Without an offset, `start` used the server's timezone. On a UTC
server (Lambda's default) the window began at 5:30 AM IST, so leads from
12:00 AM to 5:30 AM were skipped. The README and code comment assumed the
server runs on IST.

**Fix:** Added `+05:30` to `start` and corrected the comment.
## 2. "Leads today" drops back to zero
**How I found it:** With AI help, traced the counter in `server/app.js`
and compared it with the README's production notes.

**Cause:** The count was kept in memory, so each Lambda copy had its own
and lost it on shutdown. It also reset by the server's date, not IST.

**Fix:** Count today's leads (IST) from the database.

## 3. Leads list slow to load
**How I found it:** With AI help, found database queries inside a loop in
`GET /api/leads`. Added a test that counts queries.

**Cause:** Two extra queries ran per lead, each a network round trip.

**Fix:** Fetch owner names and note counts in the list query.

## 4. Sales manager could see Accounts leads
**How I found it:** With AI help, compared `access.js` with its own
comment, then checked the other lead routes.

**Cause:** Managers had the same scope as admins. The detail and add-note
routes had no permission check.

**Fix:** Limit managers to their team on all these routes.

**Known risk:** The `x-user-id` header can be faked. This needs real login.

## 5. Notes empty after the migration
**How I found it:** With AI help, checked the `UPDATE` in migration 003.

**Cause:** `WHERE content IS NOT NULL` matched no rows, so nothing was
copied from `body`.

**Fix:** Added migration 004 to copy the text, without editing 003. Updated
the seed script to fill `content`.

## 6. Duplicate leads and thank-you messages
**How I found it:** With AI help, traced `POST /api/leads` and the form.

**Cause:** Nothing stopped the same `submission_id` being saved twice, and
every request sent an email.

**Fix:** Added a unique index (migration 005, which first clears repeated
ids). The email is sent only when a new lead is inserted.

**Limitation:** A failed email is logged but not retried. Duplicate leads
already in the database are not removed.