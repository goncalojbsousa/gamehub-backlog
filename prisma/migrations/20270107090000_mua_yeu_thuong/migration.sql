-- Sự kiện "Mùa Yêu Thương", 21/12/2026 → 10/01/2027 giờ Việt Nam
-- (docs/nghiep-vu/28-mua-yeu-thuong.md; chủ dự án duyệt 17/12/2026; luật A6). One migration for the
-- whole event.
--
-- Three chapters: Ánh sáng (21–27/12), Thương nhau (28/12–02/01), Theo ngôi sao (03–10/01). A ship is
-- a friend/family group or a player alone. Progress counts what people do together; nothing asks
-- about faith. Free, badges and decorations only, nothing left to chance: everyone who does enough
-- completes a chapter.
--
-- 1. "LoveSeasonChapter": a ship completed a chapter. Written by the server when the chapter's rule
--    is met (src/lib/love-season/campaign.ts); "doneAt" is always the DATABASE clock, never before the
--    chapter starts, never after 31/01/2027. Never changed or deleted after, except by its group or
--    player going away. The database checks again what it can:
--      chapter 1: the ship's sparks (rounds of any game, at most 3 a person a Vietnam day,
--                 21–27/12) reach 10 per counted member (a group counts 2..6, a player 1);
--      chapter 3: the ship took part on at least 5 of the 8 days (03–10/01), right or wrong.
--    Chapter 2 is checked by the server (new games, a relative who joined, playing together).
-- 2. "LoveSeasonAnswer": chapter 3, "3 tin, 1 tin sai". One answer per player per day of 03–10/01:
--    which of the 3 statements of that day's set the player thinks is wrong. A day's set opens on its
--    Vietnam day (database clock) and stays open until 10/01 ends; an answer never changes. Right or
--    wrong is worked out by the server from the bank in code; never stored as a score.
-- 3. "ShareLink"."kind" gains 'SEASON': the card of a completed chapter; "score" is the chapter
--    (1..3). The kind list is read from the live constraint and extended, so a migration of another
--    feature that adds a kind at the same time keeps its own.
--
-- Read and written only by the server; RLS on, nothing granted. No table or column is dropped.

