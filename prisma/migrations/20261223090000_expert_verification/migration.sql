-- S4 · Tiến sĩ xác nhận và định hướng game (docs/nghiep-vu/17-tien-si-xac-nhan-game.md, X1–X5).
-- Experts (a table of their own, AuthRole stays USER | ADMIN), game briefs with
-- coded requirements and versions, change requests, gates G0–G4 with evidence,
-- verification forms with email-code signatures, soft-launch decisions.
-- Reached only through the server (Prisma); RLS is on with no policies.

-- ── Experts ─────────────────────────────────────────────────────────────────
CREATE TABLE "Expert" (
    "userId"      UUID        NOT NULL,
    "field"       VARCHAR(60) NOT NULL,
    "tier"        VARCHAR(2)  NOT NULL DEFAULT 'F1',
    "invitedById" UUID,
    "invitedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    "revokedAt"   TIMESTAMPTZ,
    "revokedById" UUID,

    CONSTRAINT "Expert_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "Expert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Expert_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Expert_revokedById_fkey" FOREIGN KEY ("revokedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Expert_tier_check" CHECK ("tier" IN ('F1', 'F2')),
    CONSTRAINT "Expert_field_check" CHECK (length(btrim("field")) BETWEEN 2 AND 60),
    CONSTRAINT "Expert_revoked_check" CHECK ("revokedById" IS NULL OR "revokedAt" IS NOT NULL)
);
CREATE INDEX "idx_expert_invited_by" ON "Expert"("invitedById");
CREATE INDEX "idx_expert_revoked_by" ON "Expert"("revokedById");
ALTER TABLE "Expert" ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app_private.expert_active(p_user uuid, p_tier text DEFAULT NULL) RETURNS boolean
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (
        SELECT 1 FROM public."Expert" e
         WHERE e."userId" = p_user AND e."revokedAt" IS NULL AND (p_tier IS NULL OR e."tier" = p_tier)
    );
$$;
REVOKE ALL ON FUNCTION app_private.expert_active(uuid, text) FROM PUBLIC;

