-- Khoảnh khắc Game9K (20270118090000_group_moments): xem 1 lần, hết hạn lúc đọc, xoá hẳn,
-- rời nhóm thì xoá, giới hạn gửi, 24 giờ không kéo dài được, báo cáo và tự khoá, RLS.
DO $$
DECLARE
    a uuid := gen_random_uuid();  -- người gửi
    b uuid := gen_random_uuid();  -- người nhận
    c uuid := gen_random_uuid();  -- người nhận thứ hai
    d uuid := gen_random_uuid();  -- người ngoài nhóm
    e uuid := gen_random_uuid();  -- người báo cáo thứ ba
    g uuid;
    m1 uuid;
    m2 uuid;
    r jsonb;
    n int;
    ok boolean;
    i int;
BEGIN
    FOREACH g IN ARRAY ARRAY[a, b, c, d, e] LOOP
        INSERT INTO "User" ("id") VALUES (g);
        INSERT INTO "Player" ("id", "status", "userId") VALUES (g, 'LINKED', g);
    END LOOP;
    INSERT INTO "FriendGroup" ("name", "kind", "ownerPlayerId") VALUES ('Nhà mình', 'FAMILY', a) RETURNING "id" INTO g;
    INSERT INTO "FriendGroupMember" ("groupId", "playerId", "role", "nickname") VALUES
        (g, a, 'OWNER', 'An'), (g, b, 'MEMBER', 'Bố'), (g, c, 'MEMBER', 'Mi'), (g, e, 'MEMBER', 'Em');

    -- Kênh 'moment' được nhận trong ShareLink; kênh lạ vẫn bị chặn.
    INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "gameSlug", "score", "expiresAt")
    VALUES ('mmtTest0001', 'CHALLENGE', a, 'moment', 'g9k-2048', 12480, now() + interval '7 days');
    ok := false;
    BEGIN
        INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel") VALUES ('mmtTest0002', 'GAME', a, 'pigeon');
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: unknown share channel accepted'; END IF;

    -- Gửi: giờ do database đặt, client không kéo dài được hạn.
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "score", "isRecord", "note", "createdAt", "expiresAt")
    VALUES (g, a, 'SCORE', 'g9k-2048', 12480, true, 'BEAT', now() - interval '3 days', now() + interval '30 days')
    RETURNING "id" INTO m1;
    IF (SELECT "expiresAt" FROM "GroupMoment" WHERE "id" = m1) <> now() + interval '24 hours'
       OR (SELECT "createdAt" FROM "GroupMoment" WHERE "id" = m1) <> now() THEN
        RAISE EXCEPTION 'moments: createdAt/expiresAt not set by the database';
    END IF;

    -- Hình dạng sai bị chặn.
    FOR i IN 1..5 LOOP
        ok := false;
        BEGIN
            CASE i
            WHEN 1 THEN INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "note") VALUES (g, b, 'SCORE', 'x', 'BEAT');
            WHEN 2 THEN INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, b, 'CHEER', 'x', 'cheer', 'HELLO');
            WHEN 3 THEN INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, b, 'CHEER', 'x', 'dance', 'FUN');
            WHEN 4 THEN INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "scene", "note") VALUES (g, b, 'SCENE', 'x', jsonb_build_object('t', repeat('x', 3000)), 'FUN');
            WHEN 5 THEN INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, b, 'PHOTO', 'x', 'cheer', 'FUN');
            END CASE;
        EXCEPTION WHEN check_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'moments: bad row % was accepted', i; END IF;
    END LOOP;
    -- Người ngoài nhóm không gửi được (khoá ngoại tới thành viên).
    ok := false;
    BEGIN
        INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, d, 'CHEER', 'x', 'cheer', 'FUN');
    EXCEPTION WHEN foreign_key_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: an outsider sent into the group'; END IF;

    -- Nội dung không sửa được, hạn không kéo dài được.
    ok := false;
    BEGIN
        UPDATE "GroupMoment" SET "score" = 99999 WHERE "id" = m1;
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: content was edited'; END IF;
    ok := false;
    BEGIN
        UPDATE "GroupMoment" SET "expiresAt" = now() + interval '20 hours' WHERE "id" = m1;
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: expiry was moved'; END IF;
    UPDATE "GroupMoment" SET "challengeCode" = 'mmtTest0001' WHERE "id" = m1;

    -- Xem 1 lần: lần đầu có nội dung, lần sau "seen".
    r := app_private.open_moment(m1, b, now());
    IF r->>'status' <> 'ok' OR (r->'moment'->>'score')::bigint <> 12480 OR r->'moment'->>'nickname' <> 'An' THEN
        RAISE EXCEPTION 'moments: first open %', r;
    END IF;
    r := app_private.open_moment(m1, b, now());
    IF r->>'status' <> 'seen' OR r ? 'moment' THEN RAISE EXCEPTION 'moments: second open gave %', r; END IF;
    -- Người gửi xem của mình: không ghi lượt xem.
    r := app_private.open_moment(m1, a, now());
    IF r->>'status' <> 'own' THEN RAISE EXCEPTION 'moments: own open %', r; END IF;
    IF (SELECT count(*) FROM "GroupMomentView" WHERE "momentId" = m1) <> 1 THEN RAISE EXCEPTION 'moments: view count wrong'; END IF;
    -- Người ngoài nhóm: "missing".
    r := app_private.open_moment(m1, d, now());
    IF r->>'status' <> 'missing' THEN RAISE EXCEPTION 'moments: outsider open %', r; END IF;

    -- Ẩn người gửi, tắt nhóm: "missing" và không tốn lượt xem.
    INSERT INTO "GroupMomentMute" ("groupId", "playerId", "mutedPlayerId") VALUES (g, c, a);
    r := app_private.open_moment(m1, c, now());
    IF r->>'status' <> 'missing' THEN RAISE EXCEPTION 'moments: muted open %', r; END IF;
    DELETE FROM "GroupMomentMute" WHERE "playerId" = c;
    UPDATE "FriendGroupMember" SET "momentsOff" = true WHERE "groupId" = g AND "playerId" = c;
    r := app_private.open_moment(m1, c, now());
    IF r->>'status' <> 'missing' THEN RAISE EXCEPTION 'moments: moments-off open %', r; END IF;
    UPDATE "FriendGroupMember" SET "momentsOff" = false WHERE "groupId" = g AND "playerId" = c;

    -- Hết hạn lúc đọc: đúng 24 giờ là không ai mở được nữa, kể cả khi chưa xoá.
    r := app_private.open_moment(m1, c, now() + interval '24 hours');
    IF r->>'status' <> 'expired' THEN RAISE EXCEPTION 'moments: open after 24 h %', r; END IF;

    -- Cùng game, cùng loại, cùng nhóm trong 2 phút: chặn (một lượt một lần).
    ok := false;
    BEGIN
        INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "score", "note") VALUES (g, a, 'SCORE', 'g9k-2048', 13000, 'BEAT');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.again';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: same round sent twice'; END IF;

    -- Tối đa 3 đang sống mỗi người mỗi nhóm: cái thứ tư thu hồi cái cũ nhất.
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-a', 'cheer', 'FUN');
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-b', 'wave', 'FUN');
    -- Cho m1 cũ hơn để thứ tự rõ ràng (đi vòng trigger bằng cách tắt nó trong test).
    ALTER TABLE "GroupMoment" DISABLE TRIGGER "group_moment_guard";
    UPDATE "GroupMoment" SET "createdAt" = now() - interval '1 hour', "expiresAt" = now() + interval '23 hours' WHERE "id" = m1;
    ALTER TABLE "GroupMoment" ENABLE TRIGGER "group_moment_guard";
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-c', 'point', 'FUN') RETURNING "id" INTO m2;
    IF (SELECT "withdrawnAt" FROM "GroupMoment" WHERE "id" = m1) IS NULL THEN RAISE EXCEPTION 'moments: oldest not withdrawn by the fourth'; END IF;
    IF (SELECT count(*) FROM "GroupMoment" WHERE "senderPlayerId" = a AND "withdrawnAt" IS NULL) <> 3 THEN RAISE EXCEPTION 'moments: more than 3 live'; END IF;
    r := app_private.open_moment(m1, c, now());
    IF r->>'status' <> 'expired' THEN RAISE EXCEPTION 'moments: withdrawn still opens %', r; END IF;
    -- Thu hồi chỉ một lần.
    ok := false;
    BEGIN
        UPDATE "GroupMoment" SET "withdrawnAt" = NULL WHERE "id" = m1;
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: withdrawal undone'; END IF;

    -- Tối đa 10 mỗi 24 giờ trên mọi nhóm (đã gửi 4).
    FOR i IN 1..6 LOOP
        INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-n' || i, 'cheer', 'FUN');
    END LOOP;
    ok := false;
    BEGIN
        INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-n11', 'cheer', 'FUN');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.slow_down';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: eleventh moment in a day accepted'; END IF;

    -- Báo cáo: giờ và trạng thái do database đặt; mỗi người một lần mỗi khoảnh khắc.
    INSERT INTO "GroupMomentReport" ("momentId", "groupId", "reporterPlayerId", "reportedPlayerId", "reason", "snapshot", "status")
    VALUES (m2, g, b, a, 'SPAM', '{"kind":"CHEER"}', 'RESOLVED');
    IF (SELECT "status" FROM "GroupMomentReport" WHERE "reporterPlayerId" = b) <> 'PENDING' THEN RAISE EXCEPTION 'moments: report status set by client'; END IF;
    ok := false;
    BEGIN
        INSERT INTO "GroupMomentReport" ("momentId", "groupId", "reporterPlayerId", "reportedPlayerId", "reason", "snapshot") VALUES (m2, g, b, a, 'MEAN', '{}');
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: same report twice'; END IF;
    -- Ba người khác nhau trong 24 giờ: quyền gửi tự khoá.
    INSERT INTO "GroupMomentReport" ("momentId", "groupId", "reporterPlayerId", "reportedPlayerId", "reason", "snapshot") VALUES (m2, g, c, a, 'SPAM', '{}');
    IF (SELECT "momentsBlockedUntil" FROM "Player" WHERE "id" = a) IS NOT NULL THEN RAISE EXCEPTION 'moments: blocked after two reports'; END IF;
    INSERT INTO "GroupMomentReport" ("momentId", "groupId", "reporterPlayerId", "reportedPlayerId", "reason", "snapshot") VALUES (m2, g, e, a, 'MEAN', '{}');
    IF (SELECT "momentsBlockedUntil" FROM "Player" WHERE "id" = a) < now() + interval '23 hours' THEN RAISE EXCEPTION 'moments: not blocked after three reports'; END IF;
    DELETE FROM "GroupMoment" WHERE "senderPlayerId" = a AND "createdAt" > now() - interval '1 minute' AND "id" <> m2;
    ok := false;
    BEGIN
        INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, a, 'CHEER', 'g9k-z', 'cheer', 'FUN');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'moment.blocked';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'moments: blocked sender could send'; END IF;

    -- Xoá: hết hạn và đã thu hồi đi hẳn (lượt xem theo), số tổng theo ngày còn lại; báo cáo còn, mất liên kết.
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, b, 'CHEER', 'g9k-live', 'cheer', 'TOGETHER');
    UPDATE "GroupMomentView" SET "challengedAt" = now() WHERE "momentId" = m1;
    r := app_private.purge_moments(now() + interval '25 hours');
    IF (SELECT count(*) FROM "GroupMoment") <> 0 OR (SELECT count(*) FROM "GroupMomentView") <> 0 THEN
        RAISE EXCEPTION 'moments: purge left rows %', r;
    END IF;
    IF (SELECT sum("sent") FROM "GroupMomentDay") <> (r->>'moments')::int
       OR (SELECT sum("opens") FROM "GroupMomentDay") <> 1
       OR (SELECT sum("challenges") FROM "GroupMomentDay") <> 1 THEN
        RAISE EXCEPTION 'moments: day totals wrong % %', r, (SELECT jsonb_agg(d) FROM "GroupMomentDay" d);
    END IF;
    IF (SELECT count(*) FROM "GroupMomentReport" WHERE "momentId" IS NULL) <> 3 THEN RAISE EXCEPTION 'moments: reports lost with the moment'; END IF;
    -- Một khoảnh khắc chưa hết hạn thì không bị xoá.
    UPDATE "Player" SET "momentsBlockedUntil" = NULL WHERE "id" = a;
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, b, 'CHEER', 'g9k-live2', 'cheer', 'RELAX');
    PERFORM app_private.purge_moments(now() + interval '23 hours');
    IF (SELECT count(*) FROM "GroupMoment") <> 1 THEN RAISE EXCEPTION 'moments: a live moment was purged'; END IF;
    -- Báo cáo đã xử lý quá 90 ngày thì xoá.
    UPDATE "GroupMomentReport" SET "status" = 'DISMISSED', "resolvedAt" = now() - interval '91 days' WHERE "reporterPlayerId" = b;
    r := app_private.purge_moments(now());
    IF (r->>'reports')::int <> 1 OR (SELECT count(*) FROM "GroupMomentReport") <> 2 THEN RAISE EXCEPTION 'moments: old report kept %', r; END IF;

    -- Job đêm gọi việc xoá.
    INSERT INTO "GroupMoment" ("groupId", "senderPlayerId", "kind", "gameSlug", "chipPose", "note") VALUES (g, c, 'CHEER', 'g9k-night', 'cheer', 'FUN') RETURNING "id" INTO m2;
    UPDATE "GroupMoment" SET "withdrawnAt" = now() WHERE "id" = m2;
    -- Đã thu hồi vẫn nằm lại tới đủ 24 giờ, để giới hạn 10 mỗi ngày đếm đúng (V-20); không ai mở được.
    PERFORM app_private.purge_moments(now());
    IF NOT EXISTS (SELECT 1 FROM "GroupMoment" WHERE "id" = m2) THEN RAISE EXCEPTION 'moments: a withdrawn one was purged before 24 hours'; END IF;
    r := app_private.nightly(now() + interval '25 hours');
    IF NOT (r ? 'moments') OR EXISTS (SELECT 1 FROM "GroupMoment" WHERE "id" = m2) THEN RAISE EXCEPTION 'moments: nightly did not purge %', r; END IF;

    -- Rời nhóm: mọi khoảnh khắc mình gửi trong nhóm đi theo.
    DELETE FROM "FriendGroupMember" WHERE "groupId" = g AND "playerId" = b;
    IF (SELECT count(*) FROM "GroupMoment" WHERE "senderPlayerId" = b) <> 0 THEN RAISE EXCEPTION 'moments: kept after leaving'; END IF;

    -- RLS bật, anon và authenticated không có quyền.
    SELECT count(*) INTO n FROM pg_class
     WHERE relname IN ('GroupMoment', 'GroupMomentView', 'GroupMomentMute', 'GroupMomentReport', 'GroupMomentDay') AND relrowsecurity;
    IF n <> 5 THEN RAISE EXCEPTION 'moments: RLS off on % tables', 5 - n; END IF;
    IF has_table_privilege('anon', '"GroupMoment"', 'SELECT') OR has_table_privilege('authenticated', '"GroupMomentView"', 'INSERT')
       OR has_function_privilege('anon', 'app_private.open_moment(uuid, uuid, timestamptz)', 'EXECUTE') THEN
        RAISE EXCEPTION 'moments: anon or authenticated can reach moments';
    END IF;
END $$;
