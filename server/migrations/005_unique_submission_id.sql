-- Production may already hold duplicates. Keep the leads, but clear the repeated id.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX idx_leads_submission_id ON leads(submission_id);