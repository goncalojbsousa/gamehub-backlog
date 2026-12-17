-- Tuần lễ Ba Vật Thể, 11–17/01/2027 giờ Việt Nam (docs/nghiep-vu/27-tuan-le-ba-vat-the.md).
-- Khoa học thật của Game9K: bài toán ba vật thể (Newton, Poincaré), ánh sáng đi bao lâu, nghịch lý Fermi.
-- Không phí, không giải thưởng vật chất, không may rủi, không cược: ai làm đủ ba nhiệm vụ đều có
-- huy hiệu "Nhà quỹ đạo". Chương 4 của chiến dịch "Bốn tín hiệu".
--
-- 1. "ThreeBodyRun": one run of the three-body lab the player finished (any outcome). The server
--    works the outcome out again itself from the starting bodies (src/lib/astro/three-body.ts);
--    "createdAt" is always the database clock. Never changed after. At most 200 a day per player.
-- 2. "FermiAnswer": the player's own free-text answer to Chíp's question "Vũ trụ rộng thế, sao chưa
--    ai gọi mình?". No right or wrong, no score. One line, 2–280 characters, no links (as other
--    player text). Alone ("groupId" NULL) or inside a group the player is a member of; only that
--    group's members ever read it. "hidden" lets an admin take one down.
-- 3. "ThreeBodyStep": the four light missions of the week (LAB, LIGHT, FERMI, COMET). Accepted only within
--    the week by the DATABASE clock (app_private.three_body_week()); LAB needs a run and FERMI an
--    answer written in the week. The badge is counted from these rows, never stored as a flag.
-- 4. "ShareLink"."kind" gains 'ORBIT': the card of an orbit the player made; "score" names the
--    "ThreeBodyRun" row. The kind list is read from the constraint in place and 'ORBIT' added to it,
--    so this and 20270107090000_four_signals ('SIGNAL') can be applied in either order.
-- 5. Chapter 4 of "Bốn tín hiệu" (docs/nghiep-vu/28): the preset 'cold-block' ("Lái Khối Lạnh", the
--    snowball is fiction, the Sun and Jupiter real) with outcomes 'comet' / 'missed', and a fourth
--    mission COMET that needs a run of that preset the server worked out as 'comet'.
--
-- Read and written only by the server; RLS on, nothing granted. No table or column is dropped.

CREATE FUNCTION app_private.three_body_week() RETURNS tstzrange
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT tstzrange('2027-01-11 00:00:00+07'::timestamptz, '2027-01-18 00:00:00+07'::timestamptz, '[)')
$$;

CREATE TABLE "ThreeBodyRun" (
    "id"        BIGSERIAL        NOT NULL,
    "playerId"  UUID             NOT NULL,
    "preset"    VARCHAR(16)      NOT NULL,
    "bodies"    JSONB            NOT NULL,
    "outcome"   VARCHAR(10)      NOT NULL,
    "simTime"   DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMPTZ      NOT NULL DEFAULT now(),
    CONSTRAINT "ThreeBodyRun_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ThreeBodyRun_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ThreeBodyRun_preset_check" CHECK ("preset" IN ('sun-earth-moon', 'alpha-centauri', 'figure-eight', 'cold-block')),
    CONSTRAINT "ThreeBodyRun_outcome_check" CHECK ("outcome" IN ('stable', 'escape', 'collision', 'stopped', 'comet', 'missed')),
    CONSTRAINT "ThreeBodyRun_bodies_check" CHECK (jsonb_typeof("bodies") = 'array' AND jsonb_array_length("bodies") = 3 AND octet_length("bodies"::text) <= 2000),
    CONSTRAINT "ThreeBodyRun_time_check" CHECK ("simTime" >= 0 AND "simTime" < 1e7)
);
CREATE INDEX "idx_three_body_run_player" ON "ThreeBodyRun" ("playerId", "createdAt" DESC);

CREATE TABLE "FermiAnswer" (
    "id"        BIGSERIAL    NOT NULL,
    "playerId"  UUID         NOT NULL,
    "groupId"   UUID,
    "body"      VARCHAR(280) NOT NULL,
    "hidden"    BOOLEAN      NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "FermiAnswer_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FermiAnswer_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FermiAnswer_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FermiAnswer_body_check" CHECK (
        char_length(btrim("body")) BETWEEN 2 AND 280
        AND "body" !~ '[\r\n\t]'
        AND "body" !~* '(https?://|www\.)'
    )
);
-- One answer per player alone, and one per player in each group.
CREATE UNIQUE INDEX "FermiAnswer_player_group_key" ON "FermiAnswer" ("playerId", COALESCE("groupId", '00000000-0000-0000-0000-000000000000'::uuid));
CREATE INDEX "idx_fermi_answer_group" ON "FermiAnswer" ("groupId", "updatedAt" DESC) WHERE "groupId" IS NOT NULL;