CREATE OR REPLACE FUNCTION app_private.is_admin(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (SELECT 1 FROM public."User" u WHERE u."id" = p_user AND u."role"::text = 'ADMIN');
$$;
REVOKE ALL ON FUNCTION app_private.is_admin(uuid) FROM PUBLIC;

-- ── Briefs (X1) ─────────────────────────────────────────────────────────────
CREATE TABLE "ExpertBrief" (
    "id"          UUID         NOT NULL DEFAULT gen_random_uuid(),
    "code"        VARCHAR(16)  NOT NULL,
    "title"       VARCHAR(80)  NOT NULL,
    "major"       SMALLINT     NOT NULL DEFAULT 0,
    "minor"       SMALLINT     NOT NULL DEFAULT 1,
    "status"      VARCHAR(9)   NOT NULL DEFAULT 'DRAFT',
    "audience"    VARCHAR(120) NOT NULL DEFAULT '',
    "minDevice"   VARCHAR(120) NOT NULL DEFAULT '',
    "verbs"       TEXT[]       NOT NULL DEFAULT '{}',
    "loopSeconds" SMALLINT     NOT NULL DEFAULT 75,
    "loopText"    VARCHAR(500) NOT NULL DEFAULT '',
    "extraKills"  TEXT[]       NOT NULL DEFAULT '{}',
    "d1Pct"       SMALLINT     NOT NULL DEFAULT 30,
    "d7Pct"       SMALLINT     NOT NULL DEFAULT 12,
    "studioId"    UUID,
    "gameSlug"    VARCHAR(64),
    "authorId"    UUID,
    "createdAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "lockedAt"    TIMESTAMPTZ,

    CONSTRAINT "ExpertBrief_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertBrief_code_key" UNIQUE ("code"),
    CONSTRAINT "ExpertBrief_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertBrief_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertBrief_code_check" CHECK ("code" ~ '^G9-DB-[0-9]{4}-[0-9]{3}$'),
    CONSTRAINT "ExpertBrief_title_check" CHECK (length(btrim("title")) BETWEEN 2 AND 80),
    CONSTRAINT "ExpertBrief_status_check" CHECK ("status" IN ('DRAFT', 'LOCKED', 'CANCELLED')),
    -- Drafts are 0.x; a locked brief is 1.0 and up.
    CONSTRAINT "ExpertBrief_version_check" CHECK ("minor" >= 0 AND "major" >= 0 AND ("status" <> 'DRAFT' OR "major" = 0) AND ("status" <> 'LOCKED' OR "major" >= 1)),
    CONSTRAINT "ExpertBrief_loop_check" CHECK ("loopSeconds" BETWEEN 60 AND 90),
    CONSTRAINT "ExpertBrief_verbs_check" CHECK (
        cardinality("verbs") <= 3
        AND "verbs" <@ ARRAY['steer', 'fix', 'build', 'dodge', 'match', 'explore']::text[]
    ),
    CONSTRAINT "ExpertBrief_kills_check" CHECK (cardinality("extraKills") <= 6),
    CONSTRAINT "ExpertBrief_retention_check" CHECK ("d1Pct" BETWEEN 0 AND 100 AND "d7Pct" BETWEEN 0 AND "d1Pct"),
    -- Locking needs a complete brief: 1–3 verbs, a loop, someone to play it, a device.
    CONSTRAINT "ExpertBrief_locked_check" CHECK (
        "status" <> 'LOCKED' OR (
            "lockedAt" IS NOT NULL AND cardinality("verbs") BETWEEN 1 AND 3
            AND length(btrim("loopText")) >= 10 AND length(btrim("audience")) >= 2 AND length(btrim("minDevice")) >= 2
        )
    )
);
CREATE INDEX "idx_expert_brief_studio" ON "ExpertBrief"("studioId");
CREATE INDEX "idx_expert_brief_author" ON "ExpertBrief"("authorId");
CREATE INDEX "idx_expert_brief_game" ON "ExpertBrief"("gameSlug");
ALTER TABLE "ExpertBrief" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ExpertRequirement" (
    "id"         UUID         NOT NULL DEFAULT gen_random_uuid(),
    "briefId"    UUID         NOT NULL,
    "code"       VARCHAR(12)  NOT NULL,
    "text"       VARCHAR(300) NOT NULL,
    "owner"      VARCHAR(40)  NOT NULL DEFAULT '',
    "sinceMinor" SMALLINT     NOT NULL DEFAULT 0,
    "retiredAt"  TIMESTAMPTZ,
    "createdAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertRequirement_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertRequirement_code_key" UNIQUE ("briefId", "code"),
    CONSTRAINT "ExpertRequirement_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "ExpertBrief"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertRequirement_code_check" CHECK ("code" ~ '^G9-(GAME|SAFE|TECH)-[0-9]{3}$'),
    CONSTRAINT "ExpertRequirement_text_check" CHECK (length(btrim("text")) BETWEEN 3 AND 300)
);
ALTER TABLE "ExpertRequirement" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ExpertChangeRequest" (
    "id"            UUID         NOT NULL DEFAULT gen_random_uuid(),
    "briefId"       UUID         NOT NULL,
    "reason"        VARCHAR(500) NOT NULL,
    "patch"         JSONB        NOT NULL DEFAULT '{}',
    "status"        VARCHAR(8)   NOT NULL DEFAULT 'PENDING',
    "requestedById" UUID,
    "decidedById"   UUID,
    "decidedAt"     TIMESTAMPTZ,
    "toMinor"       SMALLINT,
    "appliedAt"     TIMESTAMPTZ,
    "createdAt"     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertChangeRequest_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertChangeRequest_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "ExpertBrief"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertChangeRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertChangeRequest_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertChangeRequest_status_check" CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED')),
    CONSTRAINT "ExpertChangeRequest_reason_check" CHECK (length(btrim("reason")) >= 5),
    CONSTRAINT "ExpertChangeRequest_patch_check" CHECK (jsonb_typeof("patch") = 'object'),
    CONSTRAINT "ExpertChangeRequest_decided_check" CHECK (("status" = 'PENDING') = ("decidedAt" IS NULL)),
    CONSTRAINT "ExpertChangeRequest_approved_check" CHECK (("status" = 'APPROVED') = ("toMinor" IS NOT NULL)),
    CONSTRAINT "ExpertChangeRequest_applied_check" CHECK ("appliedAt" IS NULL OR "status" = 'APPROVED'),
    -- Nobody approves their own change.
    CONSTRAINT "ExpertChangeRequest_four_eyes_check" CHECK ("decidedById" IS NULL OR "requestedById" IS NULL OR "decidedById" <> "requestedById")
);
CREATE INDEX "idx_expert_change_brief" ON "ExpertChangeRequest"("briefId", "createdAt");
CREATE INDEX "idx_expert_change_requested_by" ON "ExpertChangeRequest"("requestedById");
CREATE INDEX "idx_expert_change_decided_by" ON "ExpertChangeRequest"("decidedById");
-- One open window (approved, not yet applied) per brief; one pending request too.
CREATE UNIQUE INDEX "ExpertChangeRequest_open_key" ON "ExpertChangeRequest"("briefId") WHERE "status" = 'APPROVED' AND "appliedAt" IS NULL;
CREATE UNIQUE INDEX "ExpertChangeRequest_pending_key" ON "ExpertChangeRequest"("briefId") WHERE "status" = 'PENDING';
ALTER TABLE "ExpertChangeRequest" ENABLE ROW LEVEL SECURITY;

-- A locked brief changes only through its open, approved change request, and
-- each applied change moves the version up by exactly one.
CREATE OR REPLACE FUNCTION app_private.expert_brief_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_open int;
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'brief % is not a draft and cannot be deleted', OLD."code" USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    IF NEW."code" <> OLD."code" THEN
        RAISE EXCEPTION 'a brief keeps its code' USING ERRCODE = 'check_violation';
    END IF;
    IF OLD."status" = 'CANCELLED' THEN
        RAISE EXCEPTION 'brief % is cancelled', OLD."code" USING ERRCODE = 'check_violation';
    END IF;
    IF OLD."status" = 'DRAFT' THEN
        IF NEW."status" = 'LOCKED' AND (NEW."major" <> 1 OR NEW."minor" <> 0) THEN
            RAISE EXCEPTION 'a brief is locked as version 1.0' USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;
    -- OLD is LOCKED from here.
    IF NEW."status" = 'DRAFT' THEN
        RAISE EXCEPTION 'a locked brief does not go back to draft' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."status" = 'CANCELLED' THEN
        RETURN NEW;
    END IF;
    IF (NEW."title", NEW."audience", NEW."minDevice", NEW."verbs", NEW."loopSeconds", NEW."loopText", NEW."extraKills",
        NEW."d1Pct", NEW."d7Pct", NEW."studioId", NEW."major", NEW."minor", NEW."lockedAt")
       IS NOT DISTINCT FROM
       (OLD."title", OLD."audience", OLD."minDevice", OLD."verbs", OLD."loopSeconds", OLD."loopText", OLD."extraKills",
        OLD."d1Pct", OLD."d7Pct", OLD."studioId", OLD."major", OLD."minor", OLD."lockedAt") THEN
        RETURN NEW; -- linking the built game (gameSlug) or touching updatedAt is not a change of the brief
    END IF;
    SELECT count(*) INTO v_open FROM public."ExpertChangeRequest" c
     WHERE c."briefId" = OLD."id" AND c."status" = 'APPROVED' AND c."appliedAt" IS NULL
       AND c."toMinor" = NEW."minor" AND NEW."major" = OLD."major" AND NEW."minor" = OLD."minor" + 1
       AND NEW."lockedAt" IS NOT DISTINCT FROM OLD."lockedAt";
    IF v_open = 0 THEN
        RAISE EXCEPTION 'brief % is locked: change it through an approved change request', OLD."code" USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_brief_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertBrief_guard" BEFORE UPDATE OR DELETE ON "ExpertBrief"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_brief_guard();

