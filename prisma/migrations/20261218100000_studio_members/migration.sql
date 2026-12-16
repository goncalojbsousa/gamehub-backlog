-- Studio members (spec 04 §0.1): the studio owner invites members with a
-- one-time code (only its SHA-256 is stored, with its own prefix so neither a
-- studio-opening code nor a friends code can be used here), edits the studio,
-- and removes members; a member may leave. A studio always keeps an owner.
-- Reached only through the server (Prisma); RLS is on with no policies.

CREATE TABLE "StudioMemberInvite" (
    "id"          UUID        NOT NULL DEFAULT gen_random_uuid(),
    "studioId"    UUID        NOT NULL,
    "codeHash"    CHAR(64)    NOT NULL,
    "createdById" UUID,
    "expiresAt"   TIMESTAMPTZ NOT NULL,
    "usedAt"      TIMESTAMPTZ,
    "usedById"    UUID,
    "revokedAt"   TIMESTAMPTZ,
    "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "StudioMemberInvite_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "StudioMemberInvite_codeHash_key" UNIQUE ("codeHash"),
    CONSTRAINT "StudioMemberInvite_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioMemberInvite_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "StudioMemberInvite_usedById_fkey" FOREIGN KEY ("usedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    -- Used or revoked, never both; a user who joined may later delete their account.
    CONSTRAINT "StudioMemberInvite_state_check" CHECK ("usedAt" IS NULL OR "revokedAt" IS NULL),
    CONSTRAINT "StudioMemberInvite_used_check" CHECK ("usedById" IS NULL OR "usedAt" IS NOT NULL),
    CONSTRAINT "StudioMemberInvite_expiry_check" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '30 days')
);
CREATE INDEX "idx_studio_member_invite_studio" ON "StudioMemberInvite"("studioId");
CREATE INDEX "idx_studio_member_invite_creator" ON "StudioMemberInvite"("createdById");
CREATE INDEX "idx_studio_member_invite_used_by" ON "StudioMemberInvite"("usedById");

ALTER TABLE "StudioMemberInvite" ENABLE ROW LEVEL SECURITY;

-- A studio with people in it keeps at least one OWNER. Checked at the end of
-- the transaction, so an owner can hand over (add the new owner, then step
-- down) in one go; deleting the whole studio is not blocked.
CREATE OR REPLACE FUNCTION app_private.studio_keeps_owner() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM public."Studio" s WHERE s.id = OLD."studioId")
       AND EXISTS (SELECT 1 FROM public."StudioMember" m WHERE m."studioId" = OLD."studioId")
       AND NOT EXISTS (SELECT 1 FROM public."StudioMember" m WHERE m."studioId" = OLD."studioId" AND m.role = 'OWNER') THEN
        RAISE EXCEPTION 'studio % would have no owner', OLD."studioId" USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION app_private.studio_keeps_owner() FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "StudioMember_keeps_owner"
    AFTER DELETE OR UPDATE OF role, "studioId" ON "StudioMember"
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION app_private.studio_keeps_owner();

-- Deleting an account is never blocked: where it was a studio's only owner,
-- the longest-standing other member becomes owner first.
CREATE OR REPLACE FUNCTION app_private.studio_owner_handover() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    UPDATE public."StudioMember" heir SET role = 'OWNER'
    FROM (
        SELECT DISTINCT ON (o."studioId") o."studioId", m."userId"
        FROM public."StudioMember" o
        JOIN public."StudioMember" m ON m."studioId" = o."studioId" AND m."userId" <> OLD.id
        WHERE o."userId" = OLD.id AND o.role = 'OWNER'
          AND NOT EXISTS (SELECT 1 FROM public."StudioMember" x WHERE x."studioId" = o."studioId" AND x.role = 'OWNER' AND x."userId" <> OLD.id)
        ORDER BY o."studioId", m."joinedAt", m."userId"
    ) pick
    WHERE heir."studioId" = pick."studioId" AND heir."userId" = pick."userId";
    RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION app_private.studio_owner_handover() FROM PUBLIC;

CREATE TRIGGER "User_studio_owner_handover"
    BEFORE DELETE ON "User"
    FOR EACH ROW EXECUTE FUNCTION app_private.studio_owner_handover();
