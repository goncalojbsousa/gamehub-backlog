-- Launchpad, phase 1: a studio plans the next version of a game that is already
-- on Game9K, the team reviews the plan, players follow it, and each milestone is
-- accepted only with proof. No player money is taken and no payment is stored:
-- "amountVnd" in RoundSupport is an answer to "how much would you give?".
-- Reached only through the server (Prisma); RLS is on with no policies.

CREATE TABLE "VersionRound" (
    "id"           UUID          NOT NULL DEFAULT gen_random_uuid(),
    "studioId"     UUID          NOT NULL,
    "gameSlug"     VARCHAR(64)   NOT NULL,
    "createdById"  UUID,
    "version"      VARCHAR(20)   NOT NULL,
    "title"        VARCHAR(80)   NOT NULL,
    "goals"        VARCHAR(1500) NOT NULL,
    "budgetVnd"    BIGINT        NOT NULL,
    "budgetUse"    VARCHAR(1000) NOT NULL,
    "risks"        VARCHAR(1000) NOT NULL,
    "status"       VARCHAR(10)   NOT NULL DEFAULT 'REVIEW',
    "funding"      VARCHAR(8),                -- who pays, agreed off the site when work starts
    "reviewNote"   VARCHAR(1000),             -- team → studio, never shown to players
    "closingNote"  VARCHAR(1000),             -- studio → players, when an open plan stops
    "reviewedById" UUID,
    "submittedAt"  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "openedAt"     TIMESTAMPTZ,               -- set once: players have seen this plan
    "closedAt"     TIMESTAMPTZ,
    "updatedAt"    TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "VersionRound_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "VersionRound_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VersionRound_gameSlug_fkey" FOREIGN KEY ("gameSlug") REFERENCES "CatalogGame"("slug") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VersionRound_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VersionRound_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VersionRound_status_check" CHECK ("status" IN ('REVIEW', 'CHANGES', 'OPEN', 'BUILDING', 'DELIVERED', 'CANCELLED', 'REJECTED')),
    CONSTRAINT "VersionRound_funding_check" CHECK ("funding" IS NULL OR "funding" IN ('SELF', 'GAME9K', 'SPONSOR')),
    CONSTRAINT "VersionRound_budget_check" CHECK ("budgetVnd" BETWEEN 1000000 AND 5000000000),
    CONSTRAINT "VersionRound_opened_check" CHECK ("status" NOT IN ('OPEN', 'BUILDING', 'DELIVERED') OR "openedAt" IS NOT NULL),
    CONSTRAINT "VersionRound_started_check" CHECK ("status" NOT IN ('BUILDING', 'DELIVERED') OR "funding" IS NOT NULL),
    -- A plan players have seen cannot stop without telling them why.
    CONSTRAINT "VersionRound_stopped_check" CHECK ("status" <> 'CANCELLED' OR "openedAt" IS NULL OR char_length(btrim(coalesce("closingNote", ''))) >= 20)
);
-- One version at a time: the next one waits until this one is delivered or closed.
CREATE UNIQUE INDEX "VersionRound_one_active" ON "VersionRound"("gameSlug") WHERE "status" IN ('REVIEW', 'CHANGES', 'OPEN', 'BUILDING');
CREATE INDEX "idx_version_round_game" ON "VersionRound"("gameSlug", "submittedAt" DESC);
CREATE INDEX "idx_version_round_studio" ON "VersionRound"("studioId", "submittedAt" DESC);
CREATE INDEX "idx_version_round_queue" ON "VersionRound"("status", "submittedAt");
CREATE INDEX "idx_version_round_creator" ON "VersionRound"("createdById");
CREATE INDEX "idx_version_round_reviewer" ON "VersionRound"("reviewedById");

CREATE TABLE "RoundMilestone" (
    "id"          UUID         NOT NULL DEFAULT gen_random_uuid(),
    "roundId"     UUID         NOT NULL,
    "position"    SMALLINT     NOT NULL,
    "deliverable" VARCHAR(300) NOT NULL,
    "percent"     SMALLINT     NOT NULL,
    "dueOn"       DATE         NOT NULL,
    "status"      VARCHAR(9)   NOT NULL DEFAULT 'PLANNED',
    "evidenceUrl" VARCHAR(500),
    "report"      VARCHAR(1000),             -- studio → players: what was done
    "reviewNote"  VARCHAR(1000),             -- team → studio, when more is needed
    "submittedAt" TIMESTAMPTZ,
    "acceptedAt"  TIMESTAMPTZ,

    CONSTRAINT "RoundMilestone_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "RoundMilestone_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "VersionRound"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoundMilestone_position_key" UNIQUE ("roundId", "position"),
    CONSTRAINT "RoundMilestone_position_check" CHECK ("position" BETWEEN 1 AND 5),
    CONSTRAINT "RoundMilestone_percent_check" CHECK ("percent" BETWEEN 5 AND 100),
    CONSTRAINT "RoundMilestone_status_check" CHECK ("status" IN ('PLANNED', 'SUBMITTED', 'CHANGES', 'ACCEPTED')),
    CONSTRAINT "RoundMilestone_evidence_check" CHECK ("evidenceUrl" IS NULL OR "evidenceUrl" ~ '^https://'),
    -- Never accepted on a promise: there is something to open and a date.
    CONSTRAINT "RoundMilestone_proof_check" CHECK ("status" IN ('PLANNED', 'CHANGES') OR ("evidenceUrl" IS NOT NULL AND "report" IS NOT NULL)),
    CONSTRAINT "RoundMilestone_accepted_check" CHECK (("status" = 'ACCEPTED') = ("acceptedAt" IS NOT NULL))
);

CREATE TABLE "RoundSupport" (
    "roundId"   UUID        NOT NULL,
    "userId"    UUID        NOT NULL,
    "amountVnd" INTEGER     NOT NULL DEFAULT 0,
    "wantsTest" BOOLEAN     NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "RoundSupport_pkey" PRIMARY KEY ("roundId", "userId"),
    CONSTRAINT "RoundSupport_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "VersionRound"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoundSupport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoundSupport_amount_check" CHECK ("amountVnd" IN (0, 50000, 100000, 200000, 500000))
);
CREATE INDEX "idx_round_support_user" ON "RoundSupport"("userId");

ALTER TABLE "VersionRound" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RoundMilestone" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RoundSupport" ENABLE ROW LEVEL SECURITY;