CREATE OR REPLACE FUNCTION app_private.expert_requirement_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_brief uuid := CASE WHEN TG_OP = 'DELETE' THEN OLD."briefId" ELSE NEW."briefId" END;
    v_status text;
    v_minor smallint;
BEGIN
    SELECT b."status", b."minor" INTO v_status, v_minor FROM public."ExpertBrief" b WHERE b."id" = v_brief;
    IF TG_OP = 'UPDATE' AND (NEW."briefId" <> OLD."briefId" OR NEW."code" <> OLD."code") THEN
        RAISE EXCEPTION 'a requirement keeps its brief and code' USING ERRCODE = 'check_violation';
    END IF;
    IF v_status IS NULL OR v_status = 'DRAFT' THEN
        RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
    END IF;
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'requirements of a locked brief are retired, never deleted' USING ERRCODE = 'check_violation';
    END IF;
    IF v_status = 'CANCELLED' OR NOT EXISTS (
        SELECT 1 FROM public."ExpertChangeRequest" c
         WHERE c."briefId" = v_brief AND c."status" = 'APPROVED' AND c."appliedAt" IS NULL AND c."toMinor" = v_minor
    ) THEN
        RAISE EXCEPTION 'brief is locked: change its requirements through an approved change request' USING ERRCODE = 'check_violation';
    END IF;
    IF TG_OP = 'UPDATE' AND OLD."retiredAt" IS NOT NULL THEN
        RAISE EXCEPTION 'a retired requirement stays retired' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_requirement_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertRequirement_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertRequirement"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_requirement_guard();

-- Change requests exist only for locked briefs; a decided request is final.
CREATE OR REPLACE FUNCTION app_private.expert_change_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NOT EXISTS (SELECT 1 FROM public."ExpertBrief" b WHERE b."id" = NEW."briefId" AND b."status" = 'LOCKED') THEN
            RAISE EXCEPTION 'only a locked brief takes change requests' USING ERRCODE = 'check_violation';
        END IF;
        IF NEW."status" <> 'PENDING' THEN
            RAISE EXCEPTION 'a change request starts pending' USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;
    IF OLD."status" <> 'PENDING' AND (NEW."status", NEW."toMinor", NEW."decidedById", NEW."patch", NEW."reason")
        IS DISTINCT FROM (OLD."status", OLD."toMinor", OLD."decidedById", OLD."patch", OLD."reason") THEN
        RAISE EXCEPTION 'a decided change request is final' USING ERRCODE = 'check_violation';
    END IF;
    IF OLD."appliedAt" IS NOT NULL AND NEW."appliedAt" IS DISTINCT FROM OLD."appliedAt" THEN
        RAISE EXCEPTION 'an applied change request is final' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."decidedById" IS NOT NULL AND OLD."decidedById" IS NULL AND NOT app_private.is_admin(NEW."decidedById") THEN
        RAISE EXCEPTION 'change requests are decided by an admin' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_change_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertChangeRequest_guard" BEFORE INSERT OR UPDATE ON "ExpertChangeRequest"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_change_guard();

-- ── Verification forms (X3) ─────────────────────────────────────────────────
CREATE TABLE "ExpertVerification" (
    "id"           UUID          NOT NULL DEFAULT gen_random_uuid(),
    "gameSlug"     VARCHAR(64)   NOT NULL,
    "briefId"      UUID,
    "buildVersion" VARCHAR(20)   NOT NULL,
    "buildHash"    VARCHAR(64)   NOT NULL,
    "devices"      VARCHAR(200)  NOT NULL DEFAULT '',
    "riskHigh"     BOOLEAN       NOT NULL DEFAULT false,
    "playtesters"  SMALLINT      NOT NULL DEFAULT 0,
    "commitments"  JSONB         NOT NULL DEFAULT '{}',
    "killHits"     TEXT[]        NOT NULL DEFAULT '{}',
    "scores"       JSONB         NOT NULL DEFAULT '{}',
    "note"         VARCHAR(1000),
    "status"       VARCHAR(10)   NOT NULL DEFAULT 'DRAFT',
    "createdById"  UUID,
    "createdAt"    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "updatedAt"    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "verifiedAt"   TIMESTAMPTZ,
    "supersededAt" TIMESTAMPTZ,

    CONSTRAINT "ExpertVerification_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertVerification_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "ExpertBrief"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertVerification_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertVerification_status_check" CHECK ("status" IN ('DRAFT', 'CHANGES', 'VERIFIED', 'SUPERSEDED')),
    CONSTRAINT "ExpertVerification_version_check" CHECK ("buildVersion" ~ '^[0-9A-Za-z][0-9A-Za-z.+-]{0,19}$'),
    CONSTRAINT "ExpertVerification_hash_check" CHECK ("buildHash" ~ '^[0-9a-f]{7,64}$'),
    CONSTRAINT "ExpertVerification_playtesters_check" CHECK ("playtesters" BETWEEN 0 AND 999),
    CONSTRAINT "ExpertVerification_json_check" CHECK (jsonb_typeof("commitments") = 'object' AND jsonb_typeof("scores") = 'object'),
    CONSTRAINT "ExpertVerification_verified_check" CHECK (
        ("status" = 'VERIFIED' AND "verifiedAt" IS NOT NULL)
        OR ("status" IN ('DRAFT', 'CHANGES') AND "verifiedAt" IS NULL)
        OR "status" = 'SUPERSEDED'
    ),
    CONSTRAINT "ExpertVerification_superseded_check" CHECK (("status" = 'SUPERSEDED') = ("supersededAt" IS NOT NULL))
);
CREATE INDEX "idx_expert_verification_game" ON "ExpertVerification"("gameSlug", "createdAt" DESC);
CREATE INDEX "idx_expert_verification_brief" ON "ExpertVerification"("briefId");
CREATE INDEX "idx_expert_verification_creator" ON "ExpertVerification"("createdById");
-- One live verification per game: a new build supersedes the old one first.
CREATE UNIQUE INDEX "ExpertVerification_live_key" ON "ExpertVerification"("gameSlug") WHERE "status" = 'VERIFIED';
ALTER TABLE "ExpertVerification" ENABLE ROW LEVEL SECURITY;

