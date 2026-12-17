-- A1–A5 · "Hẹn giờ thiên văn": biến thiên văn thành cuộc hẹn, không phải xổ số
-- (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18; luật chủ dự án duyệt 17/12/2026).
--
-- 1. "AstroEvent": the events the code worked out (src/lib/astro/events.ts), written by the server
--    the first time one is needed. Its moment never changes once written.
-- 2. "AstroPresence": "Tôi đã ở đó". A row only within 10 minutes of the event, by the DATABASE
--    clock: "seenAt" is always now(), whatever the client or the server sends. Never changed after,
--    except "groupId" set to NULL when that group is deleted.
-- 3. "AstroChallenge" and "AstroGuess": "Tự tìm ngày thẳng hàng". One guess per group, changeable
--    until the deadline, refused after it. The answer ("answerAt") is read only by the server and
--    shown only after the deadline. No fee, no stake, every right group counts.
-- 4. "GroupAstroBoost": "Hành tinh của bạn vào cuộc". The Vietnam day a group's group XP counts
--    twice, because its ship was on a body of a big event that day. Only the day of the event.
-- 5. "ShareLink"."kind" gains 'ASTRO': the card of a moment; "score" names the "AstroPresence" row.
--
-- The old random coordinates ("FriendGroup"."posX/Y/Z", "posChangedAt") stay as they are: no longer
-- read or written, never dropped. Read and written only by the server; RLS on, nothing granted.

CREATE TABLE "AstroEvent" (
    "id"        VARCHAR(48) NOT NULL,
    "kind"      VARCHAR(32) NOT NULL,
    "at"        TIMESTAMPTZ NOT NULL,
    "bodies"    TEXT[]      NOT NULL,
    "big"       BOOLEAN     NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "AstroEvent_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "AstroEvent_id_check" CHECK ("id" ~ '^[a-z-]{4,40}-[0-9]{8}$'),
    CONSTRAINT "AstroEvent_bodies_check" CHECK (cardinality("bodies") BETWEEN 1 AND 8
        AND "bodies" <@ ARRAY['earth','moon','mars','venus','mercury','jupiter','saturn','uranus','neptune','sun']::text[])
);
CREATE INDEX "idx_astro_event_at" ON "AstroEvent" ("at");

