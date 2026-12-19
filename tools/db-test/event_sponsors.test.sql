-- Nhà tài trợ sự kiện (20270115120000_event_sponsors): database đặt trạng thái và giờ, chặn ngành loại
-- trừ và nội dung sai, duyệt phải có kiểm tra loại trừ, sửa nội dung thì duyệt lại, tối đa 3 mỗi sự kiện.
DO $$
DECLARE
    r RECORD;
    s uuid;
    n int;
    ok boolean;
    ids uuid[] := '{}';
BEGIN
    -- Client cố đặt APPROVED khi thêm: database đưa về PENDING.
    INSERT INTO "EventSponsor" ("eventSlug", "name", "thanks", "industry", "status", "checkedExclusions", "approvedAt")
    VALUES ('christmas-2026', '  Nhà sách Sao Mai  ', ' Cảm ơn các bạn nhỏ! ', 'BOOKS_TOYS', 'APPROVED', true, now())
    RETURNING * INTO r;
    IF r."status" <> 'PENDING' OR r."approvedAt" IS NOT NULL OR r."checkedExclusions" THEN
        RAISE EXCEPTION 'sponsor: insert not forced to PENDING %', row_to_json(r);
    END IF;
    IF r."name" <> 'Nhà sách Sao Mai' OR r."thanks" <> 'Cảm ơn các bạn nhỏ!' THEN
        RAISE EXCEPTION 'sponsor: not trimmed %', row_to_json(r);
    END IF;
    s := r."id";

    -- Nội dung sai và ngành loại trừ bị chặn.
    FOR n IN 1..14 LOOP
        ok := false;
        BEGIN
            CASE n
            WHEN 1 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', 'Nhà cái X', 'GAMBLING');
            WHEN 2 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', 'Bia Y', 'ALCOHOL');
            WHEN 3 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', 'Coin Z', 'CRYPTO_NFT');
            WHEN 4 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', 'Vay nhanh', 'CONSUMER_LOANS');
            WHEN 5 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', 'A', 'RETAIL');
            WHEN 6 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('Christmas 2026', 'Cửa hàng', 'RETAIL');
            WHEN 7 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "url") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', 'http://example.com');
            WHEN 8 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "url") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', 'javascript:alert(1)');
            WHEN 9 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "thanks") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', repeat('x', 121));
            WHEN 10 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoPath") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', 'https://cdn.example.com/a.png');
            WHEN 11 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoData", "logoType") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', '\x3c737667', 'image/svg+xml');
            WHEN 12 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoData", "logoType") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', decode(repeat('00', 65537), 'hex'), 'image/png');
            WHEN 13 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoData", "logoType", "logoPath") VALUES ('christmas-2026', 'Cửa hàng', 'RETAIL', '\x89504e47', 'image/png', '/sponsors/a.png');
            WHEN 14 THEN INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('christmas-2026', '<script>', 'RETAIL');
            END CASE;
        EXCEPTION WHEN check_violation OR string_data_right_truncation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'sponsor: bad row % was accepted', n; END IF;
    END LOOP;

    -- Logo hợp lệ: tệp trong repo, hoặc ảnh nhỏ trong bảng.
    INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoPath", "url") VALUES ('christmas-2026', 'Cửa hàng Một', 'RETAIL', '/sponsors/cua-hang-mot.png', 'https://example.com/ve-chung-toi');
    INSERT INTO "EventSponsor" ("eventSlug", "name", "industry", "logoData", "logoType") VALUES ('christmas-2026', 'Cửa hàng Hai', 'RETAIL', '\x89504e470d0a1a0a', 'image/png');

    -- Duyệt mà chưa kiểm danh sách loại trừ: bị chặn.
    ok := false;
    BEGIN
        UPDATE "EventSponsor" SET "status" = 'APPROVED' WHERE "id" = s;
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'sponsor: approved without the exclusion check'; END IF;

    UPDATE "EventSponsor" SET "status" = 'APPROVED', "checkedExclusions" = true WHERE "id" = s RETURNING * INTO r;
    IF r."status" <> 'APPROVED' OR r."approvedAt" IS NULL THEN RAISE EXCEPTION 'sponsor: approval failed %', row_to_json(r); END IF;

    -- Đổi thứ tự không cần duyệt lại; đổi dòng cảm ơn thì phải duyệt lại.
    UPDATE "EventSponsor" SET "sortOrder" = 2 WHERE "id" = s RETURNING * INTO r;
    IF r."status" <> 'APPROVED' THEN RAISE EXCEPTION 'sponsor: reorder dropped the approval'; END IF;
    UPDATE "EventSponsor" SET "thanks" = 'Cược ngay hôm nay' WHERE "id" = s RETURNING * INTO r;
    IF r."status" <> 'PENDING' OR r."approvedAt" IS NOT NULL OR r."checkedExclusions" THEN
        RAISE EXCEPTION 'sponsor: content change kept the approval %', row_to_json(r);
    END IF;

    -- Giờ tạo không sửa được.
    ok := false;
    BEGIN
        UPDATE "EventSponsor" SET "createdAt" = now() - interval '1 day' WHERE "id" = s;
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'event_sponsor.frozen';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'sponsor: createdAt changed'; END IF;

    -- Tối đa 3 nhà tài trợ đã duyệt cho một sự kiện; sự kiện khác không tính.
    FOR n IN 1..4 LOOP
        INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('lunar-new-year-2027', 'Đồng hành ' || n, 'FOOD') RETURNING "id" INTO s;
        ids := ids || s;
    END LOOP;
    UPDATE "EventSponsor" SET "status" = 'APPROVED', "checkedExclusions" = true WHERE "id" = ANY (ids[1:3]);
    ok := false;
    BEGIN
        UPDATE "EventSponsor" SET "status" = 'APPROVED', "checkedExclusions" = true WHERE "id" = ids[4];
    EXCEPTION WHEN raise_exception THEN ok := SQLERRM = 'event_sponsor.max';
    END;
    IF NOT ok THEN RAISE EXCEPTION 'sponsor: fourth approved sponsor accepted'; END IF;
    -- Ẩn một thì duyệt được nhà tài trợ thứ tư.
    UPDATE "EventSponsor" SET "status" = 'HIDDEN' WHERE "id" = ids[1] RETURNING * INTO r;
    IF r."approvedAt" IS NOT NULL THEN RAISE EXCEPTION 'sponsor: hidden keeps approvedAt'; END IF;
    UPDATE "EventSponsor" SET "status" = 'APPROVED', "checkedExclusions" = true WHERE "id" = ids[4];
    INSERT INTO "EventSponsor" ("eventSlug", "name", "industry") VALUES ('mua-giang-sinh', 'Khác sự kiện', 'FOOD') RETURNING "id" INTO s;
    UPDATE "EventSponsor" SET "status" = 'APPROVED', "checkedExclusions" = true WHERE "id" = s;

    -- RLS bật; anon và authenticated không đọc được.
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'EventSponsor') THEN
        RAISE EXCEPTION 'sponsor: RLS is off';
    END IF;
    IF has_table_privilege('anon', '"EventSponsor"', 'SELECT') OR has_table_privilege('authenticated', '"EventSponsor"', 'SELECT') THEN
        RAISE EXCEPTION 'sponsor: anon/authenticated can read';
    END IF;
END $$;