-- The rule of X3: all four commitments pass, no knock-out criterion, every one
-- of the eight experience items at 4 or 5, seen with at least five playtesters.
CREATE OR REPLACE FUNCTION app_private.expert_form_passes(v public."ExpertVerification") RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT v."playtesters" >= 5
       AND cardinality(v."killHits") = 0
       AND (SELECT count(*) FROM unnest(ARRAY['legal', 'safety', 'fair', 'tech']) k WHERE v."commitments" ->> k = 'pass') = 4
       AND (SELECT count(*) FROM unnest(ARRAY['learn', 'impact', 'snappy', 'agency', 'retry', 'midrange', 'age', 'noBait']) k
             WHERE jsonb_typeof(v."scores" -> k) = 'number' AND (v."scores" ->> k)::numeric BETWEEN 4 AND 5) = 8;
$$;
REVOKE ALL ON FUNCTION app_private.expert_form_passes(public."ExpertVerification") FROM PUBLIC;

CREATE TABLE "ExpertSignCode" (
    "id"             UUID        NOT NULL DEFAULT gen_random_uuid(),
    "verificationId" UUID        NOT NULL,
    "userId"         UUID        NOT NULL,
    "codeHash"       CHAR(64)    NOT NULL,
    "expiresAt"      TIMESTAMPTZ NOT NULL,
    "attempts"       SMALLINT    NOT NULL DEFAULT 0,
    "usedAt"         TIMESTAMPTZ,
    "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertSignCode_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertSignCode_codeHash_key" UNIQUE ("codeHash"),
    CONSTRAINT "ExpertSignCode_verificationId_fkey" FOREIGN KEY ("verificationId") REFERENCES "ExpertVerification"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertSignCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertSignCode_hash_check" CHECK ("codeHash" ~ '^[0-9a-f]{64}$'),
    -- Short-lived: ten minutes at most, five tries.
    CONSTRAINT "ExpertSignCode_expiry_check" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '10 minutes'),
    CONSTRAINT "ExpertSignCode_attempts_check" CHECK ("attempts" BETWEEN 0 AND 5)
);
CREATE INDEX "idx_expert_sign_code_target" ON "ExpertSignCode"("verificationId", "userId", "createdAt" DESC);
CREATE INDEX "idx_expert_sign_code_user" ON "ExpertSignCode"("userId", "createdAt" DESC);
ALTER TABLE "ExpertSignCode" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ExpertSignature" (
    "verificationId" UUID        NOT NULL,
    "expertId"       UUID        NOT NULL,
    "codeId"         UUID        NOT NULL,
    "signedAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertSignature_pkey" PRIMARY KEY ("verificationId", "expertId"),
    CONSTRAINT "ExpertSignature_codeId_key" UNIQUE ("codeId"),
    CONSTRAINT "ExpertSignature_verificationId_fkey" FOREIGN KEY ("verificationId") REFERENCES "ExpertVerification"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertSignature_expertId_fkey" FOREIGN KEY ("expertId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExpertSignature_codeId_fkey" FOREIGN KEY ("codeId") REFERENCES "ExpertSignCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "idx_expert_signature_expert" ON "ExpertSignature"("expertId");
ALTER TABLE "ExpertSignature" ENABLE ROW LEVEL SECURITY;

-- A signature: by an active expert, with their own unused, unexpired code for
-- this very form, on a form that passes and is still open.
CREATE OR REPLACE FUNCTION app_private.expert_signature_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v public."ExpertVerification";
    c public."ExpertSignCode";
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'a signature is never changed' USING ERRCODE = 'check_violation';
    END IF;
    IF TG_OP = 'DELETE' THEN
        IF EXISTS (SELECT 1 FROM public."ExpertVerification" x WHERE x."id" = OLD."verificationId" AND x."status" IN ('VERIFIED', 'SUPERSEDED')) THEN
            RAISE EXCEPTION 'signatures of a verified form stay' USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    SELECT * INTO v FROM public."ExpertVerification" x WHERE x."id" = NEW."verificationId";
    SELECT * INTO c FROM public."ExpertSignCode" s WHERE s."id" = NEW."codeId";
    IF NOT app_private.expert_active(NEW."expertId") THEN
        RAISE EXCEPTION 'only an active expert signs' USING ERRCODE = 'check_violation';
    END IF;
    IF c."userId" <> NEW."expertId" OR c."verificationId" <> NEW."verificationId" THEN
        RAISE EXCEPTION 'the code belongs to someone or something else' USING ERRCODE = 'check_violation';
    END IF;
    IF c."usedAt" IS NULL OR c."usedAt" > c."expiresAt" THEN
        RAISE EXCEPTION 'the code was not used in time' USING ERRCODE = 'check_violation';
    END IF;
    IF v."status" NOT IN ('DRAFT', 'CHANGES') THEN
        RAISE EXCEPTION 'the form is closed' USING ERRCODE = 'check_violation';
    END IF;
    IF NOT app_private.expert_form_passes(v) THEN
        RAISE EXCEPTION 'the form does not pass: nothing to sign' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_signature_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertSignature_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertSignature"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_signature_guard();

