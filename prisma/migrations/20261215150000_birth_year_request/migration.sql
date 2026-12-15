-- D3: a minor asking to become an adult waits for an admin (spec 02 §D3).
ALTER TABLE "User" ADD COLUMN "birthYearRequested" SMALLINT;
ALTER TABLE "User" ADD COLUMN "birthYearRequestedAt" TIMESTAMPTZ;
CREATE INDEX "idx_user_birth_year_requested" ON "User" ("birthYearRequestedAt") WHERE "birthYearRequested" IS NOT NULL;

-- Unindexed foreign keys reported by the Supabase advisor.
CREATE INDEX IF NOT EXISTS "idx_account_user" ON "Account" ("userId");
CREATE INDEX IF NOT EXISTS "idx_report_moderator" ON "Report" ("moderatorId");