CREATE TABLE "ThreeBodyStep" (
    "playerId" UUID        NOT NULL,
    "step"     VARCHAR(6)  NOT NULL,
    "doneAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "ThreeBodyStep_pkey" PRIMARY KEY ("playerId", "step"),
    CONSTRAINT "ThreeBodyStep_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ThreeBodyStep_step_check" CHECK ("step" IN ('LAB', 'LIGHT', 'FERMI', 'COMET'))
);

-- A run: the database clock, a daily cap, never changed after.
CREATE FUNCTION app_private.three_body_run_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'three_body_run.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."createdAt" := now();
    IF (SELECT count(*) FROM public."ThreeBodyRun" r
         WHERE r."playerId" = NEW."playerId" AND r."createdAt" > now() - interval '1 day') >= 200 THEN
        RAISE EXCEPTION 'three_body_run.limit' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "three_body_run_guard" BEFORE INSERT OR UPDATE ON "ThreeBodyRun" FOR EACH ROW EXECUTE FUNCTION app_private.three_body_run_guard();

-- An answer: inside a group only for its members; the times are the database's.
CREATE FUNCTION app_private.fermi_answer_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND (NEW."playerId", NEW."groupId") IS DISTINCT FROM (OLD."playerId", OLD."groupId") THEN
        RAISE EXCEPTION 'fermi_answer.frozen' USING ERRCODE = 'P0001';
    END IF;
    -- An admin hiding (or showing again) an answer changes nothing else.
    IF TG_OP = 'UPDATE' AND NEW."body" = OLD."body" THEN
        NEW."updatedAt" := OLD."updatedAt";
        NEW."createdAt" := OLD."createdAt";
        RETURN NEW;
    END IF;
    IF NEW."groupId" IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public."FriendGroupMember" m WHERE m."groupId" = NEW."groupId" AND m."playerId" = NEW."playerId"
    ) THEN
        RAISE EXCEPTION 'fermi_answer.not_member' USING ERRCODE = 'P0001';
    END IF;
    IF TG_OP = 'UPDATE' THEN
        NEW."createdAt" := OLD."createdAt";
        -- An answer an admin hid stays hidden when its author edits it.
        NEW."hidden" := OLD."hidden";
    ELSE
        NEW."createdAt" := now();
        NEW."hidden" := false;
    END IF;
    NEW."updatedAt" := now();
    RETURN NEW;
END $$;
CREATE TRIGGER "fermi_answer_guard" BEFORE INSERT OR UPDATE ON "FermiAnswer" FOR EACH ROW EXECUTE FUNCTION app_private.fermi_answer_guard();

-- A mission: only during the week (database clock), with its proof; never changed after.
CREATE FUNCTION app_private.three_body_step_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    w tstzrange := app_private.three_body_week();
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'three_body_step.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."doneAt" := now();
    IF NOT (now() <@ w) THEN
        RAISE EXCEPTION 'three_body_step.window' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."step" = 'LAB' AND NOT EXISTS (
        SELECT 1 FROM public."ThreeBodyRun" r WHERE r."playerId" = NEW."playerId" AND r."createdAt" <@ w
    ) THEN
        RAISE EXCEPTION 'three_body_step.no_run' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."step" = 'COMET' AND NOT EXISTS (
        SELECT 1 FROM public."ThreeBodyRun" r
         WHERE r."playerId" = NEW."playerId" AND r."preset" = 'cold-block' AND r."outcome" = 'comet' AND r."createdAt" <@ w
    ) THEN
        RAISE EXCEPTION 'three_body_step.no_comet' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."step" = 'FERMI' AND NOT EXISTS (
        SELECT 1 FROM public."FermiAnswer" a WHERE a."playerId" = NEW."playerId" AND a."updatedAt" <@ w
    ) THEN
        RAISE EXCEPTION 'three_body_step.no_answer' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "three_body_step_guard" BEFORE INSERT OR UPDATE ON "ThreeBodyStep" FOR EACH ROW EXECUTE FUNCTION app_private.three_body_step_guard();

ALTER TABLE "ThreeBodyRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FermiAnswer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ThreeBodyStep" ENABLE ROW LEVEL SECURITY;

-- Add 'ORBIT' to whatever kinds the constraint already allows (never a fixed list: 'SIGNAL' of
-- 20270107090000_four_signals, or a later kind, must survive whichever is applied first).
DO $$
DECLARE
    v_def text;
    v_kinds text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_kind_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_kinds FROM regexp_matches(COALESCE(v_def, ''), '''([A-Z_]+)''', 'g') AS m;
    v_kinds := COALESCE(v_kinds, ARRAY['GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO']);
    IF NOT ('ORBIT' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'ORBIT'::text;
    END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_orbit_check" CHECK ("kind" <> 'ORBIT' OR ("score" IS NOT NULL AND "score" > 0 AND "gameSlug" IS NULL));

REVOKE ALL ON FUNCTION app_private.three_body_week() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.three_body_run_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.fermi_answer_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.three_body_step_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ThreeBodyRun", "FermiAnswer", "ThreeBodyStep" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "ThreeBodyRun_id_seq", "FermiAnswer_id_seq" FROM anon, authenticated';
    END IF;
END $$;