-- A used code stays used; codes are spent once.
CREATE OR REPLACE FUNCTION app_private.expert_code_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF OLD."usedAt" IS NOT NULL AND NEW."usedAt" IS DISTINCT FROM OLD."usedAt" THEN
        RAISE EXCEPTION 'a sign code is used once' USING ERRCODE = 'check_violation';
    END IF;
    IF (NEW."codeHash", NEW."userId", NEW."verificationId", NEW."expiresAt", NEW."createdAt")
        IS DISTINCT FROM (OLD."codeHash", OLD."userId", OLD."verificationId", OLD."expiresAt", OLD."createdAt") THEN
        RAISE EXCEPTION 'a sign code is not edited' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_code_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertSignCode_guard" BEFORE UPDATE ON "ExpertSignCode"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_code_guard();

-- The form: content is frozen once someone signed; VERIFIED needs the form to
-- pass and enough distinct signers (two for a high-risk game); a verified form
-- only moves on to SUPERSEDED.
CREATE OR REPLACE FUNCTION app_private.expert_verification_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_signed int;
    v_needed int;
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD."status" IN ('VERIFIED', 'SUPERSEDED') OR EXISTS (SELECT 1 FROM public."ExpertSignature" s WHERE s."verificationId" = OLD."id") THEN
            RAISE EXCEPTION 'a signed form is kept' USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    IF TG_OP = 'INSERT' THEN
        IF NEW."status" NOT IN ('DRAFT') THEN
            RAISE EXCEPTION 'a form starts as a draft' USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;
    IF OLD."status" = 'SUPERSEDED' THEN
        RAISE EXCEPTION 'a superseded form is final' USING ERRCODE = 'check_violation';
    END IF;
    IF OLD."status" = 'VERIFIED' AND NEW."status" <> 'SUPERSEDED' THEN
        RAISE EXCEPTION 'a verified form only becomes superseded' USING ERRCODE = 'check_violation';
    END IF;
    IF (NEW."gameSlug", NEW."briefId", NEW."buildVersion", NEW."buildHash", NEW."devices", NEW."riskHigh", NEW."playtesters",
        NEW."commitments", NEW."killHits", NEW."scores")
       IS DISTINCT FROM
       (OLD."gameSlug", OLD."briefId", OLD."buildVersion", OLD."buildHash", OLD."devices", OLD."riskHigh", OLD."playtesters",
        OLD."commitments", OLD."killHits", OLD."scores") THEN
        IF OLD."status" IN ('VERIFIED', 'SUPERSEDED') OR EXISTS (SELECT 1 FROM public."ExpertSignature" s WHERE s."verificationId" = OLD."id") THEN
            RAISE EXCEPTION 'a signed form is not edited: ask for changes first' USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF NEW."status" = 'VERIFIED' AND OLD."status" <> 'VERIFIED' THEN
        IF NOT app_private.expert_form_passes(NEW) THEN
            RAISE EXCEPTION 'the form does not pass' USING ERRCODE = 'check_violation';
        END IF;
        SELECT count(*) INTO v_signed FROM public."ExpertSignature" s WHERE s."verificationId" = NEW."id";
        v_needed := CASE WHEN NEW."riskHigh" THEN 2 ELSE 1 END;
        IF v_signed < v_needed THEN
            RAISE EXCEPTION 'form needs % signature(s), has %', v_needed, v_signed USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_verification_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertVerification_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertVerification"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_verification_guard();

-- ── Soft launch (X4) ────────────────────────────────────────────────────────
CREATE TABLE "ExpertLaunchDefaults" (
    "id"          SMALLINT    NOT NULL DEFAULT 1,
    "d1Pct"       SMALLINT    NOT NULL DEFAULT 30,
    "d7Pct"       SMALLINT    NOT NULL DEFAULT 12,
    "updatedById" UUID,
    "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertLaunchDefaults_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertLaunchDefaults_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertLaunchDefaults_one_check" CHECK ("id" = 1),
    CONSTRAINT "ExpertLaunchDefaults_range_check" CHECK ("d1Pct" BETWEEN 0 AND 100 AND "d7Pct" BETWEEN 0 AND "d1Pct")
);
INSERT INTO "ExpertLaunchDefaults"("id") VALUES (1);
ALTER TABLE "ExpertLaunchDefaults" ENABLE ROW LEVEL SECURITY;

