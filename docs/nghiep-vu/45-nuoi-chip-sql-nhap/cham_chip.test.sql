-- Bản nháp Chạm Chip: kiểm các CHECK của ShareLink.
DO $$
DECLARE
    p uuid := gen_random_uuid();
    ok boolean;
BEGIN
    INSERT INTO "Player"(id, "secretHash") VALUES (p, repeat('a', 64));

    -- Mã QR hợp lệ: 5 phút, kênh qr.
    INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","expiresAt")
    VALUES ('K7M3Q9PX','CHIPMEET',p,'qr', now() + interval '5 minutes');

    -- Mã sống quá 10 phút: bị chặn.
    ok := false;
    BEGIN
        INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","expiresAt")
        VALUES ('K7M3Q9PY','CHIPMEET',p,'qr', now() + interval '1 hour');
    EXCEPTION WHEN check_violation THEN ok := true; END;
    IF NOT ok THEN RAISE EXCEPTION 'CHIPMEET 1 giờ phải bị chặn'; END IF;

    -- Không có hạn: bị chặn.
    ok := false;
    BEGIN
        INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel")
        VALUES ('K7M3Q9PZ','CHIPMEET',p,'qr');
    EXCEPTION WHEN check_violation THEN ok := true; END;
    IF NOT ok THEN RAISE EXCEPTION 'CHIPMEET không hạn phải bị chặn'; END IF;

    -- Dùng lần thứ hai: bị chặn.
    UPDATE "ShareLink" SET "openCount" = 1 WHERE "code" = 'K7M3Q9PX';
    ok := false;
    BEGIN
        UPDATE "ShareLink" SET "openCount" = 2 WHERE "code" = 'K7M3Q9PX';
    EXCEPTION WHEN check_violation THEN ok := true; END;
    IF NOT ok THEN RAISE EXCEPTION 'CHIPMEET chỉ dùng một lần'; END IF;

    -- Thẻ NFC: kênh nfc, không hạn.
    INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel")
    VALUES ('TAG2345678','CHIPTAG',p,'nfc');
    ok := false;
    BEGIN
        INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","gameSlug")
        VALUES ('TAG2345679','CHIPTAG',p,'nfc','snake');
    EXCEPTION WHEN check_violation THEN ok := true; END;
    IF NOT ok THEN RAISE EXCEPTION 'CHIPTAG không được mang game'; END IF;

    -- Loại cũ vẫn dùng được.
    INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","gameSlug")
    VALUES ('GAME234567','GAME',p,'zalo','snake');
END $$;
