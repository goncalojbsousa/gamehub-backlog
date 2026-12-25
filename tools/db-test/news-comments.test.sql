-- Góp ý dưới bài của Chip (20270203090000_news_comments): tuổi, giới hạn ngày, chờ duyệt, gỡ, báo cáo, quyền.
DO $$
DECLARE
    y int := extract(year FROM now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::int;
    adult uuid; teen uuid; unknown_age uuid; boss uuid;
    others uuid[] := '{}';
    u uuid;
    c RECORD;
    n int;
    ok boolean;
BEGIN
    INSERT INTO "User"(id, "birthYear") VALUES (gen_random_uuid(), y - 19) RETURNING id INTO adult;
    INSERT INTO "User"(id, "birthYear") VALUES (gen_random_uuid(), y - 18) RETURNING id INTO teen;
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO unknown_age;
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO boss;

    -- Chữ tự do: dưới 18 và chưa khai năm sinh đều bị chặn; câu có sẵn thì được.
    FOREACH u IN ARRAY ARRAY[teen, unknown_age] LOOP
        ok := false;
        BEGIN
            INSERT INTO "NewsComment" ("newsSlug", "userId", "body") VALUES ('leaf-cell-guide', u, 'Chữ tự do');
        EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment.age';
        END;
        IF NOT ok THEN RAISE EXCEPTION 'news_comment: free text accepted without a known age of 18+'; END IF;
        INSERT INTO "NewsComment" ("newsSlug", "userId", "preset") VALUES ('leaf-cell-guide', u, 'EASY');
    END LOOP;

    -- Client cố tự duyệt: database đặt lại hết.
    INSERT INTO "NewsComment" ("newsSlug", "userId", "body", "status", "nickname", "reply", "reviewedAt", "createdAt")
    VALUES ('leaf-cell-guide', adult, '  Bài hay lắm  ', 'APPROVED', 'x', 'tự trả lời', now(), now() - interval '9 days') RETURNING * INTO c;
    IF c."status" <> 'PENDING' OR c."nickname" IS NOT NULL OR c."reply" IS NOT NULL OR c."reviewedAt" IS NOT NULL OR c."createdAt" <> now() OR c."body" <> 'Bài hay lắm' THEN
        RAISE EXCEPTION 'news_comment: client set the review part %', row_to_json(c);
    END IF;

    -- Hình dạng: câu lạ, MORE thiếu chủ đề, chủ đề thừa, có cả câu lẫn chữ, trống, quá dài.
    FOR n IN 1..6 LOOP
        ok := false;
        BEGIN
            INSERT INTO "NewsComment" ("newsSlug", "userId", "preset", "topic", "body") VALUES ('leaf-cell-guide', adult,
                (ARRAY['WOW', 'MORE', 'EASY', 'EASY', NULL, NULL])[n],
                (ARRAY[NULL, NULL, 'plants', NULL, NULL, NULL])[n],
                (ARRAY[NULL, NULL, NULL, 'chữ', NULL, repeat('x', 501)])[n]);
        EXCEPTION WHEN check_violation OR string_data_right_truncation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'news_comment: bad shape % accepted', n; END IF;
    END LOOP;

    -- Duyệt: giờ do database đặt; chữ người viết không sửa được.
    UPDATE "NewsComment" SET "status" = 'APPROVED', "nickname" = 'lan-9k', "reviewedById" = boss, "reviewedAt" = now() - interval '1 year', "reply" = ' Cảm ơn bạn ' WHERE "id" = c."id" RETURNING * INTO c;
    IF c."reviewedAt" <> now() OR c."reply" <> 'Cảm ơn bạn' OR c."repliedAt" <> now() OR c."nickname" <> 'lan-9k' THEN RAISE EXCEPTION 'news_comment: review not stamped %', row_to_json(c); END IF;
    ok := false;
    BEGIN
        UPDATE "NewsComment" SET "body" = 'Lời khác' WHERE "id" = c."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment: words were edited'; END IF;

    -- Báo cáo: không báo của mình, mỗi người một lần, người thứ ba thì tạm ẩn và mất biệt danh đã duyệt.
    ok := false;
    BEGIN
        INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", adult, 'SPAM');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment_report.unknown';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment_report: own comment reported'; END IF;
    FOR n IN 1..4 LOOP
        INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;
        others := others || u;
    END LOOP;
    INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[1], 'MEAN');
    ok := false;
    BEGIN
        INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[1], 'SPAM');
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment_report: reported twice'; END IF;
    INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[2], 'MEAN');
    SELECT * INTO c FROM "NewsComment" WHERE "id" = c."id";
    IF c."status" <> 'APPROVED' THEN RAISE EXCEPTION 'news_comment_report: hidden after two'; END IF;
    INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[3], 'PRIVATE');
    SELECT * INTO c FROM "NewsComment" WHERE "id" = c."id";
    IF c."status" <> 'PENDING' OR c."nickname" IS NOT NULL OR c."reviewedAt" IS NOT NULL THEN RAISE EXCEPTION 'news_comment_report: three reports did not hide it'; END IF;
    -- Đang ẩn thì không báo thêm được; admin duyệt lại thì báo cáo cũ xử lý xong, một báo cáo mới không ẩn ngay.
    ok := false;
    BEGIN
        INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[4], 'SPAM');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment_report.unknown';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment_report: a hidden comment was reported'; END IF;
    UPDATE "NewsComment" SET "status" = 'APPROVED' WHERE "id" = c."id";
    IF EXISTS (SELECT 1 FROM "NewsCommentReport" WHERE "commentId" = c."id" AND "handledAt" IS NULL) THEN RAISE EXCEPTION 'news_comment_report: still open after review'; END IF;
    INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", others[4], 'SPAM');
    IF (SELECT "status" FROM "NewsComment" WHERE "id" = c."id") <> 'APPROVED' THEN RAISE EXCEPTION 'news_comment_report: old reports counted again'; END IF;

    -- Gỡ: chữ, biệt danh, trả lời mất hẳn; không quay lại được; vẫn tính vào giới hạn 3 góp ý một ngày.
    UPDATE "NewsComment" SET "status" = 'WITHDRAWN' WHERE "id" = c."id" RETURNING * INTO c;
    IF c."body" IS NOT NULL OR c."nickname" IS NOT NULL OR c."reply" IS NOT NULL OR c."repliedAt" IS NOT NULL THEN RAISE EXCEPTION 'news_comment: words kept after withdrawal'; END IF;
    ok := false;
    BEGIN
        UPDATE "NewsComment" SET "status" = 'APPROVED' WHERE "id" = c."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment: withdrawn comment came back'; END IF;
    INSERT INTO "NewsComment" ("newsSlug", "userId", "preset", "topic") VALUES ('leaf-cell-guide', adult, 'MORE', 'plants');
    INSERT INTO "NewsComment" ("newsSlug", "userId", "body") VALUES ('pond-drop-guide', adult, 'Góp ý thứ ba');
    ok := false;
    BEGIN
        INSERT INTO "NewsComment" ("newsSlug", "userId", "preset") VALUES ('heart-beat-guide', adult, 'EASY');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment.rate';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'news_comment: a fourth comment in one day'; END IF;

    -- 10 báo cáo một ngày.
    FOR n IN 1..11 LOOP
        INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;
        INSERT INTO "NewsComment" ("newsSlug", "userId", "preset") VALUES ('leaf-cell-guide', u, 'EASY') RETURNING * INTO c;
        UPDATE "NewsComment" SET "status" = 'APPROVED' WHERE "id" = c."id";
        ok := false;
        BEGIN
            INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (c."id", teen, 'OTHER');
        EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'news_comment_report.rate';
        END;
        IF ok <> (n = 11) THEN RAISE EXCEPTION 'news_comment_report: daily limit wrong at %', n; END IF;
    END LOOP;

    -- Xoá tài khoản admin: góp ý ở lại. Xoá tài khoản người viết: góp ý mất.
    DELETE FROM "User" WHERE id = boss;
    IF (SELECT count(*) FROM "NewsComment" WHERE "userId" = adult) <> 3 THEN RAISE EXCEPTION 'news_comment: lost with the reviewer'; END IF;
    DELETE FROM "User" WHERE id = adult;
    IF EXISTS (SELECT 1 FROM "NewsComment" WHERE "userId" = adult) THEN RAISE EXCEPTION 'news_comment: kept after the account'; END IF;

    -- RLS bật, không policy, anon và authenticated không có quyền nào.
    IF (SELECT count(*) FROM pg_class WHERE relname IN ('NewsComment', 'NewsCommentReport') AND relrowsecurity) <> 2
       OR EXISTS (SELECT 1 FROM pg_policies WHERE tablename IN ('NewsComment', 'NewsCommentReport'))
       OR EXISTS (SELECT 1 FROM information_schema.role_table_grants WHERE table_name IN ('NewsComment', 'NewsCommentReport') AND grantee IN ('anon', 'authenticated', 'PUBLIC')) THEN
        RAISE EXCEPTION 'news_comment: readable outside the server';
    END IF;
END $$;
