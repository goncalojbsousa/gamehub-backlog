-- Chiến dịch "Bốn tín hiệu", 21/12/2026 → 17/01/2027 giờ Việt Nam
-- (docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md; chủ dự án duyệt 17/12/2026). One migration for
-- the whole campaign, chapter 3 included.
--
-- Four chapters, one word each: Sinh tồn (21–27/12), Mở rộng (28/12–03/01), Chuỗi kiểm chứng
-- (04–10/01), Bùng nổ công nghệ (11–17/01). A ship is a friend/family group or a player alone.
-- Free, badges and decorations only, nothing left to chance: everyone who does enough decodes the word.
--
-- 1. "FourSignalsDecode": a ship decoded a chapter's word. Written by the server when the rule of
--    the chapter is met (src/lib/four-signals/rules.ts); "decodedAt" is always the DATABASE clock,
--    never before the chapter starts, never after 31/01/2027. Never changed or deleted after,
--    except by its group or player going away. The database checks again what it can:
--      chapter 1: the ship's sparks (rounds of any game, at most 3 a person a Vietnam day,
--                 21–27/12) reach 10 per counted member (a group counts 2..6, a player 1);
--      chapter 3: the ship took part on at least 5 of the 7 days (04–10/01), right or wrong.
--    Chapters 2 and 4 are checked by the server (Earth entries, journey stages, new games, the
--    "Nhà quỹ đạo" badge of the "Tuần lễ Ba Vật Thể" week).
-- 2. "FourSignalsEarthBase": how many entries of a group's Earth were open before 28/12, so
--    chapter 2 can count the ones opened during its week. Updated only before 28/12.
-- 3. "FourSignalsAnswer": chapter 3, "Chuỗi kiểm chứng". One answer per player per day of
--    04–10/01: which of the 3 statements of that day's set the player thinks is wrong. A day's set
--    opens on its Vietnam day (database clock) and stays open until 10/01 ends; an answer never
--    changes. Right or wrong is worked out by the server from the bank in code; it is never stored
--    as a score, and taking part is what counts.
-- 4. "ShareLink"."kind" gains 'SIGNAL': the card of a decoded word; "score" is the chapter (1..4).
--    The kind list is read from the live constraint and extended, so a migration of another
--    feature that adds a kind at the same time keeps its own.
--
-- Read and written only by the server; RLS on, nothing granted. No table or column is dropped.

