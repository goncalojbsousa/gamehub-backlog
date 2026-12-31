-- Công tắc báo giá (20270309090000_item_price_display): mặc định tắt, mã đúng dạng, xoá admin không mất công tắc, RLS.
DO $$
DECLARE
    boss uuid;
    ok boolean := false;
BEGIN
    IF (SELECT "visible" FROM "ItemPriceDisplay" WHERE "id" = 'all') IS DISTINCT FROM false THEN
        RAISE EXCEPTION 'item_price: the master switch must start off';
    END IF;
    INSERT INTO "ItemPriceDisplay" ("id") VALUES ('cap-sport');
    IF (SELECT "visible" FROM "ItemPriceDisplay" WHERE "id" = 'cap-sport') THEN RAISE EXCEPTION 'item_price: default is not hidden'; END IF;
    BEGIN
        INSERT INTO "ItemPriceDisplay" ("id") VALUES ('../x');
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'item_price: bad id accepted'; END IF;

    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO boss;
    UPDATE "ItemPriceDisplay" SET "visible" = true, "updatedById" = boss WHERE "id" = 'all';
    DELETE FROM "User" WHERE id = boss;
    IF NOT EXISTS (SELECT 1 FROM "ItemPriceDisplay" WHERE "id" = 'all' AND "visible" AND "updatedById" IS NULL) THEN
        RAISE EXCEPTION 'item_price: the switch must outlive the admin account';
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = '"ItemPriceDisplay"'::regclass) THEN RAISE EXCEPTION 'item_price: RLS off'; END IF;
END $$;