CREATE TABLE "LoveSeasonChapter" (
    "id"       BIGSERIAL   NOT NULL,
    "groupId"  UUID,
    "playerId" UUID,
    "chapter"  SMALLINT    NOT NULL,
    "doneAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "LoveSeasonChapter_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "LoveSeasonChapter_ship_check" CHECK (("groupId" IS NULL) <> ("playerId" IS NULL)),
    CONSTRAINT "LoveSeasonChapter_chapter_check" CHECK ("chapter" BETWEEN 1 AND 3),
    CONSTRAINT "LoveSeasonChapter_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LoveSeasonChapter_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LoveSeasonChapter_group_chapter_key" ON "LoveSeasonChapter" ("groupId", "chapter") WHERE "groupId" IS NOT NULL;
CREATE UNIQUE INDEX "LoveSeasonChapter_player_chapter_key" ON "LoveSeasonChapter" ("playerId", "chapter") WHERE "playerId" IS NOT NULL;

CREATE TABLE "LoveSeasonAnswer" (
    "playerId"   UUID        NOT NULL,
    "day"        DATE        NOT NULL,
    "setNo"      SMALLINT    NOT NULL,
    "pick"       SMALLINT    NOT NULL,
    "answeredAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "LoveSeasonAnswer_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "LoveSeasonAnswer_set_check" CHECK ("setNo" BETWEEN 0 AND 2),
    CONSTRAINT "LoveSeasonAnswer_pick_check" CHECK ("pick" BETWEEN 0 AND 2),
    CONSTRAINT "LoveSeasonAnswer_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_love_season_answer_day" ON "LoveSeasonAnswer" ("day");

-- The event's calendar, Vietnam time (UTC+7 all year): 1..3 the start of each chapter, 4 the end of
-- the event, 5 the last moment a chapter may be written as done. The code has the same dates
-- (src/lib/love-season/campaign.ts); tests on both sides pin them. Every time rule below reads this
-- one function, with the database clock.
CREATE FUNCTION app_private.love_season_start(p_n smallint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (ARRAY[
        timestamptz '2026-12-21 00:00:00+07',
        timestamptz '2026-12-28 00:00:00+07',
        timestamptz '2027-01-03 00:00:00+07',
        timestamptz '2027-01-11 00:00:00+07',
        timestamptz '2027-02-01 00:00:00+07'
    ])[p_n]
$$;

-- The first Vietnam day of chapter n (n = 4: the day after the event).
CREATE FUNCTION app_private.love_season_day(p_n smallint) RETURNS date
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (app_private.love_season_start(p_n) AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
$$;

-- Sparks of chapter 1 for a set of players: rounds of any game, at most 3 a person a Vietnam day.
CREATE FUNCTION app_private.love_season_sparks(p_players uuid[]) RETURNS integer
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT COALESCE(sum(LEAST(d."rounds", 3)), 0)::int
      FROM public."PlayerDay" d
     WHERE d."playerId" = ANY (p_players)
       AND d."day" >= app_private.love_season_day(1::smallint)
       AND d."day" <  app_private.love_season_day(2::smallint)
$$;

CREATE FUNCTION app_private.love_season_chapter_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_players uuid[];
    v_counted int;
    v_days int;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'love_season_chapter.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."doneAt" := now();
    IF now() < app_private.love_season_start(NEW."chapter") THEN
        RAISE EXCEPTION 'love_season_chapter.not_open' USING ERRCODE = 'P0001';
    END IF;
    IF now() >= app_private.love_season_start(5::smallint) THEN
        RAISE EXCEPTION 'love_season_chapter.closed' USING ERRCODE = 'P0001';
    END IF;

    IF NEW."groupId" IS NOT NULL THEN
        SELECT array_agg(m."playerId") INTO v_players FROM public."FriendGroupMember" m WHERE m."groupId" = NEW."groupId";
        v_counted := LEAST(6, GREATEST(2, COALESCE(cardinality(v_players), 0)));
    ELSE
        v_players := ARRAY[NEW."playerId"];
        v_counted := 1;
    END IF;

    IF NEW."chapter" = 1 AND app_private.love_season_sparks(COALESCE(v_players, '{}'::uuid[])) < 10 * v_counted THEN
        RAISE EXCEPTION 'love_season_chapter.not_met' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."chapter" = 3 THEN
        SELECT count(DISTINCT a."day") INTO v_days FROM public."LoveSeasonAnswer" a
         WHERE a."playerId" = ANY (COALESCE(v_players, '{}'::uuid[]))
           AND a."day" >= app_private.love_season_day(3::smallint) AND a."day" < app_private.love_season_day(4::smallint);
        IF v_days < 5 THEN
            RAISE EXCEPTION 'love_season_chapter.not_met' USING ERRCODE = 'P0001';
        END IF;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "love_season_chapter_guard" BEFORE INSERT OR UPDATE ON "LoveSeasonChapter" FOR EACH ROW EXECUTE FUNCTION app_private.love_season_chapter_guard();

CREATE FUNCTION app_private.love_season_answer_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'love_season_answer.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."answeredAt" := now();
    IF NEW."day" < app_private.love_season_day(3::smallint) OR NEW."day" >= app_private.love_season_day(4::smallint) THEN
        RAISE EXCEPTION 'love_season_answer.day' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."day" > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date THEN
        RAISE EXCEPTION 'love_season_answer.not_open' USING ERRCODE = 'P0001';
    END IF;
    IF now() >= app_private.love_season_start(4::smallint) THEN
        RAISE EXCEPTION 'love_season_answer.closed' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "love_season_answer_guard" BEFORE INSERT OR UPDATE ON "LoveSeasonAnswer" FOR EACH ROW EXECUTE FUNCTION app_private.love_season_answer_guard();

ALTER TABLE "LoveSeasonChapter" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LoveSeasonAnswer" ENABLE ROW LEVEL SECURITY;

-- 'SEASON' share cards: the live kind list plus 'SEASON', whatever other kinds exist by now.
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
    IF NOT ('SEASON' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'SEASON'::text;
    END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_season_check" CHECK ("kind" <> 'SEASON' OR ("score" BETWEEN 1 AND 3 AND "gameSlug" IS NULL));

REVOKE ALL ON FUNCTION app_private.love_season_start(smallint) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.love_season_day(smallint) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.love_season_sparks(uuid[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.love_season_chapter_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.love_season_answer_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "LoveSeasonChapter", "LoveSeasonAnswer" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "LoveSeasonChapter_id_seq" FROM anon, authenticated';
    END IF;
END $$;
