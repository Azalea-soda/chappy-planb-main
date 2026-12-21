-- Add soft-delete timestamps to the three formal memory tables.
-- Apply once to the intended Plan-B D1 only after separate explicit approval.
-- Existing IDs, content, status, and provenance rows are left unchanged.
ALTER TABLE mother_memories ADD COLUMN deleted_at TEXT;
ALTER TABLE chappy_profile ADD COLUMN deleted_at TEXT;
ALTER TABLE fixed_rules ADD COLUMN deleted_at TEXT;
