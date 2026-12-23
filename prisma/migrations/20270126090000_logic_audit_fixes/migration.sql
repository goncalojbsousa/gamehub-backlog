-- Các mục chủ dự án duyệt 23/12/2026 sau đợt soát logic (docs/bao-cao/test-logic-2026-12-23.md, mục 9).
-- Một migration cho cả đợt: V-17, N-1, V-20, H-2 và H-3, H-16, V-16, theo thứ tự này.

-- ===== Phần 1: remove_luck_ghost_games =====
-- Chủ dự án duyệt gỡ 23/12/2026 (báo cáo docs/bao-cao/test-logic-2026-12-23.md, V-17): chín game
-- ngoài danh sách tuyển chọn, còn mở được bằng link thẳng. Code bỏ cùng các mã này
-- (REMOVED_GAME_IDS, LORE_REMOVED_IDS trong src/data/playcombo.ts); tools/catalog/block.mjs chặn game mới cùng loại.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "hiddenReason", "updatedAt")
SELECT v.slug, 'REMOVED', v.reason, now()
  FROM (VALUES
    -- Luật A1, A2: vòng quay, rút thưởng, úp cốc.
    ('crazy-stickman-escape',      'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('scrap-arms-neo',             'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('midway-malarkey',            'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('guessthecup',                'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    -- Luật A8: ma quỷ.
    ('dream-kids-monster-blaster', 'Gỡ hẳn: có ma quỷ'),
    ('kinja-run-on-the-wall',      'Gỡ hẳn: có ma quỷ'),
    ('doodle-cats',                'Gỡ hẳn: có ma quỷ'),
    ('unbroken-soul',              'Gỡ hẳn: có ma quỷ'),
    ('3svc928ww',                  'Gỡ hẳn: có ma quỷ')
  ) AS v(slug, reason)
ON CONFLICT ("gameSlug") DO UPDATE
   SET "shelf" = 'REMOVED', "hiddenReason" = EXCLUDED."hiddenReason", "updatedAt" = now();

-- Bỏ ghim của người chơi, như các lần gỡ trước. Lượt chơi và kỷ lục giữ nguyên.
UPDATE "PlayerGameStat" s
   SET "pinned" = false
  FROM "GameCuration" g
 WHERE s."gameSlug" = g."gameSlug" AND s."pinned"
   AND g."hiddenReason" IN ('Gỡ hẳn: vòng quay, rút thưởng may rủi', 'Gỡ hẳn: có ma quỷ');

-- ===== Phần 2: neutral_usernames =====
-- N-1 (chủ dự án duyệt 23/12/2026): username cũ do máy đặt từ email hoặc tên thật thành tên trung
-- tính `player-xxxxxxxx`, như tài khoản mới (src/lib/auth/public-username.ts). Chạy một lần.
--
-- Đổi khi username:
--   * không đúng mẫu người dùng tự đặt được (chữ, số, "_", "-"): cả địa chỉ email, hoặc rỗng;
--   * hoặc là tên hiển thị viết không dấu, có thể thêm số ở cuối ("nguyen-van-an", "nguyen-van-an12").
-- Không đổi username mà chính người đó đã tự đặt trong cài đặt (có dòng USERNAME_CHANGE).
-- Tên cũ không được ghi lại ở đâu. Địa chỉ /user/<tên cũ> không còn mở được: chuyển hướng sẽ cho
-- người biết email cũ tìm ra tài khoản.
DO $$
DECLARE
    v_user record;
    v_new  text;
BEGIN
    FOR v_user IN
        WITH plain AS (
            SELECT u."id", u."username",
                   trim(both '-' from regexp_replace(translate(lower(normalize(coalesce(u."name", ''), NFC)),
                       'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđäåçñöüëïîûÿø',
                       'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyydaacnoueiiuyo'),
                       '[^a-z0-9]+', '-', 'g')) AS from_name,
                   trim(both '-' from regexp_replace(lower(u."username"), '[^a-z0-9]+', '-', 'g')) AS plain_username
              FROM "User" u
             WHERE u."username" IS NOT NULL
        )
        SELECT p."id" FROM plain p
         WHERE p."username" !~ '^player-[a-z0-9]{8}$'
           AND (p."username" !~ '^[A-Za-z0-9_-]+$'
                OR (p.from_name <> '' AND left(p.plain_username, length(p.from_name)) = p.from_name
                    AND substr(p.plain_username, length(p.from_name) + 1) ~ '^[0-9]*$'
                    AND NOT EXISTS (SELECT 1 FROM "UserLog" l
                                     WHERE l."userId" = p."id" AND l."action" = 'USERNAME_CHANGE' AND l."newValue" = p."username")))
    LOOP
        LOOP
            v_new := 'player-' || left(replace(gen_random_uuid()::text, '-', ''), 8);
            EXIT WHEN NOT EXISTS (SELECT 1 FROM "User" x WHERE x."username" = v_new);
        END LOOP;
        UPDATE "User" SET "username" = v_new WHERE "id" = v_user."id";
    END LOOP;
END $$;

-- ===== Phần 3: moment_daily_cap =====
-- V-20: tối đa 10 khoảnh khắc một người mỗi 24 giờ (tài liệu 48). Trigger đếm số dòng còn lại, mà job
-- mỗi giờ xoá ngay dòng đã thu hồi, nên gửi rồi thu hồi thì gửi được mãi. Nay dòng đã thu hồi cũng ở
-- lại tới khi đủ 24 giờ như mọi khoảnh khắc. Không ai đọc được nó: mọi câu đọc lọc "withdrawnAt" IS NULL.
CREATE OR REPLACE FUNCTION app_private.purge_moments(p_now timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_batch integer;
    v_moments integer := 0;
    v_reports integer;
    v_round integer := 0;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('game9k-purge-moments')) THEN
        RETURN jsonb_build_object('skipped', true);
    END IF;
    LOOP
        v_round := v_round + 1;
        WITH gone AS (
            DELETE FROM public."GroupMoment" m
             WHERE m."id" IN (SELECT g."id" FROM public."GroupMoment" g
                               WHERE g."expiresAt" <= p_now
                               LIMIT 5000)
            RETURNING m."id", m."kind", m."withdrawnAt",
                      (m."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS "day"
        ), views AS (
            SELECT g."day", g."kind", count(*) AS opens, count(v."challengedAt") AS challenges
              FROM gone g JOIN public."GroupMomentView" v ON v."momentId" = g."id"
             GROUP BY g."day", g."kind"
        ), sent AS (
            SELECT g."day", g."kind", count(*) AS sent, count(g."withdrawnAt") AS withdrawn
              FROM gone g GROUP BY g."day", g."kind"
        ), counted AS (
            INSERT INTO public."GroupMomentDay" AS d ("day", "kind", "sent", "opens", "challenges", "withdrawn")
            SELECT s."day", s."kind", s.sent, coalesce(v.opens, 0), coalesce(v.challenges, 0), s.withdrawn
              FROM sent s LEFT JOIN views v ON v."day" = s."day" AND v."kind" = s."kind"
            ON CONFLICT ("day", "kind") DO UPDATE
               SET "sent" = d."sent" + EXCLUDED."sent",
                   "opens" = d."opens" + EXCLUDED."opens",
                   "challenges" = d."challenges" + EXCLUDED."challenges",
                   "withdrawn" = d."withdrawn" + EXCLUDED."withdrawn"
            RETURNING 1
        )
        SELECT count(*) INTO v_batch FROM gone;
        v_moments := v_moments + v_batch;
        EXIT WHEN v_batch < 5000 OR v_round >= 20;
    END LOOP;

    DELETE FROM public."GroupMomentReport" r
     WHERE (r."status" <> 'PENDING' AND r."resolvedAt" < p_now - interval '90 days')
        OR (r."status" = 'PENDING' AND r."createdAt" < p_now - interval '180 days');
    GET DIAGNOSTICS v_reports = ROW_COUNT;

    RETURN jsonb_build_object('moments', v_moments, 'reports', v_reports);
END;
$function$;

REVOKE ALL ON FUNCTION app_private.purge_moments(timestamptz) FROM PUBLIC;

-- ===== Phần 4: xp_paid_once =====
-- H-2 và H-3 (báo cáo docs/bao-cao/test-logic-2026-12-23.md): XP "một lần" chỉ trả một lần.
--   * merge_player: +5 "lần đầu chơi game này" nhận ở cả khách lẫn tài khoản thì bù một dòng âm
--     MERGE_DEDUP, như các phần thưởng một lần khác (tài liệu 01 §3.6).
--   * ingest_events: mốc chuỗi 7, 30, 100 ngày không trả lại khi một ngày cũ hơn được gửi lên sau.
-- XP đã trả thừa trước đây giữ nguyên. Phần còn lại của hai hàm không đổi.
CREATE OR REPLACE FUNCTION app_private.merge_player(p_from uuid, p_into uuid)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
    v_from public."Player"%ROWTYPE;
    v_into public."Player"%ROWTYPE;
BEGIN
    IF p_from = p_into THEN
        RETURN;
    END IF;

    -- Lock both rows in a fixed order so two concurrent merges cannot deadlock.
    PERFORM 1 FROM public."Player" WHERE "id" IN (p_from, p_into) ORDER BY "id" FOR UPDATE;
    SELECT * INTO v_from FROM public."Player" WHERE "id" = p_from;
    SELECT * INTO v_into FROM public."Player" WHERE "id" = p_into;

    IF v_from."id" IS NULL OR v_into."id" IS NULL THEN
        RAISE EXCEPTION 'player_not_found' USING ERRCODE = 'P0002';
    END IF;
    IF v_from."status" = 'MERGED' AND v_from."mergedIntoId" = p_into THEN
        RETURN;
    END IF;
    IF v_from."status" <> 'GUEST' THEN
        RAISE EXCEPTION 'source_not_guest' USING ERRCODE = '42501';
    END IF;
    IF v_into."status" <> 'LINKED' THEN
        RAISE EXCEPTION 'target_not_linked' USING ERRCODE = '42501';
    END IF;

    -- Raw events: re-key, keep originPlayerId.
    UPDATE public."PlayEvent"  SET "playerId" = p_into WHERE "playerId" = p_from;
    UPDATE public."TrackEvent" SET "playerId" = p_into WHERE "playerId" = p_from;

    -- Per-game totals: sums, best score by the game's order, earliest/latest times.
    INSERT INTO public."PlayerGameStat" AS t
        ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt",
         "firstPlayedAt", "lastPlayedAt", "favorite", "pinned", "updatedAt")
    SELECT p_into, s."gameSlug", s."rounds", s."playMs", s."bestScore", s."bestScoreAt",
           s."firstPlayedAt", s."lastPlayedAt", s."favorite", false, now()
      FROM public."PlayerGameStat" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "gameSlug") DO UPDATE SET
        "rounds"        = t."rounds" + excluded."rounds",
        "playMs"        = t."playMs" + excluded."playMs",
        "bestScore"     = app_private.best_score(
                            (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                            t."bestScore", excluded."bestScore"),
        "bestScoreAt"   = CASE
                            WHEN excluded."bestScore" IS NULL THEN t."bestScoreAt"
                            WHEN t."bestScore" IS NULL THEN excluded."bestScoreAt"
                            WHEN t."bestScore" = excluded."bestScore" THEN least(t."bestScoreAt", excluded."bestScoreAt")
                            WHEN app_private.best_score(
                                   (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                                   t."bestScore", excluded."bestScore") = t."bestScore" THEN t."bestScoreAt"
                            ELSE excluded."bestScoreAt"
                          END,
        "firstPlayedAt" = least(t."firstPlayedAt", excluded."firstPlayedAt"),
        "lastPlayedAt"  = greatest(t."lastPlayedAt", excluded."lastPlayedAt"),
        "favorite"      = t."favorite" OR excluded."favorite",
        "updatedAt"     = now();
    DELETE FROM public."PlayerGameStat" WHERE "playerId" = p_from;

    INSERT INTO public."PlayerGameDay" AS t ("playerId", "gameSlug", "day", "rounds", "playMs", "bestScore")
    SELECT p_into, s."gameSlug", s."day", s."rounds", s."playMs", s."bestScore"
      FROM public."PlayerGameDay" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "day", "gameSlug") DO UPDATE SET
        "rounds"    = t."rounds" + excluded."rounds",
        "playMs"    = t."playMs" + excluded."playMs",
        "bestScore" = app_private.best_score(
                        (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                        t."bestScore", excluded."bestScore");
    DELETE FROM public."PlayerGameDay" WHERE "playerId" = p_from;

    INSERT INTO public."PlayerDay" AS t ("playerId", "day", "rounds", "playMs", "challengeDoneAt")
    SELECT p_into, s."day", s."rounds", s."playMs", s."challengeDoneAt"
      FROM public."PlayerDay" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "day") DO UPDATE SET
        "rounds"          = t."rounds" + excluded."rounds",
        "playMs"          = t."playMs" + excluded."playMs",
        "challengeDoneAt" = least(t."challengeDoneAt", excluded."challengeDoneAt");
    DELETE FROM public."PlayerDay" WHERE "playerId" = p_from;

    -- XP: re-key. Daily caps are not clawed back; a once-per-game reward earned
    -- on both players is offset once (append-only, so a negative row).
    UPDATE public."XpLedgerEntry" SET "playerId" = p_into, "userId" = v_into."userId" WHERE "playerId" = p_from;
    INSERT INTO public."XpLedgerEntry"
        ("userId", "playerId", "eventType", "xp", "source", "gameId", "playComboId", "utcDay", "idempotencyKey")
    SELECT v_into."userId", p_into, 'MERGE_DEDUP', -d."xp", d."source", d."gameId", d."playComboId",
           (now() AT TIME ZONE 'UTC')::date, 'merge-dedup:' || d."id"
      FROM public."XpLedgerEntry" d
     WHERE d."playerId" = p_into
       AND d."eventType" IN ('GAME_COMPLETED', 'REVIEW_CREATED', 'FIRST_RECORD', 'NEW_GAME_TRIED')
       AND EXISTS (
            SELECT 1 FROM public."XpLedgerEntry" k
             WHERE k."playerId" = p_into
               AND k."eventType" = d."eventType"
               AND k."source" IS NOT DISTINCT FROM d."source"
               AND k."gameId" IS NOT DISTINCT FROM d."gameId"
               AND k."playComboId" IS NOT DISTINCT FROM d."playComboId"
               AND (k."createdAt", k."id") < (d."createdAt", d."id"))
    ON CONFLICT ("idempotencyKey") DO NOTHING;

    -- Links the guest created now belong to the account.
    UPDATE public."ShareLink" SET "creatorPlayerId" = p_into WHERE "creatorPlayerId" = p_from;

    -- Self-invites revealed by the merge (inviter and invitee are one account).
    -- Checked first: it is the more specific reason.
    UPDATE public."Referral" r
       SET "status" = 'REJECTED_SELF'
      FROM public."ShareLink" s
     WHERE r."shareCode" = s."code"
       AND s."creatorPlayerId" = p_into
       AND (r."inviteePlayerId" IN (p_from, p_into)
            OR r."inviteePlayerId" IN (SELECT p."id" FROM public."Player" p WHERE p."mergedIntoId" = p_into))
       AND r."status" NOT LIKE 'REJECTED%';

    -- Referral where the guest was the invitee: an account that existed before
    -- the visit means the "new" player was not new.
    UPDATE public."Referral" r
       SET "status" = 'REJECTED_EXISTING'
     WHERE r."inviteePlayerId" = p_from
       AND v_into."createdAt" < r."visitedAt"
       AND r."status" NOT LIKE 'REJECTED%';
    INSERT INTO public."ChallengeAttempt" AS t ("shareCode", "playerId", "bestScore", "rounds", "firstAt", "lastAt")
    SELECT a."shareCode", p_into, a."bestScore", a."rounds", a."firstAt", a."lastAt"
      FROM public."ChallengeAttempt" a
     WHERE a."playerId" = p_from
    ON CONFLICT ("shareCode", "playerId") DO UPDATE SET
        "bestScore" = app_private.best_score(
                        (SELECT c."scoreOrder" FROM public."ShareLink" l
                           JOIN public."GameCuration" c ON c."gameSlug" = l."gameSlug"
                          WHERE l."code" = t."shareCode"),
                        t."bestScore", excluded."bestScore"),
        "rounds"    = t."rounds" + excluded."rounds",
        "firstAt"   = least(t."firstAt", excluded."firstAt"),
        "lastAt"    = greatest(t."lastAt", excluded."lastAt");
    DELETE FROM public."ChallengeAttempt" WHERE "playerId" = p_from;

    -- Groups need a signed-in player, so a guest normally has none; kept for safety.
    INSERT INTO public."FriendGroupMember" ("groupId", "playerId", "role", "nickname", "sharePaused", "joinedAt")
    SELECT m."groupId", p_into, m."role", m."nickname", m."sharePaused", m."joinedAt"
      FROM public."FriendGroupMember" m
     WHERE m."playerId" = p_from
    ON CONFLICT ("groupId", "playerId") DO NOTHING;
    DELETE FROM public."FriendGroupMember" WHERE "playerId" = p_from;
    UPDATE public."FriendGroup" SET "ownerPlayerId" = p_into WHERE "ownerPlayerId" = p_from;
    UPDATE public."FriendGroupInvite" SET "issuedByPlayerId" = p_into WHERE "issuedByPlayerId" = p_from;

    -- Derived per-player data is rebuilt, not merged.
    DELETE FROM public."PlayerSkillSnapshot" WHERE "playerId" = p_from;
    DELETE FROM public."PlayerProgress" WHERE "playerId" = p_from;

    UPDATE public."Player"
       SET "status" = 'MERGED', "mergedIntoId" = p_into, "userId" = v_into."userId",
           "secretHash" = NULL, "mergedAt" = now()
     WHERE "id" = p_from;

    PERFORM app_private.recompute_progress(p_into);
END;
$function$;

CREATE OR REPLACE FUNCTION app_private.ingest_events(p_player uuid, p_events jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
    v_player    public."Player"%ROWTYPE;
    v_now       TIMESTAMPTZ := now();
    v_e         JSONB;
    v_id        UUID;
    v_origin    UUID;
    v_type      TEXT;
    v_slug      TEXT;
    v_score     BIGINT;
    v_dur       INTEGER;
    v_at        TIMESTAMPTZ;
    v_day       DATE;
    v_flags     SMALLINT;
    v_rows      INTEGER;
    v_order     TEXT;
    v_limit     BIGINT;
    v_prev_best BIGINT;
    v_has_stat  BOOLEAN;
    v_day_ms    BIGINT;
    v_ch        public."DailyChallenge"%ROWTYPE;
    v_gd        public."PlayerGameDay"%ROWTYPE;
    v_done      BOOLEAN;
    v_prog      public."PlayerProgress"%ROWTYPE;
    v_m         INTEGER;
    v_awarded   BOOLEAN := false;
    v_ref_id    BIGINT;
    v_inviter   UUID;
    v_accepted  JSONB := '[]'::jsonb;
    v_rejected  JSONB := '[]'::jsonb;
BEGIN
    -- One batch per player at a time: projections are read-modify-write.
    SELECT * INTO v_player FROM public."Player" WHERE "id" = p_player FOR UPDATE;
    IF v_player."id" IS NULL OR v_player."status" = 'MERGED' THEN
        RAISE EXCEPTION 'player_not_writable' USING ERRCODE = '42501';
    END IF;
    UPDATE public."Player" SET "lastSeenAt" = v_now WHERE "id" = p_player;

    FOR v_e IN SELECT value FROM jsonb_array_elements(p_events) LOOP
        v_id     := (v_e->>'clientEventId')::uuid;
        v_origin := (v_e->>'originPlayerId')::uuid;

        IF v_origin <> p_player AND NOT EXISTS (
            SELECT 1 FROM public."Player" WHERE "id" = v_origin AND "mergedIntoId" = p_player) THEN
            v_rejected := v_rejected || jsonb_build_object('clientEventId', v_id, 'reason', 'foreign_origin', 'permanent', true);
            CONTINUE;
        END IF;

        v_at := (v_e->>'occurredAt')::timestamptz;
        v_flags := 0;
        IF v_at > v_now + interval '5 minutes' OR v_at < v_now - interval '30 days' THEN
            v_at := v_now;
            v_flags := 1;
        END IF;
        v_day := (v_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

        IF v_e->>'kind' = 'track' THEN
            INSERT INTO public."TrackEvent" ("clientEventId", "playerId", "name", "props", "day", "occurredAt")
            VALUES (v_id, p_player, v_e->>'name', coalesce(v_e->'props', '{}'::jsonb), v_day, v_at)
            ON CONFLICT ("clientEventId") DO NOTHING;
            v_accepted := v_accepted || to_jsonb(v_id);
            CONTINUE;
        END IF;

        v_type  := v_e->>'type';
        v_slug  := v_e->>'gameSlug';
        v_score := CASE WHEN v_type = 'ROUND_END' THEN (v_e->>'score')::bigint END;
        v_dur   := (v_e->>'durationMs')::integer;

        IF v_type = 'PLAY_TIME' THEN
            SELECT "playMs" INTO v_day_ms FROM public."PlayerDay" WHERE "playerId" = p_player AND "day" = v_day;
            IF coalesce(v_day_ms, 0) + coalesce(v_dur, 0) > 86400000 THEN
                v_flags := v_flags | 4;
            END IF;
        END IF;

        SELECT c."scoreOrder" INTO v_order FROM public."GameCuration" c WHERE c."gameSlug" = v_slug;
        v_order := coalesce(v_order, 'DESC');
        IF v_score IS NOT NULL THEN
            SELECT l."limitScore" INTO v_limit FROM public."GameScoreLimit" l
             WHERE l."gameSlug" = v_slug AND l."scoreOrder" = v_order;
            IF FOUND AND v_score <> v_limit
               AND app_private.best_score(v_order, v_limit, v_score) = v_score THEN
                v_flags := v_flags | 2;
            END IF;
        END IF;

        INSERT INTO public."PlayEvent"
            ("clientEventId", "playerId", "originPlayerId", "type", "gameSlug", "score", "durationMs", "day", "occurredAt", "flags")
        VALUES (v_id, p_player, v_origin, v_type, v_slug, v_score, v_dur, v_day, v_at, v_flags)
        ON CONFLICT ("clientEventId") DO NOTHING;
        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_accepted := v_accepted || to_jsonb(v_id);
        -- Duplicate (already applied) or over the daily ceiling (kept, not counted).
        IF v_rows = 0 OR (v_flags & 4) <> 0 THEN
            CONTINUE;
        END IF;

        -- The raw score stays in PlayEvent. From here on an implausible score
        -- counts as a round without a score: no best, no PERSONAL_BEST XP, no
        -- SCORE goal of the daily challenge.
        IF (v_flags & 2) <> 0 THEN
            v_score := NULL;
        END IF;

        SELECT s."bestScore" INTO v_prev_best FROM public."PlayerGameStat" s
         WHERE s."playerId" = p_player AND s."gameSlug" = v_slug;
        v_has_stat := FOUND;

        INSERT INTO public."PlayerGameStat" AS t
            ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt", "firstPlayedAt", "lastPlayedAt")
        VALUES (p_player, v_slug,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_score, CASE WHEN v_score IS NOT NULL THEN v_at END, v_at, v_at)
        ON CONFLICT ("playerId", "gameSlug") DO UPDATE SET
            "rounds"        = t."rounds" + excluded."rounds",
            "playMs"        = t."playMs" + excluded."playMs",
            "bestScore"     = app_private.best_score(v_order, t."bestScore", excluded."bestScore"),
            "bestScoreAt"   = CASE
                                WHEN excluded."bestScore" IS NOT NULL
                                 AND (t."bestScore" IS NULL
                                      OR app_private.best_score(v_order, t."bestScore", excluded."bestScore") <> t."bestScore")
                                THEN excluded."bestScoreAt" ELSE t."bestScoreAt" END,
            "firstPlayedAt" = least(t."firstPlayedAt", excluded."firstPlayedAt"),
            "lastPlayedAt"  = greatest(t."lastPlayedAt", excluded."lastPlayedAt"),
            "updatedAt"     = now();

        INSERT INTO public."PlayerGameDay" AS t ("playerId", "gameSlug", "day", "rounds", "playMs", "bestScore")
        VALUES (p_player, v_slug, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_score)
        ON CONFLICT ("playerId", "day", "gameSlug") DO UPDATE SET
            "rounds"    = t."rounds" + excluded."rounds",
            "playMs"    = t."playMs" + excluded."playMs",
            "bestScore" = app_private.best_score(v_order, t."bestScore", excluded."bestScore")
        RETURNING * INTO v_gd;

        INSERT INTO public."PlayerDay" AS t ("playerId", "day", "rounds", "playMs")
        VALUES (p_player, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END)
        ON CONFLICT ("playerId", "day") DO UPDATE SET
            "rounds" = t."rounds" + excluded."rounds",
            "playMs" = t."playMs" + excluded."playMs";

        -- XP (spec 02 §0.3). Keys carry the player or the event, so a retry or a
        -- merge never pays twice.
        IF NOT v_has_stat THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'NEW_GAME_TRIED', 5, v_day, v_slug,
                                              'newgame:' || p_player || ':' || v_slug, 5) OR v_awarded;
        END IF;
        IF v_type = 'ROUND_END' THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'ROUND_FINISHED', 2, v_day, v_slug,
                                              'round:' || v_id, 20) OR v_awarded;
            IF v_score IS NOT NULL AND v_prev_best IS NOT NULL
               AND app_private.best_score(v_order, v_prev_best, v_score) <> v_prev_best THEN
                v_awarded := app_private.award_xp(p_player, v_player."userId", 'PERSONAL_BEST', 5, v_day, v_slug,
                                                  'pb:' || v_id, 5) OR v_awarded;
            END IF;
            -- C1: the invitee finished a first round.
            UPDATE public."Referral" SET "status" = 'PLAYED', "firstPlayAt" = v_at
             WHERE "inviteePlayerId" = p_player AND "status" = 'VISITED';
        END IF;
        -- C1: back on a later Vietnam day = qualified. The inviter is rewarded
        -- (cosmetics only) for at most 5 qualified invitees per Vietnam month;
        -- the 6th and later become REJECTED_CAP, which still counts toward K.
        SELECT r."id", s."creatorPlayerId" INTO v_ref_id, v_inviter
          FROM public."Referral" r JOIN public."ShareLink" s ON s."code" = r."shareCode"
         WHERE r."inviteePlayerId" = p_player AND r."status" = 'PLAYED'
           AND v_day > (r."visitedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
        IF v_ref_id IS NOT NULL THEN
            SELECT count(*) INTO v_rows
              FROM public."Referral" r JOIN public."ShareLink" s ON s."code" = r."shareCode"
             WHERE s."creatorPlayerId" = v_inviter AND r."status" = 'QUALIFIED'
               AND date_trunc('month', r."qualifiedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')
                   = date_trunc('month', v_at AT TIME ZONE 'Asia/Ho_Chi_Minh');
            UPDATE public."Referral"
               SET "status" = CASE WHEN v_rows >= 5 THEN 'REJECTED_CAP' ELSE 'QUALIFIED' END,
                   "qualifiedAt" = v_at,
                   "rewardGrantedAt" = CASE WHEN v_rows >= 5 THEN NULL ELSE v_at END
             WHERE "id" = v_ref_id;
            v_ref_id := NULL;
        END IF;

        -- C2: a finished round of a challenged game counts toward every open
        -- challenge this player accepted for it (best score kept). Scores the
        -- server flagged as implausible never count.
        IF v_type = 'ROUND_END' AND (v_flags & 2) = 0 THEN
            UPDATE public."ChallengeAttempt" a
               SET "rounds"    = a."rounds" + 1,
                   "bestScore" = CASE WHEN v_score IS NULL THEN a."bestScore"
                                      WHEN a."bestScore" IS NULL THEN v_score
                                      ELSE app_private.best_score(v_order, a."bestScore", v_score) END,
                   "lastAt"    = greatest(a."lastAt", v_at)
              FROM public."ShareLink" l
             WHERE a."shareCode" = l."code" AND a."playerId" = p_player
               AND l."gameSlug" = v_slug AND v_at >= a."firstAt"
               AND (l."expiresAt" IS NULL OR v_at <= l."expiresAt");
        END IF;

        -- B3: daily challenge for this game and day.
        SELECT * INTO v_ch FROM public."DailyChallenge" WHERE "day" = v_day AND "gameSlug" = v_slug;
        IF FOUND THEN
            v_done := CASE v_ch."goal"
                WHEN 'SCORE'        THEN v_score IS NOT NULL
                                         AND app_private.best_score(v_order, v_score, v_ch."target") = v_score
                WHEN 'ROUNDS'       THEN v_gd."rounds" >= v_ch."target"
                WHEN 'PLAY_MINUTES' THEN v_gd."playMs" >= v_ch."target" * 60000
                ELSE false END;
            IF v_done THEN
                UPDATE public."PlayerDay" SET "challengeDoneAt" = v_at
                 WHERE "playerId" = p_player AND "day" = v_day AND "challengeDoneAt" IS NULL;
                GET DIAGNOSTICS v_rows = ROW_COUNT;
                IF v_rows > 0 THEN
                    v_awarded := app_private.award_xp(p_player, v_player."userId", 'DAILY_CHALLENGE_DONE', 20, v_day, v_slug,
                                                      'daily:' || p_player || ':' || v_day, 1) OR v_awarded;
                END IF;
            END IF;
        END IF;
    END LOOP;

    PERFORM app_private.recompute_progress(p_player);

    -- Streak milestones, once per milestone per run of days.
    SELECT * INTO v_prog FROM public."PlayerProgress" WHERE "playerId" = p_player;
    IF v_prog."streakStartDay" IS NOT NULL THEN
        FOREACH v_m IN ARRAY ARRAY[7, 30, 100] LOOP
            -- Paid already in this run of days: an older day synced later (or a merge) moves the
            -- run's first day back, and with it the key, but it is still the same run.
            IF v_prog."currentStreak" >= v_m AND NOT EXISTS (
                SELECT 1 FROM public."XpLedgerEntry" x
                 WHERE x."playerId" = p_player AND x."eventType" = 'STREAK_MILESTONE'
                   AND split_part(x."idempotencyKey", ':', 3) = v_m::text
                   AND split_part(x."idempotencyKey", ':', 4) >= v_prog."streakStartDay"::text) THEN
                IF app_private.award_xp(p_player, v_player."userId", 'STREAK_MILESTONE', 30,
                                        (v_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, NULL,
                                        'streak:' || p_player || ':' || v_m || ':' || v_prog."streakStartDay", NULL) THEN
                    v_awarded := true;
                    PERFORM app_private.recompute_progress(p_player);
                END IF;
            END IF;
        END LOOP;
    END IF;

    RETURN jsonb_build_object('accepted', v_accepted, 'rejected', v_rejected);
END;
$function$;

REVOKE ALL ON FUNCTION app_private.merge_player(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.ingest_events(uuid, jsonb) FROM PUBLIC;

-- ===== Phần 5: week_board_plausible_days =====
-- H-16: bảng xếp hạng tuần. Một ngày có điểm vô lý (lưu trước khi có giới hạn) từng làm người chơi
-- mất khỏi cả bảng tuần, vì hàm lấy điểm cao nhất tuần rồi mới lọc. Nay lọc từng ngày trước.
-- Bảng ngày không đổi; bảng "mọi lúc" vẫn lọc kỷ lục như cũ.
CREATE OR REPLACE FUNCTION app_private.leaderboard_scores(p_game text, p_from date, p_to date)
 RETURNS TABLE("playerId" uuid, score bigint, "sortKey" numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    WITH cfg AS (
        SELECT coalesce((SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = p_game), 'DESC') AS ord
    ), lim AS (
        SELECT l."limitScore" FROM public."GameScoreLimit" l, cfg
         WHERE l."gameSlug" = p_game AND l."scoreOrder" = cfg.ord
    ), raw AS (
        SELECT d."playerId",
               CASE WHEN cfg.ord = 'ASC' THEN min(d."bestScore") ELSE max(d."bestScore") END AS score
          FROM public."PlayerGameDay" d, cfg
         WHERE p_from IS NOT NULL AND d."gameSlug" = p_game
           AND d."day" BETWEEN p_from AND p_to AND d."bestScore" IS NOT NULL
           AND NOT EXISTS (
                SELECT 1 FROM lim
                 WHERE CASE WHEN cfg.ord = 'ASC' THEN d."bestScore" < lim."limitScore" ELSE d."bestScore" > lim."limitScore" END)
         GROUP BY d."playerId", cfg.ord
        UNION ALL
        SELECT s."playerId", s."bestScore"
          FROM public."PlayerGameStat" s
         WHERE p_from IS NULL AND s."gameSlug" = p_game AND s."bestScore" IS NOT NULL
    )
    SELECT r."playerId", r.score,
           CASE WHEN cfg.ord = 'ASC' THEN r.score::numeric ELSE -r.score::numeric END
      FROM raw r
      JOIN public."Player" p ON p."id" = r."playerId"
      LEFT JOIN public."User" u ON u."id" = p."userId"
     CROSS JOIN cfg
     WHERE p."status" <> 'MERGED'
       AND NOT coalesce(u."isBanned", false)
       AND (cfg.ord = 'DESC' OR r.score > 0)
       AND NOT EXISTS (
            SELECT 1 FROM lim
             WHERE CASE WHEN cfg.ord = 'ASC' THEN r.score < lim."limitScore" ELSE r.score > lim."limitScore" END)
$function$;

REVOKE ALL ON FUNCTION app_private.leaderboard_scores(text, date, date) FROM PUBLIC;

-- ===== Phần 6: tet_daily_no_dice =====
-- V-16 (luật A2, docs/quy-tac/02): game gieo xúc xắc không đặt ở trang chủ, mà trang chủ hiện thử thách
-- của ngày. Hai ngày Tết 2027 đang xếp Ludo và Rắn và thang: đổi sang game tự làm, giữ mục tiêu 3 lượt.
-- 06/02 (mùng 1 Tết): Ô ăn quan, trò chơi dân gian. 08/02: Chip Taxi xếp xe, màn ngắn, cả nhà chơi được.
-- Chỉ đổi khi ngày đó còn đúng game cũ (admin đã đổi thì giữ) và chưa tới.
UPDATE "DailyChallenge" d
   SET "gameSlug" = v.new_slug, "goal" = 'ROUNDS', "target" = 3, "skill" = 'LOGIC'
  FROM (VALUES
    (DATE '2027-02-06', 'ludo-legend',        'g9k-o-an-quan'),
    (DATE '2027-02-08', 'snakes-and-ladders', 'g9k-chip-taxi-puzzle')
  ) AS v(day, old_slug, new_slug)
 WHERE d."day" = v.day AND d."gameSlug" = v.old_slug
   AND d."day" > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
