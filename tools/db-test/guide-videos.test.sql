-- Video hướng dẫn YouTube (20270308090000_guide_videos): tuổi, giới hạn ngày, chờ duyệt, 3 video mỗi game, gỡ, báo cáo, quyền.
DO $$
DECLARE
    y int := extract(year FROM now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::int;
    adult uuid; other uuid; teen uuid; unknown_age uuid; boss uuid;
    u uuid;
    v RECORD;
    n int;
    ok boolean;
BEGIN
    INSERT INTO "User"(id, "birthYear") VALUES (gen_random_uuid(), y - 19) RETURNING id INTO adult;
    INSERT INTO "User"(id, "birthYear") VALUES (gen_random_uuid(), y - 30) RETURNING id INTO other;
    INSERT INTO "User"(id, "birthYear") VALUES (gen_random_uuid(), y - 18) RETURNING id INTO teen;
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO unknown_age;
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO boss;

    -- Dưới 18 và chưa khai năm sinh đều không gửi được.
    FOREACH u IN ARRAY ARRAY[teen, unknown_age] LOOP
        ok := false;
        BEGIN
            INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic") VALUES ('chess-3d', u, 'aaaaaaaaaaa', 'BASICS');
        EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video.age';
        END;
        IF NOT ok THEN RAISE EXCEPTION 'guide_video: accepted without a known age of 18+'; END IF;
    END LOOP;

    -- Client cố tự duyệt: database đặt lại hết.
    INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic", "status", "reviewedAt", "reviewedById", "createdAt")
    VALUES ('chess-3d', adult, 'aaaaaaaaaaa', 'BASICS', 'APPROVED', now(), adult, now() - interval '9 days') RETURNING * INTO v;
    IF v."status" <> 'PENDING' OR v."reviewedAt" IS NOT NULL OR v."reviewedById" IS NOT NULL OR v."createdAt" <> now() THEN
        RAISE EXCEPTION 'guide_video: client set the review part %', row_to_json(v);
    END IF;

    -- Hình dạng: mã sai, thiếu mã, loại lạ, slug lạ; trùng video trong cùng game.
    FOR n IN 1..5 LOOP
        ok := false;
        BEGIN
            INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic") VALUES (
                (ARRAY['chess-3d', 'chess-3d', 'chess-3d', '../x', 'chess-3d'])[n], other,
                (ARRAY['short', NULL, 'bbbbbbbbbbb', 'bbbbbbbbbbb', 'aaaaaaaaaaa'])[n],
                (ARRAY['BASICS', 'BASICS', 'WOW', 'BASICS', 'BASICS'])[n]);
        EXCEPTION WHEN check_violation OR unique_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'guide_video: bad shape % accepted', n; END IF;
    END LOOP;

    -- Duyệt: giờ do database đặt; mã video không sửa được.
    UPDATE "GuideVideo" SET "status" = 'APPROVED', "reviewedById" = boss, "reviewedAt" = now() - interval '1 year' WHERE "id" = v."id" RETURNING * INTO v;
    IF v."reviewedAt" <> now() THEN RAISE EXCEPTION 'guide_video: review not stamped'; END IF;
    ok := false;
    BEGIN
        UPDATE "GuideVideo" SET "videoId" = 'ccccccccccc' WHERE "id" = v."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'guide_video: video swapped after review'; END IF;

    -- Báo cáo: không báo của mình; một báo cáo là ẩn; duyệt lại thì báo cáo cũ xử lý xong; mỗi người một lần.
    ok := false;
    BEGIN
        INSERT INTO "GuideVideoReport" ("guideId", "reporterId", "reason") VALUES (v."id", adult, 'BAD');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video_report.unknown';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'guide_video_report: own video reported'; END IF;
    INSERT INTO "GuideVideoReport" ("guideId", "reporterId", "reason") VALUES (v."id", teen, 'BAD');
    SELECT * INTO v FROM "GuideVideo" WHERE "id" = v."id";
    IF v."status" <> 'PENDING' OR v."reviewedAt" IS NOT NULL THEN RAISE EXCEPTION 'guide_video_report: one report did not hide it'; END IF;
    UPDATE "GuideVideo" SET "status" = 'APPROVED' WHERE "id" = v."id";
    IF EXISTS (SELECT 1 FROM "GuideVideoReport" WHERE "guideId" = v."id" AND "handledAt" IS NULL) THEN RAISE EXCEPTION 'guide_video_report: still open after review'; END IF;
    ok := false;
    BEGIN
        INSERT INTO "GuideVideoReport" ("guideId", "reporterId", "reason") VALUES (v."id", teen, 'OTHER');
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'guide_video_report: reported twice'; END IF;

    -- Mỗi game tối đa 3 video đang hiện; một người tối đa 3 link một ngày.
    FOR n IN 1..3 LOOP
        INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic") VALUES ('chess-3d', other, 'ddddddddd0' || n, 'TIPS') RETURNING * INTO v;
        ok := false;
        BEGIN
            UPDATE "GuideVideo" SET "status" = 'APPROVED' WHERE "id" = v."id";
        EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video.full';
        END;
        IF ok <> (n = 3) THEN RAISE EXCEPTION 'guide_video: limit per game wrong at %', n; END IF;
    END LOOP;
    ok := false;
    BEGIN
        INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic") VALUES ('gomoku', other, 'eeeeeeeeeee', 'TIPS');
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video.rate';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'guide_video: a fourth link in one day'; END IF;

    -- Gỡ: mã video mất hẳn, không quay lại được, người khác gửi lại được video đó.
    UPDATE "GuideVideo" SET "status" = 'WITHDRAWN' WHERE "id" = v."id" RETURNING * INTO v;
    IF v."videoId" IS NOT NULL THEN RAISE EXCEPTION 'guide_video: video kept after withdrawal'; END IF;
    ok := false;
    BEGIN
        UPDATE "GuideVideo" SET "status" = 'APPROVED', "videoId" = 'ddddddddd03' WHERE "id" = v."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'guide_video.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'guide_video: withdrawn video came back'; END IF;
    INSERT INTO "GuideVideo" ("gameSlug", "userId", "videoId", "topic") VALUES ('chess-3d', adult, 'ddddddddd03', 'FULL');

    -- Xoá tài khoản admin: video ở lại. Xoá tài khoản người gửi: video mất.
    DELETE FROM "User" WHERE id = boss;
    IF (SELECT count(*) FROM "GuideVideo" WHERE "userId" = adult) <> 2 THEN RAISE EXCEPTION 'guide_video: lost with the reviewer'; END IF;
    DELETE FROM "User" WHERE id = adult;
    IF EXISTS (SELECT 1 FROM "GuideVideo" WHERE "userId" = adult) THEN RAISE EXCEPTION 'guide_video: kept after the account'; END IF;

    -- RLS bật, không policy, anon và authenticated không có quyền nào.
    IF (SELECT count(*) FROM pg_class WHERE relname IN ('GuideVideo', 'GuideVideoReport') AND relrowsecurity) <> 2
       OR EXISTS (SELECT 1 FROM pg_policies WHERE tablename IN ('GuideVideo', 'GuideVideoReport'))
       OR EXISTS (SELECT 1 FROM information_schema.role_table_grants WHERE table_name IN ('GuideVideo', 'GuideVideoReport') AND grantee IN ('anon', 'authenticated', 'PUBLIC')) THEN
        RAISE EXCEPTION 'guide_video: readable outside the server';
    END IF;
END $$;
