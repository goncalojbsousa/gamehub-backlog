-- Round 43 added FamilyInvite.code to schema.prisma (the issuer re-opens the
-- same live code + QR for 24 h) without a migration file, so a database built
-- from these migrations lacked the column. IF NOT EXISTS keeps this a no-op on
-- databases where the column was added by hand.
ALTER TABLE "FamilyInvite" ADD COLUMN IF NOT EXISTS "code" VARCHAR(8);
