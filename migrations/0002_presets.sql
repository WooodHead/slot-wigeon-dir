CREATE TABLE budget_presets (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  hosts INTEGER NOT NULL,
  bookings_per_month INTEGER NOT NULL,
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('annual', 'monthly')),
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX presets_by_account ON budget_presets(account_id, updated_at DESC);
