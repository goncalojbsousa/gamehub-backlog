-- Close the Supabase Data API on the tables created before Phase 1.
--
-- Supabase's security advisor flags these 21 tables: RLS is off, so anyone
-- holding the project's anon key can read or change every row through the
-- Data API (PostgREST). Game9K never uses the Data API: the Next.js server
-- reaches the database through Prisma as the table owner ("postgres"), and RLS
-- does not apply to the owner unless FORCE is set (it is not). Enabling RLS
-- without any policy therefore changes nothing for the app and denies every
-- row to anon/authenticated.
--
-- If a client ever needs the Data API, add explicit policies for that table
-- first; do not disable RLS again.

ALTER TABLE "User"                ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VerificationToken"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimitRequest"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimitViolation"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimitBlock"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserGameStatus"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminLog"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ApiToken"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Report"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserLog"             ENABLE ROW LEVEL SECURITY;
-- Prisma's own history table exists on every deployed database, but not in a
-- shadow database that replays these files.
DO $$
BEGIN
    IF to_regclass('public."_prisma_migrations"') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY';
    END IF;
END $$;
ALTER TABLE "GamificationProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "XpLedgerEntry"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilyProfile"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilyLink"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilyInvite"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilyParticipation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilySuggestion"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FamilyDismissal"     ENABLE ROW LEVEL SECURITY;
