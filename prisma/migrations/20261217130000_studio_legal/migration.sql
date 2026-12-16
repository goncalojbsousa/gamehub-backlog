-- Studio terms, rights declarations and copyright claims.
--  * A studio signs the current terms and a rights declaration with every
--    version of a game it sends; each signature is kept as its own row.
--  * Open-source games carry their licence and source link into the arcade.
--  * A studio can withdraw a game at any time (status WITHDRAWN).
--  * Rights holders can claim any game (Decree 17/2023, Art. 111 and 114):
--    hidden within 72 hours, 10 working days to object, restored within
--    72 hours of a valid objection.
-- Reached only through the server (Prisma); RLS is on with no policies.

ALTER TABLE "GameSubmission"
    DROP CONSTRAINT "GameSubmission_status_check",
    ADD CONSTRAINT "GameSubmission_status_check" CHECK ("status" IN ('SUBMITTED', 'IN_QA', 'APPROVED', 'CHANGES', 'REJECTED', 'WITHDRAWN')),
    DROP CONSTRAINT "GameSubmission_category_check",
    ADD CONSTRAINT "GameSubmission_category_check" CHECK ("category" NOT IN ('cards', 'mahjong'));

ALTER TABLE "CatalogGame"
    ADD COLUMN "licence"   VARCHAR(40),
    ADD COLUMN "sourceUrl" VARCHAR(500),
    DROP CONSTRAINT "CatalogGame_category_check",
    ADD CONSTRAINT "CatalogGame_category_check" CHECK ("category" NOT IN ('cards', 'mahjong')),
    ADD CONSTRAINT "CatalogGame_source_check" CHECK ("sourceUrl" IS NULL OR "sourceUrl" LIKE 'https://%'),
    ADD CONSTRAINT "CatalogGame_licence_check" CHECK ("licence" IS NULL OR "sourceUrl" IS NOT NULL);

-- One row per signature, never updated: proof of what was declared, by whom and when.
CREATE TABLE "SubmissionDeclaration" (
    "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
    "submissionId" UUID,
    "studioId"     UUID,
    "userId"       UUID,
    "gameTitle"    VARCHAR(80)  NOT NULL,
    "playUrl"      VARCHAR(500) NOT NULL,
    "termsVersion" VARCHAR(10)  NOT NULL,
    "signerName"   VARCHAR(120) NOT NULL,
    "declaration"  JSONB        NOT NULL,
    "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "SubmissionDeclaration_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SubmissionDeclaration_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SubmissionDeclaration_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SubmissionDeclaration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SubmissionDeclaration_signer_check" CHECK (char_length(btrim("signerName")) >= 2),
    CONSTRAINT "SubmissionDeclaration_object_check" CHECK (jsonb_typeof("declaration") = 'object')
);
CREATE INDEX "idx_declaration_submission" ON "SubmissionDeclaration"("submissionId", "createdAt" DESC);
CREATE INDEX "idx_declaration_studio" ON "SubmissionDeclaration"("studioId", "createdAt" DESC);
CREATE INDEX "idx_declaration_user" ON "SubmissionDeclaration"("userId");

CREATE TABLE "CopyrightClaim" (
    "id"              UUID          NOT NULL DEFAULT gen_random_uuid(),
    "gameSlug"        VARCHAR(64)   NOT NULL,
    "gameTitle"       VARCHAR(200)  NOT NULL,
    "claimantKind"    VARCHAR(10)   NOT NULL,
    "claimantName"    VARCHAR(120)  NOT NULL,
    "claimantId"      VARCHAR(40),
    "address"         VARCHAR(200)  NOT NULL,
    "email"           VARCHAR(255)  NOT NULL,
    "phone"           VARCHAR(30)   NOT NULL,
    "work"            VARCHAR(500)  NOT NULL,
    "ownership"       VARCHAR(1000) NOT NULL,
    "infringement"    VARCHAR(2000) NOT NULL,
    "evidenceUrl"     VARCHAR(500),
    "signerName"      VARCHAR(120)  NOT NULL,
    "status"          VARCHAR(10)   NOT NULL DEFAULT 'RECEIVED',
    "receivedAt"      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "hiddenAt"        TIMESTAMPTZ,
    "previousShelf"   VARCHAR(10),
    "counterText"     VARCHAR(2000),
    "counterUrl"      VARCHAR(500),
    "counterSigner"   VARCHAR(120),
    "counterById"     UUID,
    "counterAt"       TIMESTAMPTZ,
    "resolvedAt"      TIMESTAMPTZ,
    "note"            VARCHAR(1000),
    "handledById"     UUID,
    "updatedAt"       TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "CopyrightClaim_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CopyrightClaim_counterById_fkey" FOREIGN KEY ("counterById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CopyrightClaim_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CopyrightClaim_kind_check" CHECK ("claimantKind" IN ('INDIVIDUAL', 'COMPANY')),
    CONSTRAINT "CopyrightClaim_status_check" CHECK ("status" IN ('RECEIVED', 'HIDDEN', 'RESTORED', 'REMOVED', 'REJECTED')),
    CONSTRAINT "CopyrightClaim_evidence_check" CHECK ("evidenceUrl" IS NULL OR "evidenceUrl" LIKE 'https://%'),
    CONSTRAINT "CopyrightClaim_counter_url_check" CHECK ("counterUrl" IS NULL OR "counterUrl" LIKE 'https://%'),
    CONSTRAINT "CopyrightClaim_counter_check" CHECK (("counterAt" IS NULL) = ("counterText" IS NULL) AND ("counterAt" IS NULL) = ("counterSigner" IS NULL)),
    CONSTRAINT "CopyrightClaim_hidden_check" CHECK ("status" <> 'HIDDEN' OR ("hiddenAt" IS NOT NULL AND "previousShelf" IS NOT NULL)),
    CONSTRAINT "CopyrightClaim_resolved_check" CHECK ("status" NOT IN ('RESTORED', 'REMOVED', 'REJECTED') OR ("resolvedAt" IS NOT NULL AND char_length(btrim(coalesce("note", ''))) > 0))
);
CREATE INDEX "idx_claim_queue" ON "CopyrightClaim"("status", "receivedAt");
CREATE INDEX "idx_claim_game" ON "CopyrightClaim"("gameSlug");
CREATE INDEX "idx_claim_email" ON "CopyrightClaim"("email", "receivedAt");
CREATE INDEX "idx_claim_counter_by" ON "CopyrightClaim"("counterById");
CREATE INDEX "idx_claim_handled_by" ON "CopyrightClaim"("handledById");

ALTER TABLE "SubmissionDeclaration" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CopyrightClaim"        ENABLE ROW LEVEL SECURITY;
