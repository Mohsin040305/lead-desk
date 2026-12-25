-- 003 copied nothing because of its WHERE clause. Copy the missing note text.
UPDATE notes SET content = body WHERE content IS NULL;