CREATE TABLE "AstroPresence" (
    "id"       BIGSERIAL   NOT NULL,
    "eventId"  VARCHAR(48) NOT NULL,
    "playerId" UUID        NOT NULL,
    "groupId"  UUID,
    "seenAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "AstroPresence_pkey" PRIMARY KEY ("eventId", "playerId"),
    CONSTRAINT "AstroPresence_id_key" UNIQUE ("id"),
    CONSTRAINT "AstroPresence_event_fkey" FOREIGN KEY ("eventId") REFERENCES "AstroEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AstroPresence_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AstroPresence_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "idx_astro_presence_player" ON "AstroPresence" ("playerId");
CREATE INDEX "idx_astro_presence_group" ON "AstroPresence" ("groupId") WHERE "groupId" IS NOT NULL;

CREATE TABLE "AstroChallenge" (
    "eventId"    VARCHAR(48) NOT NULL,
    "planets"    TEXT[]      NOT NULL,
    "opensAt"    TIMESTAMPTZ NOT NULL,
    "deadline"   TIMESTAMPTZ NOT NULL,
    "answerAt"   TIMESTAMPTZ NOT NULL,
    "toleranceS" INTEGER     NOT NULL DEFAULT 86400,
    CONSTRAINT "AstroChallenge_pkey" PRIMARY KEY ("eventId"),
    CONSTRAINT "AstroChallenge_event_fkey" FOREIGN KEY ("eventId") REFERENCES "AstroEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AstroChallenge_order_check" CHECK ("opensAt" < "deadline" AND "deadline" <= "answerAt"),
    CONSTRAINT "AstroChallenge_tolerance_check" CHECK ("toleranceS" BETWEEN 3600 AND 172800),
    CONSTRAINT "AstroChallenge_planets_check" CHECK (cardinality("planets") BETWEEN 2 AND 8)
);

CREATE TABLE "AstroGuess" (
    "eventId"   VARCHAR(48) NOT NULL,
    "groupId"   UUID        NOT NULL,
    "playerId"  UUID,
    "guessAt"   TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "AstroGuess_pkey" PRIMARY KEY ("eventId", "groupId"),
    CONSTRAINT "AstroGuess_challenge_fkey" FOREIGN KEY ("eventId") REFERENCES "AstroChallenge"("eventId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AstroGuess_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AstroGuess_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "idx_astro_guess_group" ON "AstroGuess" ("groupId");

CREATE TABLE "GroupAstroBoost" (
    "groupId"   UUID        NOT NULL,
    "day"       DATE        NOT NULL,
    "eventId"   VARCHAR(48) NOT NULL,
    "stage"     SMALLINT    NOT NULL,
    "factor"    SMALLINT    NOT NULL DEFAULT 2,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupAstroBoost_pkey" PRIMARY KEY ("groupId", "day"),
    CONSTRAINT "GroupAstroBoost_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupAstroBoost_event_fkey" FOREIGN KEY ("eventId") REFERENCES "AstroEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupAstroBoost_stage_check" CHECK ("stage" BETWEEN 1 AND 11),
    CONSTRAINT "GroupAstroBoost_factor_check" CHECK ("factor" = 2)
);

-- An event's moment and bodies never change once written: presences and boosts hang on them.
CREATE FUNCTION app_private.astro_event_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF NEW."at" IS DISTINCT FROM OLD."at" OR NEW."bodies" IS DISTINCT FROM OLD."bodies" OR NEW."big" IS DISTINCT FROM OLD."big" THEN
        RAISE EXCEPTION 'astro_event.frozen' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "astro_event_guard" BEFORE UPDATE ON "AstroEvent" FOR EACH ROW EXECUTE FUNCTION app_private.astro_event_guard();

-- "Tôi đã ở đó": the database's own clock, within 10 minutes of the moment. Never updated.
CREATE FUNCTION app_private.astro_presence_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_at timestamptz;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        -- Only a group going away may touch a row ("groupId" set to NULL).
        IF NEW."groupId" IS NULL AND (NEW."id", NEW."eventId", NEW."playerId", NEW."seenAt") = (OLD."id", OLD."eventId", OLD."playerId", OLD."seenAt") THEN
            RETURN NEW;
        END IF;
        RAISE EXCEPTION 'astro_presence.frozen' USING ERRCODE = 'P0001';
    END IF;
    SELECT e."at" INTO v_at FROM public."AstroEvent" e WHERE e."id" = NEW."eventId";
    NEW."seenAt" := now();
    IF v_at IS NULL OR abs(extract(epoch FROM (now() - v_at))) > 600 THEN
        RAISE EXCEPTION 'astro_presence.window' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "astro_presence_guard" BEFORE INSERT OR UPDATE ON "AstroPresence" FOR EACH ROW EXECUTE FUNCTION app_private.astro_presence_guard();

-- A guess: open between "opensAt" and "deadline" (database clock), for a date near the answer's
-- season (within 60 days of the challenge's window), never after the deadline.
CREATE FUNCTION app_private.astro_guess_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    c public."AstroChallenge"%ROWTYPE;
BEGIN
    -- A player going away ("playerId" set to NULL) keeps the group's guess as it is.
    IF TG_OP = 'UPDATE' AND NEW."playerId" IS NULL AND OLD."playerId" IS NOT NULL
       AND (NEW."eventId", NEW."groupId", NEW."guessAt") = (OLD."eventId", OLD."groupId", OLD."guessAt") THEN
        RETURN NEW;
    END IF;
    SELECT * INTO c FROM public."AstroChallenge" WHERE "eventId" = NEW."eventId";
    IF now() < c."opensAt" THEN
        RAISE EXCEPTION 'astro_guess.not_open' USING ERRCODE = 'P0001';
    END IF;
    IF now() > c."deadline" THEN
        RAISE EXCEPTION 'astro_guess.closed' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."guessAt" < c."opensAt" - interval '60 days' OR NEW."guessAt" > c."answerAt" + interval '60 days' THEN
        RAISE EXCEPTION 'astro_guess.range' USING ERRCODE = 'P0001';
    END IF;
    IF TG_OP = 'UPDATE' THEN
        NEW."createdAt" := OLD."createdAt";
    END IF;
    NEW."updatedAt" := now();
    RETURN NEW;
END $$;
CREATE TRIGGER "astro_guess_guard" BEFORE INSERT OR UPDATE ON "AstroGuess" FOR EACH ROW EXECUTE FUNCTION app_private.astro_guess_guard();

-- A boost day is the Vietnam day of a big event, and the stage's body is in the event.
CREATE FUNCTION app_private.group_astro_boost_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    e public."AstroEvent"%ROWTYPE;
    v_body text;
BEGIN
    SELECT * INTO e FROM public."AstroEvent" WHERE "id" = NEW."eventId";
    IF NOT e."big" THEN
        RAISE EXCEPTION 'astro_boost.not_big' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."day" <> (e."at" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date THEN
        RAISE EXCEPTION 'astro_boost.day' USING ERRCODE = 'P0001';
    END IF;
    v_body := (ARRAY['earth','moon','mars','venus','mercury','jupiter','saturn','uranus','neptune','sun','sun'])[NEW."stage"];
    IF NOT (v_body = ANY (e."bodies")) THEN
        RAISE EXCEPTION 'astro_boost.body' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "group_astro_boost_guard" BEFORE INSERT OR UPDATE ON "GroupAstroBoost" FOR EACH ROW EXECUTE FUNCTION app_private.group_astro_boost_guard();

ALTER TABLE "AstroEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AstroPresence" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AstroChallenge" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AstroGuess" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupAstroBoost" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "ShareLink" DROP CONSTRAINT "ShareLink_kind_check";
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN ('GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO'));
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_astro_check" CHECK ("kind" <> 'ASTRO' OR ("score" IS NOT NULL AND "score" > 0 AND "gameSlug" IS NULL));

REVOKE ALL ON FUNCTION app_private.astro_event_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.astro_presence_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.astro_guess_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.group_astro_boost_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "AstroEvent", "AstroPresence", "AstroChallenge", "AstroGuess", "GroupAstroBoost" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "AstroPresence_id_seq" FROM anon, authenticated';
    END IF;
END $$;