CREATE TABLE "FourSignalsDecode" (
    "id"        BIGSERIAL   NOT NULL,
    "groupId"   UUID,
    "playerId"  UUID,
    "chapter"   SMALLINT    NOT NULL,
    "decodedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "FourSignalsDecode_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FourSignalsDecode_ship_check" CHECK (("groupId" IS NULL) <> ("playerId" IS NULL)),
    CONSTRAINT "FourSignalsDecode_chapter_check" CHECK ("chapter" BETWEEN 1 AND 4),
    CONSTRAINT "FourSignalsDecode_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FourSignalsDecode_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "FourSignalsDecode_group_chapter_key" ON "FourSignalsDecode" ("groupId", "chapter") WHERE "groupId" IS NOT NULL;
CREATE UNIQUE INDEX "FourSignalsDecode_player_chapter_key" ON "FourSignalsDecode" ("playerId", "chapter") WHERE "playerId" IS NOT NULL;

CREATE TABLE "FourSignalsEarthBase" (
    "groupId"    UUID        NOT NULL,
    "opened"     SMALLINT    NOT NULL,
    "recordedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "FourSignalsEarthBase_pkey" PRIMARY KEY ("groupId"),
    CONSTRAINT "FourSignalsEarthBase_opened_check" CHECK ("opened" BETWEEN 0 AND 100),
    CONSTRAINT "FourSignalsEarthBase_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "FourSignalsAnswer" (
    "playerId"   UUID        NOT NULL,
    "day"        DATE        NOT NULL,
    "setNo"      SMALLINT    NOT NULL,
    "pick"       SMALLINT    NOT NULL,
    "answeredAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "FourSignalsAnswer_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "FourSignalsAnswer_set_check" CHECK ("setNo" BETWEEN 0 AND 2),
    CONSTRAINT "FourSignalsAnswer_pick_check" CHECK ("pick" BETWEEN 0 AND 2),
    CONSTRAINT "FourSignalsAnswer_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_four_signals_answer_day" ON "FourSignalsAnswer" ("day");

-- The campaign's calendar, Vietnam time (UTC+7 all year): 1..4 the start of each chapter,
-- 5 the end of the campaign, 6 the last moment a decode may be written. The code has the same
-- dates (src/lib/four-signals/campaign.ts); tests on both sides pin them. Every time rule below
-- reads this one function, with the database clock.
CREATE FUNCTION app_private.four_signals_start(p_n smallint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (ARRAY[
        timestamptz '2026-12-21 00:00:00+07',
        timestamptz '2026-12-28 00:00:00+07',
        timestamptz '2027-01-04 00:00:00+07',
        timestamptz '2027-01-11 00:00:00+07',
        timestamptz '2027-01-18 00:00:00+07',
        timestamptz '2027-02-01 00:00:00+07'
    ])[p_n]
$$;

-- The first Vietnam day of chapter n (n = 5: the day after the campaign).
CREATE FUNCTION app_private.four_signals_day(p_n smallint) RETURNS date
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (app_private.four_signals_start(p_n) AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
$$;

-- Sparks of chapter 1 for a set of players: rounds of any game, at most 3 a person a Vietnam day.
CREATE FUNCTION app_private.four_signals_sparks(p_players uuid[]) RETURNS integer
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT COALESCE(sum(LEAST(d."rounds", 3)), 0)::int
      FROM public."PlayerDay" d
     WHERE d."playerId" = ANY (p_players)
       AND d."day" >= app_private.four_signals_day(1::smallint)
       AND d."day" <  app_private.four_signals_day(2::smallint)
$$;

CREATE FUNCTION app_private.four_signals_decode_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_players uuid[];
    v_counted int;
    v_days int;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'four_signals_decode.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."decodedAt" := now();
    IF now() < app_private.four_signals_start(NEW."chapter") THEN
        RAISE EXCEPTION 'four_signals_decode.not_open' USING ERRCODE = 'P0001';
    END IF;
    IF now() >= app_private.four_signals_start(6::smallint) THEN
        RAISE EXCEPTION 'four_signals_decode.closed' USING ERRCODE = 'P0001';
    END IF;

    IF NEW."groupId" IS NOT NULL THEN
        SELECT array_agg(m."playerId") INTO v_players FROM public."FriendGroupMember" m WHERE m."groupId" = NEW."groupId";
        v_counted := LEAST(6, GREATEST(2, COALESCE(cardinality(v_players), 0)));
    ELSE
        v_players := ARRAY[NEW."playerId"];
        v_counted := 1;
    END IF;

    IF NEW."chapter" = 1 AND app_private.four_signals_sparks(COALESCE(v_players, '{}'::uuid[])) < 10 * v_counted THEN
        RAISE EXCEPTION 'four_signals_decode.not_met' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."chapter" = 3 THEN
        SELECT count(DISTINCT a."day") INTO v_days FROM public."FourSignalsAnswer" a
         WHERE a."playerId" = ANY (COALESCE(v_players, '{}'::uuid[]))
           AND a."day" >= app_private.four_signals_day(3::smallint) AND a."day" < app_private.four_signals_day(4::smallint);
        IF v_days < 5 THEN
            RAISE EXCEPTION 'four_signals_decode.not_met' USING ERRCODE = 'P0001';
        END IF;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "four_signals_decode_guard" BEFORE INSERT OR UPDATE ON "FourSignalsDecode" FOR EACH ROW EXECUTE FUNCTION app_private.four_signals_decode_guard();

CREATE FUNCTION app_private.four_signals_earth_base_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."recordedAt" := now();
    -- Before chapter 2 the base follows the group; from 28/12 a missing one may still be written
    -- once (a group seen for the first time), never changed.
    IF TG_OP = 'UPDATE' THEN
        IF now() >= app_private.four_signals_start(2::smallint) OR NEW."groupId" IS DISTINCT FROM OLD."groupId" THEN
            RAISE EXCEPTION 'four_signals_base.frozen' USING ERRCODE = 'P0001';
        END IF;
    END IF;
    IF now() >= app_private.four_signals_start(3::smallint) THEN
        RAISE EXCEPTION 'four_signals_base.closed' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "four_signals_earth_base_guard" BEFORE INSERT OR UPDATE ON "FourSignalsEarthBase" FOR EACH ROW EXECUTE FUNCTION app_private.four_signals_earth_base_guard();

CREATE FUNCTION app_private.four_signals_answer_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'four_signals_answer.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."answeredAt" := now();
    IF NEW."day" < app_private.four_signals_day(3::smallint) OR NEW."day" >= app_private.four_signals_day(4::smallint) THEN
        RAISE EXCEPTION 'four_signals_answer.day' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."day" > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date THEN
        RAISE EXCEPTION 'four_signals_answer.not_open' USING ERRCODE = 'P0001';
    END IF;
    IF now() >= app_private.four_signals_start(4::smallint) THEN
        RAISE EXCEPTION 'four_signals_answer.closed' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "four_signals_answer_guard" BEFORE INSERT OR UPDATE ON "FourSignalsAnswer" FOR EACH ROW EXECUTE FUNCTION app_private.four_signals_answer_guard();

ALTER TABLE "FourSignalsDecode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FourSignalsEarthBase" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FourSignalsAnswer" ENABLE ROW LEVEL SECURITY;

-- 'SIGNAL' share cards: the live kind list plus 'SIGNAL', whatever other kinds exist by now.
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
    IF NOT ('SIGNAL' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'SIGNAL'::text;
    END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_signal_check" CHECK ("kind" <> 'SIGNAL' OR ("score" BETWEEN 1 AND 4 AND "gameSlug" IS NULL));

REVOKE ALL ON FUNCTION app_private.four_signals_start(smallint) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.four_signals_day(smallint) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.four_signals_sparks(uuid[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.four_signals_decode_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.four_signals_earth_base_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.four_signals_answer_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "FourSignalsDecode", "FourSignalsEarthBase", "FourSignalsAnswer" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "FourSignalsDecode_id_seq" FROM anon, authenticated';
    END IF;
END $$;
