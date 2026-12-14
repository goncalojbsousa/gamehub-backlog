-- Round 38: XP/HP ("gamification") + the family (parent) view.
--
-- Everything here is additive and opt-in. No existing table changes, and no
-- existing row is touched: a user who never opens /gamification simply has no
-- GamificationProfile, and a user who never opts in to the family view has no
-- FamilyProfile. That is deliberate - the feature is inert until used.
--
-- Design notes (docs/gamification-xp-hp.md):
--   * XP is an append-only ledger (XpLedgerEntry). GamificationProfile carries a
--     denormalised totalXp for reads; it can always be rebuilt by summing the
--     ledger. The ledger's unique idempotencyKey is what makes a retry or a
--     double-click a no-op.
--   * HP is a soft budget: it regenerates over time, floors at 0, and never
--     blocks browsing, editing the list or reviewing.
--   * Family participation is NOT completion: one point per game per UTC day,
--     capped at 10/day in code, kept in its own table so it can be deleted
--     wholesale when the player opts out.

-- Per-user XP/HP/streak snapshot --------------------------------------------
CREATE TABLE IF NOT EXISTS "GamificationProfile" (
  "userId"        UUID        NOT NULL,
  "totalXp"       INTEGER     NOT NULL DEFAULT 0,
  "hp"            INTEGER     NOT NULL DEFAULT 5,
  "hpUpdatedAt"   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastActiveDay" DATE,
  "currentStreak" INTEGER     NOT NULL DEFAULT 0,
  "longestStreak" INTEGER     NOT NULL DEFAULT 0,
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GamificationProfile_pkey" PRIMARY KEY ("userId"),
  CONSTRAINT "GamificationProfile_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Append-only XP ledger ------------------------------------------------------
CREATE TABLE IF NOT EXISTS "XpLedgerEntry" (
  "id"             SERIAL       NOT NULL,
  "userId"         UUID         NOT NULL,
  "eventType"      VARCHAR(40)  NOT NULL,
  "xp"             INTEGER      NOT NULL,
  "source"         "GameSource",
  "gameId"         INTEGER,
  "playComboId"    VARCHAR(64),
  "utcDay"         DATE         NOT NULL,
  "idempotencyKey" VARCHAR(200) NOT NULL,
  "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XpLedgerEntry_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "XpLedgerEntry_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "XpLedgerEntry_idempotencyKey_key"
  ON "XpLedgerEntry" ("idempotencyKey");
CREATE INDEX IF NOT EXISTS "idx_xp_ledger_user_created"
  ON "XpLedgerEntry" ("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "idx_xp_ledger_user_day"
  ON "XpLedgerEntry" ("userId", "utcDay");
CREATE INDEX IF NOT EXISTS "idx_xp_ledger_user_event_day"
  ON "XpLedgerEntry" ("userId", "eventType", "utcDay");

-- Family (parent) opt-in -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "FamilyProfile" (
  "userId"    UUID        NOT NULL,
  "epoch"     INTEGER     NOT NULL DEFAULT 1,
  "optedInAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "consent"   VARCHAR(20) NOT NULL DEFAULT 'v1',
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilyProfile_pkey" PRIMARY KEY ("userId"),
  CONSTRAINT "FamilyProfile_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "FamilyLink" (
  "id"             UUID        NOT NULL DEFAULT uuid_generate_v4(),
  "playerId"       UUID        NOT NULL,
  "parentId"       UUID        NOT NULL,
  "playerNickname" VARCHAR(40) NOT NULL,
  "parentNickname" VARCHAR(40) NOT NULL,
  "sharePaused"    BOOLEAN     NOT NULL DEFAULT false,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilyLink_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FamilyLink_playerId_parentId_key"
  ON "FamilyLink" ("playerId", "parentId");
CREATE INDEX IF NOT EXISTS "idx_family_link_parent" ON "FamilyLink" ("parentId");
CREATE INDEX IF NOT EXISTS "idx_family_link_player" ON "FamilyLink" ("playerId");

-- A self-relation is not used: the endpoints already know the actor, so the
-- invite only stores *who issued it*, not a second FK to User.
CREATE TABLE IF NOT EXISTS "FamilyInvite" (
  "id"             UUID        NOT NULL DEFAULT uuid_generate_v4(),
  "codeHash"       VARCHAR(64) NOT NULL,
  "issuedById"     UUID        NOT NULL,
  "issuerRole"     VARCHAR(10) NOT NULL,
  "issuerNickname" VARCHAR(40) NOT NULL,
  "expiresAt"      TIMESTAMPTZ NOT NULL,
  "usedAt"         TIMESTAMPTZ,
  "usedById"       UUID,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilyInvite_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FamilyInvite_codeHash_key"
  ON "FamilyInvite" ("codeHash");
CREATE INDEX IF NOT EXISTS "idx_family_invite_issuer" ON "FamilyInvite" ("issuedById");

CREATE TABLE IF NOT EXISTS "FamilyParticipation" (
  "id"          SERIAL      NOT NULL,
  "userId"      UUID        NOT NULL,
  "playComboId" VARCHAR(64) NOT NULL,
  "utcDay"      DATE        NOT NULL,
  "points"      INTEGER     NOT NULL DEFAULT 1,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilyParticipation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FamilyParticipation_userId_playComboId_utcDay_key"
  ON "FamilyParticipation" ("userId", "playComboId", "utcDay");
CREATE INDEX IF NOT EXISTS "idx_family_participation_user_day"
  ON "FamilyParticipation" ("userId", "utcDay");

CREATE TABLE IF NOT EXISTS "FamilySuggestion" (
  "id"          UUID        NOT NULL DEFAULT uuid_generate_v4(),
  "linkId"      UUID        NOT NULL,
  "parentId"    UUID        NOT NULL,
  "playerId"    UUID        NOT NULL,
  "source"      "GameSource" NOT NULL DEFAULT 'PLAYCOMBO',
  "gameId"      INTEGER,
  "playComboId" VARCHAR(64),
  "tone"        VARCHAR(10) NOT NULL DEFAULT 'gentle',
  "state"       VARCHAR(10) NOT NULL DEFAULT 'PENDING',
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilySuggestion_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "FamilySuggestion_linkId_fkey"
    FOREIGN KEY ("linkId") REFERENCES "FamilyLink"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "idx_family_suggestion_player_state"
  ON "FamilySuggestion" ("playerId", "state");
CREATE INDEX IF NOT EXISTS "idx_family_suggestion_link" ON "FamilySuggestion" ("linkId");

CREATE TABLE IF NOT EXISTS "FamilyDismissal" (
  "id"          SERIAL        NOT NULL,
  "playerId"    UUID          NOT NULL,
  "source"      "GameSource"  NOT NULL DEFAULT 'PLAYCOMBO',
  "gameId"      INTEGER,
  "playComboId" VARCHAR(64),
  "createdAt"   TIMESTAMPTZ   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FamilyDismissal_pkey" PRIMARY KEY ("id")
);

-- IGDB rows are unique by (playerId, gameId) ...
-- Both are partial: an IGDB dismissal has a NULL playComboId and an arcade one a
-- NULL gameId, so a plain composite unique would let the same game be dismissed
-- twice (Postgres treats NULLs as distinct in a unique index).
CREATE UNIQUE INDEX IF NOT EXISTS "FamilyDismissal_playerId_gameId_key"
  ON "FamilyDismissal" ("playerId", "gameId")
  WHERE "gameId" IS NOT NULL;
-- Same pattern as UserGameStatus's `uq_user_playcombo_status`.
CREATE UNIQUE INDEX IF NOT EXISTS "uq_family_dismissal_playcombo"
  ON "FamilyDismissal" ("playerId", "playComboId")
  WHERE "playComboId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_family_dismissal_player_playcombo"
  ON "FamilyDismissal" ("playerId", "playComboId");
