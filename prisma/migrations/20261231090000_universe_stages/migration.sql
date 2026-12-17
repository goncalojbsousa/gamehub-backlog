-- J4 · Bản đồ 9K thành "các nhóm đang ở chặng nào" (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md,
-- mục 4a, 11; docs/ke-hoach/song-song-h1.md, luồng J4).
--
-- Nhóm mới không còn nhận toạ độ: một nhóm bạn hiện trên bản đồ chỉ cần đã bật
-- "Hiện trên bản đồ". Hai hàm của 20261221090000_universe_hearts bỏ điều kiện
-- "posX" IS NOT NULL; mọi luật khác giữ nguyên (3 tim một tuần, không tặng nhóm
-- mình, nhóm gia đình không bao giờ hiện). Các cột toạ độ và theme giữ nguyên,
-- không xoá.

CREATE OR REPLACE FUNCTION app_private.planet_heart_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_count int;
BEGIN
    PERFORM 1 FROM public."Player" WHERE "id" = NEW."playerId" FOR UPDATE;
    IF NOT EXISTS (
        SELECT 1 FROM public."FriendGroup" g
         WHERE g."id" = NEW."groupId" AND g."kind" = 'FRIENDS' AND g."onMap"
    ) THEN
        RAISE EXCEPTION 'planet_heart.hidden' USING ERRCODE = 'P0001';
    END IF;
    IF EXISTS (
        SELECT 1 FROM public."FriendGroupMember" m
         WHERE m."groupId" = NEW."groupId" AND m."playerId" = NEW."playerId"
    ) THEN
        RAISE EXCEPTION 'planet_heart.own' USING ERRCODE = 'P0001';
    END IF;
    SELECT count(*) INTO v_count FROM public."PlanetHeart"
     WHERE "playerId" = NEW."playerId" AND "weekStart" = NEW."weekStart";
    IF v_count >= 3 THEN
        RAISE EXCEPTION 'planet_heart.limit' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION app_private.pick_planets_of_week(p_week date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_n int;
BEGIN
    IF EXTRACT(ISODOW FROM p_week) <> 1 THEN
        RAISE EXCEPTION 'pick_planets_of_week: % is not a Monday', p_week;
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('planet_of_week:' || p_week::text));
    IF EXISTS (SELECT 1 FROM public."PlanetOfWeek" WHERE "weekStart" = p_week) THEN
        RETURN 0;
    END IF;
    INSERT INTO public."PlanetOfWeek" ("weekStart", "rank", "groupId", "hearts")
    SELECT p_week, row_number() OVER (ORDER BY c.hearts DESC, c.reached, c."groupId"), c."groupId", c.hearts
      FROM (
        SELECT h."groupId", count(*)::int AS hearts, max(h."createdAt") AS reached
          FROM public."PlanetHeart" h
          JOIN public."FriendGroup" g ON g."id" = h."groupId"
         WHERE h."weekStart" = p_week - 7
           AND g."kind" = 'FRIENDS' AND g."onMap"
           AND NOT EXISTS (
               SELECT 1 FROM public."PlanetOfWeek" w
                WHERE w."groupId" = h."groupId"
                  AND date_trunc('quarter', w."weekStart"::timestamp) = date_trunc('quarter', p_week::timestamp))
         GROUP BY h."groupId"
         ORDER BY hearts DESC, reached, h."groupId"
         LIMIT 3
      ) c;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    RETURN v_n;
END;
$$;

REVOKE ALL ON FUNCTION app_private.planet_heart_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.pick_planets_of_week(date) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.planet_heart_guard() FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.pick_planets_of_week(date) FROM anon, authenticated';
    END IF;
END $$;
