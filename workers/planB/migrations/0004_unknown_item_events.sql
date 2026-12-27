-- Preserve the resolution history of unknown conversation candidates.
-- This migration adds audit history only; it does not delete or renumber candidate IDs.
-- Audit trail for resolving unknown conversation candidates.
CREATE TABLE IF NOT EXISTS unknown_item_events (
  id TEXT PRIMARY KEY,
  pending_item_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('routed', 'out_of_scope', 'reviewed')),
  from_domain TEXT NOT NULL DEFAULT 'unknown',
  to_domain TEXT,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_unknown_item_events_item
  ON unknown_item_events (pending_item_id, created_at);
