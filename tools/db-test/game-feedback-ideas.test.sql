-- Góp ý theo từng game (20270124090000_game_feedback_ideas): thẻ, ý tưởng, "+1", gắn vào tin, thẻ chia sẻ.
CREATE FUNCTION pg_temp.fails(q text, want text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    BEGIN
        EXECUTE q;
    EXCEPTION WHEN OTHERS THEN
        IF SQLERRM NOT LIKE '%' || want || '%' THEN
            RAISE EXCEPTION 'game_voice: "%" failed with "%", expected "%"', q, SQLERRM, want;
        END IF;
        RETURN;
    END;
    RAISE EXCEPTION 'game_voice: accepted "%"', q;
END $$;

DO $$
DECLARE
    a text := repeat('a', 64);
    b text := repeat('b', 64);
    u uuid;
    looks bigint;
    own bigint;
    i RECORD;
    v RECORD;
    s bigint;
    n int;
    t text;
BEGIN
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;

    -- Thẻ: đủ ba nhóm thẻ chung; thẻ riêng thuộc một game; thẻ không game mà không mã, hoặc có cả hai, bị chặn.
    SELECT count(DISTINCT "kind") INTO n FROM "GameFeedbackTag" WHERE "gameSlug" IS NULL;
    IF n <> 3 THEN RAISE EXCEPTION 'game_voice: common tags cover % groups', n; END IF;
    SELECT "id" INTO looks FROM "GameFeedbackTag" WHERE "code" = 'looks';
    INSERT INTO "GameFeedbackTag" ("gameSlug", "kind", "label", "labelEn") VALUES ('g9k-pond-drop', 'IDEA', '  Thêm con trùng roi  ', '  ') RETURNING "id" INTO own;
    IF (SELECT "label" || coalesce("labelEn", '-') FROM "GameFeedbackTag" WHERE "id" = own) <> 'Thêm con trùng roi-' THEN RAISE EXCEPTION 'game_voice: tag not trimmed'; END IF;
    PERFORM pg_temp.fails($q$INSERT INTO "GameFeedbackTag" ("kind", "label") VALUES ('IDEA', 'Không của game nào')$q$, 'scope_check');
    PERFORM pg_temp.fails($q$INSERT INTO "GameFeedbackTag" ("gameSlug", "kind", "label") VALUES ('x', 'CHAT', 'Loại lạ')$q$, 'kind_check');
    PERFORM pg_temp.fails($q$INSERT INTO "GameFeedbackTag" ("gameSlug", "kind", "label") VALUES ('g9k-pond-drop', 'IDEA', 'Thêm con trùng roi')$q$, 'game_label_key');
    PERFORM pg_temp.fails(format('UPDATE "GameFeedbackTag" SET "gameSlug" = ''khac'' WHERE "id" = %s', own), 'game_tag.frozen');

    -- Bấm thẻ: một lần mỗi người gửi, mỗi thẻ, mỗi game; người khác hoặc game khác vẫn được.
    INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey", "createdAt") VALUES (looks, 'g9k-2048', a, now() - interval '1 year');
    IF EXISTS (SELECT 1 FROM "GameFeedbackTap" WHERE "createdAt" <> now()) THEN RAISE EXCEPTION 'game_voice: client set the tap time'; END IF;
    PERFORM pg_temp.fails(format('INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (%s, ''g9k-2048'', %L)', looks, a), 'once_key');
    INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (looks, 'g9k-2048', b), (looks, 'g9k-pond-drop', a), (own, 'g9k-pond-drop', a);
    -- Thẻ riêng của game khác, hoặc thẻ đã ẩn: không bấm được; số đếm cũ còn nguyên.
    PERFORM pg_temp.fails(format('INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (%s, ''g9k-2048'', %L)', own, b), 'game_tap.tag');
    UPDATE "GameFeedbackTag" SET "active" = false WHERE "id" = own;
    PERFORM pg_temp.fails(format('INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (%s, ''g9k-pond-drop'', %L)', own, b), 'game_tap.tag');
    IF (SELECT count(*) FROM "GameFeedbackTap" WHERE "tagId" = own) <> 1 THEN RAISE EXCEPTION 'game_voice: hiding a tag lost its count'; END IF;
    PERFORM pg_temp.fails(format('INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (%s, ''g9k-2048'', ''1.2.3.4'')', looks), 'senderKey_check');
    PERFORM pg_temp.fails('UPDATE "GameFeedbackTap" SET "gameSlug" = ''khac''', 'game_tap.frozen');
    -- 60 lượt một giờ.
    FOR n IN 1..60 LOOP
        INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (looks, 'game-' || n, repeat('c', 64));
    END LOOP;
    PERFORM pg_temp.fails(format('INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (%s, ''game-61'', %L)', looks, repeat('c', 64)), 'game_tap.rate');

    -- Ý tưởng: "chưa làm" bắt buộc có lý do; game không đổi được.
    INSERT INTO "GameIdea" ("gameSlug", "title", "changedAt") VALUES ('g9k-pond-drop', '  Thêm chế độ hai người  ', now()) RETURNING * INTO i;
    IF i."title" <> 'Thêm chế độ hai người' OR i."status" <> 'REVIEW' OR i."changedAt" IS NOT NULL THEN RAISE EXCEPTION 'game_voice: new idea %', row_to_json(i); END IF;
    PERFORM pg_temp.fails(format('UPDATE "GameIdea" SET "status" = ''DECLINED'' WHERE "id" = %s', i."id"), 'declined_check');
    PERFORM pg_temp.fails(format('UPDATE "GameIdea" SET "status" = ''DECLINED'', "reason" = ''   '' WHERE "id" = %s', i."id"), 'declined_check');
    PERFORM pg_temp.fails(format('UPDATE "GameIdea" SET "status" = ''LATER'' WHERE "id" = %s', i."id"), 'status_check');
    PERFORM pg_temp.fails(format('UPDATE "GameIdea" SET "gameSlug" = ''khac'' WHERE "id" = %s', i."id"), 'game_idea.frozen');

    -- "+1": khách một lần mỗi người gửi, tài khoản một lần mỗi tài khoản, kể cả khi đổi mạng.
    INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (i."id", a);
    PERFORM pg_temp.fails(format('INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (%s, %L)', i."id", a), 'uq_game_idea_vote_guest');
    INSERT INTO "GameIdeaVote" ("ideaId", "userId", "senderKey", "seenAt") VALUES (i."id", u, a, now() + interval '9 years') RETURNING * INTO v;
    IF v."seenAt" <> now() THEN RAISE EXCEPTION 'game_voice: client set seenAt'; END IF;
    PERFORM pg_temp.fails(format('INSERT INTO "GameIdeaVote" ("ideaId", "userId", "senderKey") VALUES (%s, %L, %L)', i."id", u, b), 'uq_game_idea_vote_user');
    PERFORM pg_temp.fails(format('UPDATE "GameIdeaVote" SET "userId" = NULL WHERE "id" = %s', v."id"), 'game_vote.frozen');

    -- "Đang xem" không báo gì; "Sẽ làm" có báo; admin không tự đặt giờ được.
    UPDATE "GameIdea" SET "titleEn" = 'Two-player mode', "changedAt" = now() WHERE "id" = i."id" RETURNING * INTO i;
    IF i."changedAt" IS NOT NULL THEN RAISE EXCEPTION 'game_voice: editing words raised a notice'; END IF;
    UPDATE "GameIdea" SET "status" = 'PLANNED' WHERE "id" = i."id" RETURNING * INTO i;
    IF i."changedAt" IS DISTINCT FROM now() THEN RAISE EXCEPTION 'game_voice: PLANNED raised no notice'; END IF;

    -- Gắn vào tin: thành "Đã làm"; hết nhận "+1".
    INSERT INTO "SiteUpdate" ("kind", "title", "body") VALUES ('NEW', 'Chip Soi Giọt Nước Màu: hai người', 'Giờ hai người chơi chung một máy được.') RETURNING "id" INTO s;
    UPDATE "GameIdea" SET "updateId" = s WHERE "id" = i."id" RETURNING * INTO i;
    IF i."status" <> 'DONE' OR i."updateId" <> s THEN RAISE EXCEPTION 'game_voice: linking did not mark done %', row_to_json(i); END IF;
    PERFORM pg_temp.fails(format('INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (%s, %L)', i."id", b), 'game_vote.closed');
    -- Lùi trạng thái: mất liên kết. Xoá tin: vẫn "Đã làm", chỉ mất liên kết.
    UPDATE "GameIdea" SET "status" = 'PLANNED' WHERE "id" = i."id" RETURNING * INTO i;
    IF i."updateId" IS NOT NULL THEN RAISE EXCEPTION 'game_voice: not done but still linked'; END IF;
    UPDATE "GameIdea" SET "updateId" = s WHERE "id" = i."id";
    DELETE FROM "SiteUpdate" WHERE "id" = s;
    SELECT * INTO i FROM "GameIdea" WHERE "id" = i."id";
    IF i."status" <> 'DONE' OR i."updateId" IS NOT NULL THEN RAISE EXCEPTION 'game_voice: deleting the post broke the idea %', row_to_json(i); END IF;
    UPDATE "GameIdea" SET "status" = 'DECLINED', "reason" = 'Màn hình điện thoại quá nhỏ cho hai người.' WHERE "id" = i."id" RETURNING * INTO i;
    PERFORM pg_temp.fails(format('INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (%s, %L)', i."id", b), 'game_vote.closed');

    -- 30 "+1" một giờ.
    FOR n IN 1..31 LOOP
        INSERT INTO "GameIdea" ("gameSlug", "title") VALUES ('g9k-2048', 'Ý tưởng số ' || n) RETURNING "id" INTO s;
        IF n <= 30 THEN INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (s, repeat('d', 64)); END IF;
    END LOOP;
    PERFORM pg_temp.fails(format('INSERT INTO "GameIdeaVote" ("ideaId", "senderKey") VALUES (%s, %L)', s, repeat('d', 64)), 'game_vote.rate');

    -- Xoá tài khoản: "+1" của tài khoản đó đi theo, "+1" của khách ở lại.
    DELETE FROM "User" WHERE id = u;
    IF (SELECT count(*) FROM "GameIdeaVote" WHERE "ideaId" = i."id") <> 1 THEN RAISE EXCEPTION 'game_voice: votes after account deletion'; END IF;

    -- Thẻ chia sẻ: IDEA thêm vào, các loại cũ còn nguyên; phải có mã ý tưởng.
    SELECT pg_get_constraintdef(oid) INTO t FROM pg_constraint WHERE conname = 'ShareLink_kind_check';
    IF (SELECT bool_or(position('''' || k || '''' IN t) = 0) FROM unnest(ARRAY['GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO','ORBIT','SEASON','IDEA']) k) THEN
        RAISE EXCEPTION 'game_voice: a share kind is missing: %', t;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ShareLink_idea_check') THEN RAISE EXCEPTION 'game_voice: no idea check'; END IF;

    -- Chỉ máy chủ đọc và ghi được.
    FOREACH t IN ARRAY ARRAY['GameFeedbackTag', 'GameFeedbackTap', 'GameIdea', 'GameIdeaVote'] LOOP
        IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = format('%I', t)::regclass) THEN RAISE EXCEPTION 'game_voice: RLS is off on %', t; END IF;
        IF has_table_privilege('anon', format('%I', t), 'SELECT, INSERT, UPDATE, DELETE') OR has_table_privilege('authenticated', format('%I', t), 'SELECT, INSERT, UPDATE, DELETE') THEN
            RAISE EXCEPTION 'game_voice: anon/authenticated can reach %', t;
        END IF;
    END LOOP;
END $$;
