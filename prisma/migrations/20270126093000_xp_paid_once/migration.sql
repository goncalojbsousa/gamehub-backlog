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
