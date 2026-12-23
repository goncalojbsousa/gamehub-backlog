-- Migration 20270126090000_logic_audit_fixes (docs/bao-cao/test-logic-2026-12-23.md).
DO $$
DECLARE
    s text; n int; g uuid; a uuid := '00000000-0000-4000-8000-00000000fa01'; b uuid := '00000000-0000-4000-8000-00000000fa02'; i int; ok boolean := false;
BEGIN
    -- V-17: chín game đã gỡ, không game nào còn trên kệ.
    SELECT count(*) INTO n FROM "GameCuration" WHERE "shelf" = 'REMOVED' AND "hiddenReason" IN ('Gỡ hẳn: vòng quay, rút thưởng may rủi', 'Gỡ hẳn: có ma quỷ');
    IF n <> 9 THEN RAISE EXCEPTION 'V-17 removed: %', n; END IF;

    -- V-16: không còn game xúc xắc trong lịch từ nay về sau.
    SELECT string_agg("day"::text, ', ') INTO s FROM "DailyChallenge" WHERE "gameSlug" IN ('ludo-legend', 'snakes-and-ladders') AND "day" > DATE '2026-12-23';
    IF s IS NOT NULL THEN RAISE EXCEPTION 'V-16 dice days left: %', s; END IF;
    SELECT string_agg("gameSlug", ',' ORDER BY "day") INTO s FROM "DailyChallenge" WHERE "day" IN (DATE '2027-02-06', DATE '2027-02-08');
    IF s <> 'g9k-o-an-quan,g9k-chip-taxi-puzzle' THEN RAISE EXCEPTION 'V-16 new games: %', s; END IF;

    -- H-16: một ngày điểm vô lý không làm mất cả tuần.
    INSERT INTO "Player"("id", "status", "secretHash") VALUES (a, 'GUEST', repeat('a', 64)), (b, 'GUEST', repeat('b', 64));
    INSERT INTO "GameCuration"("gameSlug", "shelf", "scoreOrder", "updatedAt") VALUES ('la-desc', 'SHELF', 'DESC', now()), ('la-asc', 'SHELF', 'ASC', now());
    INSERT INTO "GameScoreLimit"("gameSlug", "scoreOrder", "limitScore", "samples", "computedOn") VALUES
        ('la-desc', 'DESC', 5000, 1000, '2026-12-20'), ('la-asc', 'ASC', 10, 1000, '2026-12-20');
    INSERT INTO "PlayerGameDay"("playerId", "gameSlug", "day", "rounds", "bestScore") VALUES
        (a, 'la-desc', '2026-12-21', 1, 999999), (a, 'la-desc', '2026-12-22', 1, 3000), (b, 'la-desc', '2026-12-22', 1, 999999),
        (a, 'la-asc', '2026-12-21', 1, 1), (a, 'la-asc', '2026-12-22', 1, 40);
    SELECT string_agg("playerId"::text || '=' || score, ',') INTO s FROM app_private.leaderboard_scores('la-desc', '2026-12-21', '2026-12-27');
    IF s IS DISTINCT FROM a::text || '=3000' THEN RAISE EXCEPTION 'H-16 week: %', s; END IF;
    SELECT string_agg(score::text, ',') INTO s FROM app_private.leaderboard_scores('la-asc', '2026-12-21', '2026-12-27');
    IF s IS DISTINCT FROM '40' THEN RAISE EXCEPTION 'H-16 week, fewer is better: %', s; END IF;
    SELECT count(*) INTO n FROM app_private.leaderboard_scores('la-desc', '2026-12-21', '2026-12-21');
    IF n <> 0 THEN RAISE EXCEPTION 'H-16 day board: %', n; END IF;

    -- V-20: gửi, thu hồi, dọn, gửi tiếp: vẫn chỉ 10 trong 24 giờ.
    INSERT INTO "FriendGroup"("name", "ownerPlayerId") VALUES ('LA', a) RETURNING "id" INTO g;
    INSERT INTO "FriendGroupMember"("groupId", "playerId", "nickname", "role") VALUES (g, a, 'A', 'OWNER') ON CONFLICT DO NOTHING;
    FOR i IN 1..10 LOOP
        INSERT INTO "GroupMoment"("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'la-' || i, 'cheer', 'FUN');
        UPDATE "GroupMoment" SET "withdrawnAt" = now() WHERE "senderPlayerId" = a AND "withdrawnAt" IS NULL;
        PERFORM app_private.purge_moments(now());
    END LOOP;
    BEGIN
        INSERT INTO "GroupMoment"("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'la-11', 'cheer', 'FUN');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.slow_down';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'V-20: an eleventh moment went through'; END IF;
END $$;