-- Does every metric meet its threshold? Missing numbers never pass.
-- metrics:    {crashFreePct, loadSec, firstRoundPct, likePct, d1Pct, d7Pct}
-- thresholds: the same keys; loadSec is a ceiling, the rest are floors.
CREATE OR REPLACE FUNCTION app_private.expert_metrics_pass(p_metrics jsonb, p_thresholds jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT bool_and(coalesce(
        jsonb_typeof(p_metrics -> k) = 'number' AND jsonb_typeof(p_thresholds -> k) = 'number'
        AND CASE WHEN k = 'loadSec' THEN (p_metrics ->> k)::numeric <= (p_thresholds ->> k)::numeric
                 ELSE (p_metrics ->> k)::numeric >= (p_thresholds ->> k)::numeric END,
        false))
    FROM unnest(ARRAY['crashFreePct', 'loadSec', 'firstRoundPct', 'likePct', 'd1Pct', 'd7Pct']) k;
$$;
REVOKE ALL ON FUNCTION app_private.expert_metrics_pass(jsonb, jsonb) FROM PUBLIC;

CREATE TABLE "ExpertSoftLaunchDecision" (
    "id"          UUID         NOT NULL DEFAULT gen_random_uuid(),
    "gameSlug"    VARCHAR(64)  NOT NULL,
    "briefId"     UUID,
    "decision"    VARCHAR(9)   NOT NULL,
    "reason"      VARCHAR(500) NOT NULL,
    "metrics"     JSONB        NOT NULL,
    "thresholds"  JSONB        NOT NULL,
    "players"     INT          NOT NULL DEFAULT 0,
    "fromDay"     DATE         NOT NULL,
    "toDay"       DATE         NOT NULL,
    "decidedById" UUID,
    "decidedAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertSoftLaunchDecision_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertSoftLaunchDecision_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "ExpertBrief"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertSoftLaunchDecision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertSoftLaunchDecision_decision_check" CHECK ("decision" IN ('EXPAND', 'FIX_RETRY', 'STOP')),
    CONSTRAINT "ExpertSoftLaunchDecision_reason_check" CHECK (length(btrim("reason")) >= 5),
    CONSTRAINT "ExpertSoftLaunchDecision_window_check" CHECK ("fromDay" <= "toDay"),
    CONSTRAINT "ExpertSoftLaunchDecision_json_check" CHECK (jsonb_typeof("metrics") = 'object' AND jsonb_typeof("thresholds") = 'object'),
    -- Expanding needs every number at or past its threshold.
    CONSTRAINT "ExpertSoftLaunchDecision_expand_check" CHECK ("decision" <> 'EXPAND' OR app_private.expert_metrics_pass("metrics", "thresholds"))
);
CREATE INDEX "idx_expert_decision_game" ON "ExpertSoftLaunchDecision"("gameSlug", "decidedAt" DESC);
CREATE INDEX "idx_expert_decision_brief" ON "ExpertSoftLaunchDecision"("briefId");
CREATE INDEX "idx_expert_decision_by" ON "ExpertSoftLaunchDecision"("decidedById");
ALTER TABLE "ExpertSoftLaunchDecision" ENABLE ROW LEVEL SECURITY;

-- Soft-launch numbers from the tables that already record play (no new
-- tracking): median load time, share of players who finished a first round,
-- day-1 and day-7 return of new players. Crash-free and like rates are not
-- recorded by Game9K and are entered by hand.
CREATE OR REPLACE FUNCTION app_private.expert_soft_launch_stats(p_slug text, p_from date, p_to date)
RETURNS TABLE (
    loads           bigint,
    load_median_ms  int,
    players         bigint,
    first_round_pct int,
    d1_pct          int,
    d7_pct          int
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH ld AS (
        SELECT count(*) AS n,
               (percentile_cont(0.5) WITHIN GROUP (ORDER BY e."durationMs"))::int AS med
          FROM public."PlayEvent" e
         WHERE e."type" = 'GAME_LOAD' AND e."gameSlug" = p_slug AND e."day" BETWEEN p_from AND p_to
    ),
    opened AS (
        SELECT DISTINCT e."playerId" FROM public."PlayEvent" e
         WHERE e."type" = 'GAME_LOAD' AND e."gameSlug" = p_slug AND e."day" BETWEEN p_from AND p_to
        UNION
        SELECT DISTINCT d."playerId" FROM public."PlayerGameDay" d
         WHERE d."gameSlug" = p_slug AND d."day" BETWEEN p_from AND p_to
    ),
    played AS (
        SELECT DISTINCT d."playerId" FROM public."PlayerGameDay" d
         WHERE d."gameSlug" = p_slug AND d."day" BETWEEN p_from AND p_to AND d."rounds" > 0
    ),
    nb AS (
        SELECT st."playerId", (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" st
         WHERE st."gameSlug" = p_slug
           AND (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN p_from AND p_to
    ),
    back AS (
        SELECT
            count(*) FILTER (WHERE nb.first_day <= p_to - 1) AS n1,
            count(*) FILTER (WHERE nb.first_day <= p_to - 1 AND EXISTS (
                SELECT 1 FROM public."PlayerGameDay" d WHERE d."playerId" = nb."playerId" AND d."gameSlug" = p_slug AND d."day" = nb.first_day + 1)) AS r1,
            count(*) FILTER (WHERE nb.first_day <= p_to - 7) AS n7,
            count(*) FILTER (WHERE nb.first_day <= p_to - 7 AND EXISTS (
                SELECT 1 FROM public."PlayerGameDay" d WHERE d."playerId" = nb."playerId" AND d."gameSlug" = p_slug AND d."day" = nb.first_day + 7)) AS r7
          FROM nb
    )
    SELECT ld.n,
           ld.med,
           (SELECT count(*) FROM opened),
           CASE WHEN (SELECT count(*) FROM opened) > 0
                THEN round(100.0 * (SELECT count(*) FROM played) / (SELECT count(*) FROM opened))::int END,
           CASE WHEN back.n1 > 0 THEN round(100.0 * back.r1 / back.n1)::int END,
           CASE WHEN back.n7 > 0 THEN round(100.0 * back.r7 / back.n7)::int END
      FROM ld, back;
$$;
REVOKE ALL ON FUNCTION app_private.expert_soft_launch_stats(text, date, date) FROM PUBLIC;

-- ── Gates (X2) ──────────────────────────────────────────────────────────────
CREATE TABLE "ExpertGate" (
    "id"         UUID         NOT NULL DEFAULT gen_random_uuid(),
    "briefId"    UUID,
    "gameSlug"   VARCHAR(64),
    "gate"       VARCHAR(2)   NOT NULL,
    "status"     VARCHAR(7)   NOT NULL DEFAULT 'PENDING',
    "stopAction" VARCHAR(13),
    "note"       VARCHAR(500),
    "expertById" UUID,
    "adminById"  UUID,
    "passedAt"   TIMESTAMPTZ,
    "payoutPct"  SMALLINT     NOT NULL DEFAULT 0,
    "paidAt"     TIMESTAMPTZ,
    "createdAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertGate_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertGate_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "ExpertBrief"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertGate_expertById_fkey" FOREIGN KEY ("expertById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertGate_adminById_fkey" FOREIGN KEY ("adminById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertGate_gate_check" CHECK ("gate" IN ('G0', 'G1', 'G2', 'G3', 'G4')),
    CONSTRAINT "ExpertGate_status_check" CHECK ("status" IN ('PENDING', 'PASSED', 'CHANGES')),
    -- A commissioned game (brief) walks G0–G4; a game a studio sent on its own only G3 and G4.
    CONSTRAINT "ExpertGate_subject_check" CHECK (("briefId" IS NULL) <> ("gameSlug" IS NULL)),
    CONSTRAINT "ExpertGate_self_check" CHECK ("briefId" IS NOT NULL OR ("gate" IN ('G3', 'G4') AND "payoutPct" = 0)),
    CONSTRAINT "ExpertGate_passed_check" CHECK (("status" = 'PASSED') = ("passedAt" IS NOT NULL)),
    -- Stop rule: a failed G1 means redesign or another studio, never more work.
    CONSTRAINT "ExpertGate_stop_check" CHECK (
        ("stopAction" IS NULL OR "stopAction" IN ('REDESIGN', 'SWITCH_STUDIO'))
        AND ("stopAction" IS NULL OR ("gate" = 'G1' AND "status" = 'CHANGES'))
        AND ("gate" <> 'G1' OR "status" <> 'CHANGES' OR "stopAction" IS NOT NULL)
    ),
    CONSTRAINT "ExpertGate_payout_check" CHECK ("payoutPct" BETWEEN 0 AND 100),
    CONSTRAINT "ExpertGate_paid_check" CHECK ("paidAt" IS NULL OR ("status" = 'PASSED' AND "payoutPct" > 0))
);
CREATE UNIQUE INDEX "ExpertGate_brief_key" ON "ExpertGate"("briefId", "gate") WHERE "briefId" IS NOT NULL;
CREATE UNIQUE INDEX "ExpertGate_game_key" ON "ExpertGate"("gameSlug", "gate") WHERE "gameSlug" IS NOT NULL;
CREATE INDEX "idx_expert_gate_expert" ON "ExpertGate"("expertById");
CREATE INDEX "idx_expert_gate_admin" ON "ExpertGate"("adminById");
ALTER TABLE "ExpertGate" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ExpertGateEvidence" (
    "id"        UUID         NOT NULL DEFAULT gen_random_uuid(),
    "gateId"    UUID         NOT NULL,
    "kind"      VARCHAR(8)   NOT NULL,
    "title"     VARCHAR(120) NOT NULL,
    "detail"    VARCHAR(300) NOT NULL DEFAULT '',
    "url"       VARCHAR(500),
    "device"    VARCHAR(60),
    "status"    VARCHAR(7)   NOT NULL DEFAULT 'PENDING',
    "addedById" UUID,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertGateEvidence_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertGateEvidence_gateId_fkey" FOREIGN KEY ("gateId") REFERENCES "ExpertGate"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExpertGateEvidence_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertGateEvidence_kind_check" CHECK ("kind" IN ('BUILD', 'DEVICE', 'METRIC', 'PLAYTEST', 'DOC', 'VIDEO', 'SLIDE')),
    CONSTRAINT "ExpertGateEvidence_status_check" CHECK ("status" IN ('PENDING', 'OK', 'REVIEW')),
    CONSTRAINT "ExpertGateEvidence_title_check" CHECK (length(btrim("title")) >= 2),
    CONSTRAINT "ExpertGateEvidence_device_check" CHECK (("kind" = 'DEVICE') = ("device" IS NOT NULL AND length(btrim("device")) >= 2)),
    CONSTRAINT "ExpertGateEvidence_url_check" CHECK ("url" IS NULL OR "url" ~ '^https://')
);
CREATE INDEX "idx_expert_gate_evidence_gate" ON "ExpertGateEvidence"("gateId", "createdAt");
CREATE INDEX "idx_expert_gate_evidence_by" ON "ExpertGateEvidence"("addedById");
ALTER TABLE "ExpertGateEvidence" ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app_private.expert_gate_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_prev text;
    v_slug text;
    v_n int;
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD."status" = 'PASSED' THEN
            RAISE EXCEPTION 'a passed gate is kept' USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."briefId", NEW."gameSlug", NEW."gate") IS DISTINCT FROM (OLD."briefId", OLD."gameSlug", OLD."gate") THEN
            RAISE EXCEPTION 'a gate keeps its game and number' USING ERRCODE = 'check_violation';
        END IF;
        IF OLD."status" = 'PASSED' AND (NEW."status", NEW."expertById", NEW."adminById", NEW."passedAt", NEW."payoutPct")
            IS DISTINCT FROM (OLD."status", OLD."expertById", OLD."adminById", OLD."passedAt", OLD."payoutPct") THEN
            RAISE EXCEPTION 'a passed gate is final' USING ERRCODE = 'check_violation';
        END IF;
        IF OLD."paidAt" IS NOT NULL AND NEW."paidAt" IS DISTINCT FROM OLD."paidAt" THEN
            RAISE EXCEPTION 'a payment is recorded once' USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF NEW."expertById" IS NOT NULL AND (TG_OP = 'INSERT' OR NEW."expertById" IS DISTINCT FROM OLD."expertById")
       AND NOT app_private.expert_active(NEW."expertById", 'F1') THEN
        RAISE EXCEPTION 'the expert side of a gate is an active F1 expert' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."adminById" IS NOT NULL AND (TG_OP = 'INSERT' OR NEW."adminById" IS DISTINCT FROM OLD."adminById")
       AND NOT app_private.is_admin(NEW."adminById") THEN
        RAISE EXCEPTION 'the Game9K side of a gate is an admin' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."status" <> 'PASSED' OR (TG_OP = 'UPDATE' AND OLD."status" = 'PASSED') THEN
        RETURN NEW;
    END IF;

    -- Passing from here.
    IF NEW."expertById" IS NULL OR NEW."adminById" IS NULL THEN
        RAISE EXCEPTION 'gate % passes with an expert and an admin', NEW."gate" USING ERRCODE = 'check_violation';
    END IF;
    v_prev := CASE NEW."gate" WHEN 'G1' THEN 'G0' WHEN 'G2' THEN 'G1' WHEN 'G3' THEN 'G2' WHEN 'G4' THEN 'G3' END;
    IF NEW."briefId" IS NOT NULL THEN
        IF v_prev IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM public."ExpertGate" g WHERE g."briefId" = NEW."briefId" AND g."gate" = v_prev AND g."status" = 'PASSED') THEN
            RAISE EXCEPTION 'gate % before %', v_prev, NEW."gate" USING ERRCODE = 'check_violation';
        END IF;
        IF NEW."gate" = 'G0' AND NOT EXISTS (SELECT 1 FROM public."ExpertBrief" b WHERE b."id" = NEW."briefId" AND b."status" = 'LOCKED') THEN
            RAISE EXCEPTION 'G0 passes with the brief locked' USING ERRCODE = 'check_violation';
        END IF;
        IF NEW."gate" = 'G0' AND NOT EXISTS (SELECT 1 FROM public."ExpertRequirement" r WHERE r."briefId" = NEW."briefId" AND r."retiredAt" IS NULL) THEN
            RAISE EXCEPTION 'G0 needs at least one coded requirement' USING ERRCODE = 'check_violation';
        END IF;
        SELECT b."gameSlug" INTO v_slug FROM public."ExpertBrief" b WHERE b."id" = NEW."briefId";
    ELSE
        v_slug := NEW."gameSlug";
        IF NEW."gate" = 'G3' AND NOT EXISTS (
            SELECT 1 FROM public."GameSubmission" s WHERE s."gameSlug" = v_slug AND s."status" = 'APPROVED') THEN
            RAISE EXCEPTION 'a self-sent game enters G3 after its submission is approved' USING ERRCODE = 'check_violation';
        END IF;
        IF NEW."gate" = 'G4' AND NOT EXISTS (
            SELECT 1 FROM public."ExpertGate" g WHERE g."gameSlug" = v_slug AND g."gate" = 'G3' AND g."status" = 'PASSED') THEN
            RAISE EXCEPTION 'gate G3 before G4' USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    -- Evidence: only builds running on real devices count, never a video or a slide.
    IF NEW."gate" IN ('G1', 'G2') THEN
        SELECT count(*) INTO v_n FROM public."ExpertGateEvidence" ev
         WHERE ev."gateId" = NEW."id" AND ev."status" = 'OK' AND ev."kind" NOT IN ('VIDEO', 'SLIDE');
        IF v_n = 0 THEN
            RAISE EXCEPTION 'gate % needs evidence that counts', NEW."gate" USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF NEW."gate" = 'G1' THEN
        SELECT count(DISTINCT lower(btrim(ev."device"))) INTO v_n FROM public."ExpertGateEvidence" ev
         WHERE ev."gateId" = NEW."id" AND ev."status" = 'OK' AND ev."kind" = 'DEVICE';
        IF v_n < 2 THEN
            RAISE EXCEPTION 'G1 runs on two real phones (has %)', v_n USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF NEW."gate" = 'G3' AND (v_slug IS NULL OR NOT EXISTS (
        SELECT 1 FROM public."ExpertVerification" v WHERE v."gameSlug" = v_slug AND v."status" = 'VERIFIED')) THEN
        RAISE EXCEPTION 'G3 needs a verified form for the game' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."gate" = 'G4' AND (v_slug IS NULL OR coalesce((
        SELECT d."decision" FROM public."ExpertSoftLaunchDecision" d WHERE d."gameSlug" = v_slug ORDER BY d."decidedAt" DESC, d."id" LIMIT 1
    ), '') <> 'EXPAND') THEN
        RAISE EXCEPTION 'G4 needs the latest soft-launch decision to be EXPAND' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_gate_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertGate_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertGate"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_gate_guard();

-- Evidence of a passed gate is the record: kept as it was.
CREATE OR REPLACE FUNCTION app_private.expert_evidence_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_gate uuid := CASE WHEN TG_OP = 'INSERT' THEN NEW."gateId" ELSE OLD."gateId" END;
BEGIN
    IF EXISTS (SELECT 1 FROM public."ExpertGate" g WHERE g."id" = v_gate AND g."status" = 'PASSED') THEN
        RAISE EXCEPTION 'evidence of a passed gate is kept as it was' USING ERRCODE = 'check_violation';
    END IF;
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_evidence_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertGateEvidence_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertGateEvidence"
    FOR EACH ROW EXECUTE FUNCTION app_private.expert_evidence_guard();
