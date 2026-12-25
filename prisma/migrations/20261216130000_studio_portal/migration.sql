-- E1 (spec 04): studio portal. Studios open with an admin-made invite code
-- (only its SHA-256 is stored), members are signed-in adults, and each game a
-- studio sends goes through SUBMITTED → IN_QA → APPROVED | CHANGES | REJECTED.
-- Reached only through the server (Prisma); RLS is on with no policies.

CREATE TABLE "Studio" (
    "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
    "name"         VARCHAR(60)  NOT NULL,
    "contactEmail" VARCHAR(255) NOT NULL,
    "status"       VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE',
    "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "Studio_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Studio_status_check" CHECK ("status" IN ('ACTIVE', 'SUSPENDED')),
    CONSTRAINT "Studio_name_check" CHECK (char_length(btrim("name")) BETWEEN 2 AND 60)
);

CREATE TABLE "StudioMember" (
    "studioId" UUID        NOT NULL,
    "userId"   UUID        NOT NULL,
    "role"     VARCHAR(6)  NOT NULL DEFAULT 'MEMBER',
    "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "StudioMember_pkey" PRIMARY KEY ("studioId", "userId"),
    CONSTRAINT "StudioMember_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioMember_role_check" CHECK ("role" IN ('OWNER', 'MEMBER'))
);
CREATE INDEX "idx_studio_member_user" ON "StudioMember"("userId");

CREATE TABLE "StudioInvite" (
    "id"          UUID        NOT NULL DEFAULT gen_random_uuid(),
    "codeHash"    CHAR(64)    NOT NULL,
    "note"        VARCHAR(80) NOT NULL DEFAULT '',
    "createdById" UUID,
    "expiresAt"   TIMESTAMPTZ NOT NULL,
    "usedAt"      TIMESTAMPTZ,
    "studioId"    UUID,
    "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "StudioInvite_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "StudioInvite_codeHash_key" UNIQUE ("codeHash"),
    CONSTRAINT "StudioInvite_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "StudioInvite_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "StudioInvite_used_check" CHECK ("usedAt" IS NOT NULL OR "studioId" IS NULL)
);
CREATE INDEX "idx_studio_invite_creator" ON "StudioInvite"("createdById");
CREATE INDEX "idx_studio_invite_studio" ON "StudioInvite"("studioId");

CREATE TABLE "GameSubmission" (
    "id"            UUID         NOT NULL DEFAULT gen_random_uuid(),
    "studioId"      UUID         NOT NULL,
    "submittedById" UUID,
    "title"         VARCHAR(80)  NOT NULL,
    "playUrl"       VARCHAR(500) NOT NULL,
    "category"      VARCHAR(20)  NOT NULL,
    "description"   VARCHAR(500) NOT NULL,
    "ageRating"     VARCHAR(4)   NOT NULL DEFAULT 'ALL',
    "primarySkill"  VARCHAR(12),
    "orientation"   VARCHAR(10)  NOT NULL DEFAULT 'BOTH',
    "usesSdk"       BOOLEAN      NOT NULL DEFAULT false,
    "gates"         JSONB        NOT NULL DEFAULT '{}',
    "status"        VARCHAR(10)  NOT NULL DEFAULT 'SUBMITTED',
    "reviewerNote"  VARCHAR(1000),
    "reviewedById"  UUID,
    "resubmitCount" SMALLINT     NOT NULL DEFAULT 0,
    "rejectedCount" SMALLINT     NOT NULL DEFAULT 0,
    "submittedAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "reviewedAt"    TIMESTAMPTZ,
    "updatedAt"     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "GameSubmission_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameSubmission_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameSubmission_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameSubmission_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameSubmission_status_check" CHECK ("status" IN ('SUBMITTED', 'IN_QA', 'APPROVED', 'CHANGES', 'REJECTED')),
    CONSTRAINT "GameSubmission_age_check" CHECK ("ageRating" IN ('ALL', '12+', '16+', '18+')),
    CONSTRAINT "GameSubmission_orientation_check" CHECK ("orientation" IN ('PORTRAIT', 'LANDSCAPE', 'BOTH')),
    CONSTRAINT "GameSubmission_url_check" CHECK ("playUrl" LIKE 'https://%'),
    CONSTRAINT "GameSubmission_category_check" CHECK ("category" <> 'cards'),
    -- CHANGES and REJECTED always carry a written note the studio can read.
    CONSTRAINT "GameSubmission_note_check" CHECK ("status" NOT IN ('CHANGES', 'REJECTED') OR char_length(btrim(coalesce("reviewerNote", ''))) > 0),
    -- One resubmission after a rejection, so at most two rejections.
    CONSTRAINT "GameSubmission_rejected_check" CHECK ("rejectedCount" BETWEEN 0 AND 2)
);
CREATE INDEX "idx_game_submission_studio" ON "GameSubmission"("studioId", "submittedAt" DESC);
CREATE INDEX "idx_game_submission_queue" ON "GameSubmission"("status", "submittedAt");
CREATE INDEX "idx_game_submission_submitter" ON "GameSubmission"("submittedById");
CREATE INDEX "idx_game_submission_reviewer" ON "GameSubmission"("reviewedById");

ALTER TABLE "Studio"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudioMember"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudioInvite"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameSubmission" ENABLE ROW LEVEL SECURITY;
