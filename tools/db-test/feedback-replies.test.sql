-- Góp ý có trả lời và Bảng tin thay đổi (20270121130000_feedback_replies): database đặt giờ trả lời,
-- giờ "có tin mới" và giờ đã xem; khách không gửi kèm trả lời được; tin xoá thì góp ý ở lại.
DO $$
DECLARE
    k text := repeat('c', 64);
    u uuid;
    r RECORD;
    s RECORD;
    ok boolean;
BEGIN
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;

    -- Lúc gửi, phần trả lời luôn trống dù client cố điền.
    INSERT INTO "Feedback" ("kind", "message", "userId", "senderKey", "reply", "repliedAt", "changedAt", "seenAt")
    VALUES ('PROBLEM', 'Nút toàn màn hình không bấm được', u, k, 'Tự trả lời', now(), now(), now())
    RETURNING * INTO r;
    IF r."reply" IS NOT NULL OR r."repliedAt" IS NOT NULL OR r."changedAt" IS NOT NULL OR r."seenAt" IS NOT NULL OR r."updateId" IS NOT NULL THEN
        RAISE EXCEPTION 'feedback_replies: client filled the reply part %', row_to_json(r);
    END IF;

    -- "Đang xem" không làm chấm báo; "Sẽ làm" thì có.
    UPDATE "Feedback" SET "status" = 'READ' WHERE "id" = r."id" RETURNING * INTO r;
    IF r."changedAt" IS NOT NULL THEN RAISE EXCEPTION 'feedback_replies: READ raised a notice'; END IF;
    UPDATE "Feedback" SET "status" = 'PLANNED' WHERE "id" = r."id" RETURNING * INTO r;
    IF r."changedAt" IS NULL THEN RAISE EXCEPTION 'feedback_replies: PLANNED raised no notice'; END IF;

    -- Trạng thái lạ bị chặn.
    ok := false;
    BEGIN
        UPDATE "Feedback" SET "status" = 'LATER' WHERE "id" = r."id";
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback_replies: unknown status accepted'; END IF;

    -- Trả lời: database đặt giờ, cắt khoảng trắng, admin không tự đặt giờ được.
    UPDATE "Feedback" SET "reply" = '  Cảm ơn bạn, đội đang sửa.  ', "repliedAt" = now() - interval '9 days', "changedAt" = NULL
    WHERE "id" = r."id" RETURNING * INTO r;
    IF r."reply" <> 'Cảm ơn bạn, đội đang sửa.' OR r."repliedAt" <> now() OR r."changedAt" <> now() THEN
        RAISE EXCEPTION 'feedback_replies: reply not stamped by the database %', row_to_json(r);
    END IF;
    ok := false;
    BEGIN
        UPDATE "Feedback" SET "reply" = repeat('x', 1001) WHERE "id" = r."id";
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback_replies: overlong reply accepted'; END IF;

    -- Người gửi mở "Góp ý của tôi": database đặt giờ đã xem, không lùi về quá khứ được.
    UPDATE "Feedback" SET "seenAt" = now() - interval '1 year' WHERE "id" = r."id" RETURNING * INTO r;
    IF r."seenAt" <> now() THEN RAISE EXCEPTION 'feedback_replies: seenAt not set by the database'; END IF;

    -- Nội dung người gửi vẫn không đổi được.
    ok := false;
    BEGIN
        UPDATE "Feedback" SET "message" = 'Sửa lời người khác cho đẹp' WHERE "id" = r."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'feedback.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback_replies: message was edited'; END IF;

    -- Bảng tin: giờ đăng do database đặt và không đổi; nội dung sai bị chặn.
    INSERT INTO "SiteUpdate" ("kind", "title", "body", "authorId", "createdAt")
    VALUES ('FIX', '  Sửa nút toàn màn hình  ', 'Nút toàn màn hình trên iPhone đã bấm được.', u, now() - interval '1 year')
    RETURNING * INTO s;
    IF s."createdAt" <> now() OR s."title" <> 'Sửa nút toàn màn hình' THEN
        RAISE EXCEPTION 'site_update: not stamped/trimmed %', row_to_json(s);
    END IF;
    ok := false;
    BEGIN
        UPDATE "SiteUpdate" SET "createdAt" = now() - interval '1 day' WHERE "id" = s."id";
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'site_update.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'site_update: date was changed'; END IF;
    ok := false;
    BEGIN
        INSERT INTO "SiteUpdate" ("kind", "title", "body") VALUES ('PROMO', 'Tiêu đề', 'Nội dung đủ dài rồi');
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'site_update: unknown kind accepted'; END IF;

    -- Gắn góp ý vào tin: có tin mới cho người gửi. Xoá tin: góp ý ở lại, chỉ mất liên kết.
    UPDATE "Feedback" SET "updateId" = s."id", "status" = 'DONE' WHERE "id" = r."id" RETURNING * INTO r;
    IF r."updateId" <> s."id" OR r."changedAt" <> now() THEN RAISE EXCEPTION 'feedback_replies: link raised no notice'; END IF;
    DELETE FROM "SiteUpdate" WHERE "id" = s."id";
    SELECT * INTO r FROM "Feedback" WHERE "id" = r."id";
    IF r."updateId" IS NOT NULL OR r."status" <> 'DONE' OR r."reply" IS NULL THEN
        RAISE EXCEPTION 'feedback_replies: deleting the update broke the feedback %', row_to_json(r);
    END IF;

    -- Xoá tài khoản: tin đã đăng ở lại, không còn gắn với người viết.
    INSERT INTO "SiteUpdate" ("kind", "title", "body", "authorId") VALUES ('NEW', 'Bảng tin mới', 'Giờ bạn xem được Game9K đã làm gì.', u) RETURNING * INTO s;
    DELETE FROM "User" WHERE id = u;
    SELECT * INTO s FROM "SiteUpdate" WHERE "id" = s."id";
    IF s."authorId" IS NOT NULL THEN RAISE EXCEPTION 'site_update: author kept after account deletion'; END IF;

    -- Chỉ máy chủ đọc được.
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
       AND (has_table_privilege('anon', '"SiteUpdate"', 'SELECT') OR has_table_privilege('authenticated', '"SiteUpdate"', 'INSERT')) THEN
        RAISE EXCEPTION 'site_update: anon/authenticated can reach the table';
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = '"SiteUpdate"'::regclass) THEN
        RAISE EXCEPTION 'site_update: RLS is off';
    END IF;
END $$;
