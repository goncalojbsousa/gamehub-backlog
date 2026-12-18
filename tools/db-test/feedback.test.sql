-- Góp ý (20270110090000_feedback): database đặt giờ và trạng thái, chặn nội dung sai,
-- tối đa 5 góp ý một giờ mỗi người gửi, nội dung không sửa được, xoá tài khoản giữ góp ý.
DO $$
DECLARE
    k1 text := repeat('a', 64);
    k2 text := repeat('b', 64);
    u uuid;
    r RECORD;
    n int;
    ok boolean;
BEGIN
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;

    -- Client cố đặt giờ cũ và trạng thái DONE: database đè lại.
    INSERT INTO "Feedback" ("kind", "message", "page", "lang", "device", "userId", "senderKey", "status", "createdAt")
    VALUES ('PROBLEM', '   Nút chơi trên điện thoại hơi nhỏ   ', '/game/abc', 'vi', 'phone', u, k1, 'DONE', now() - interval '3 hours')
    RETURNING * INTO r;
    IF r."status" <> 'NEW' OR r."createdAt" <> now() THEN
        RAISE EXCEPTION 'feedback: status/createdAt not set by the database %', row_to_json(r);
    END IF;
    IF r."message" <> 'Nút chơi trên điện thoại hơi nhỏ' THEN
        RAISE EXCEPTION 'feedback: message not trimmed: %', r."message";
    END IF;

    -- Nội dung sai bị chặn.
    FOR n IN 1..6 LOOP
        ok := false;
        BEGIN
            CASE n
            WHEN 1 THEN INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('SPAM', 'Một góp ý đủ dài', k2);
            WHEN 2 THEN INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('IDEA', '   ngắn    ', k2);
            WHEN 3 THEN INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('IDEA', repeat('x', 1001), k2);
            WHEN 4 THEN INSERT INTO "Feedback" ("kind", "message", "page", "senderKey") VALUES ('IDEA', 'Một góp ý đủ dài', 'https://evil.example', k2);
            WHEN 5 THEN INSERT INTO "Feedback" ("kind", "message", "device", "senderKey") VALUES ('IDEA', 'Một góp ý đủ dài', 'fridge', k2);
            WHEN 6 THEN INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('IDEA', 'Một góp ý đủ dài', '127.0.0.1');
            END CASE;
        EXCEPTION WHEN check_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'feedback: bad row % was accepted', n; END IF;
    END LOOP;

    -- Tối đa 5 một giờ cho mỗi người gửi; người khác vẫn gửi được.
    FOR n IN 2..5 LOOP
        INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('IDEA', 'Góp ý số ' || n || ' của người 1', k1);
    END LOOP;
    ok := false;
    BEGIN
        INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('IDEA', 'Góp ý thứ sáu trong giờ', k1);
    EXCEPTION WHEN raise_exception THEN
        ok := SQLERRM = 'feedback.rate';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback: sixth feedback in an hour was accepted'; END IF;
    INSERT INTO "Feedback" ("kind", "message", "senderKey") VALUES ('LIKE', 'Người khác vẫn gửi được', k2);

    -- Admin đổi trạng thái được; nội dung thì không.
    UPDATE "Feedback" SET "status" = 'READ' WHERE "id" = r."id";
    ok := false;
    BEGIN
        UPDATE "Feedback" SET "message" = 'Sửa lời người khác' WHERE "id" = r."id";
    EXCEPTION WHEN raise_exception THEN
        ok := SQLERRM = 'feedback.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback: message was edited'; END IF;
    ok := false;
    BEGIN
        UPDATE "Feedback" SET "userId" = gen_random_uuid() WHERE "id" = r."id";
    EXCEPTION WHEN raise_exception OR foreign_key_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'feedback: sender was changed'; END IF;

    -- Xoá tài khoản: góp ý ở lại, không còn gắn với người gửi.
    DELETE FROM "User" WHERE id = u;
    SELECT * INTO r FROM "Feedback" WHERE "id" = r."id";
    IF r."userId" IS NOT NULL OR r."status" <> 'READ' THEN
        RAISE EXCEPTION 'feedback: deleting the account broke the row %', row_to_json(r);
    END IF;

    -- Chỉ máy chủ đọc được.
    IF has_table_privilege('anon', '"Feedback"', 'SELECT') OR has_table_privilege('authenticated', '"Feedback"', 'INSERT') THEN
        RAISE EXCEPTION 'feedback: anon/authenticated can reach the table';
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'Feedback') THEN
        RAISE EXCEPTION 'feedback: RLS off';
    END IF;
END $$;
