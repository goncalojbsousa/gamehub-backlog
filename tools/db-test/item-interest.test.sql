-- Nút Quan tâm (20270310090000_item_interest): mã đúng dạng, xoá người dùng kéo theo dòng, một người một món một dòng, RLS.
DO $$
DECLARE
    who uuid;
    ok boolean := false;
BEGIN
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO who;
    INSERT INTO "ItemInterest" ("userId", "itemId") VALUES (who, 'pal-bee');
    BEGIN
        INSERT INTO "ItemInterest" ("userId", "itemId") VALUES (who, 'pal-bee');
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'item_interest: one person, one item, one row'; END IF;

    ok := false;
    BEGIN
        INSERT INTO "ItemInterest" ("userId", "itemId") VALUES (who, '../x');
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'item_interest: bad id accepted'; END IF;

    DELETE FROM "User" WHERE id = who;
    IF EXISTS (SELECT 1 FROM "ItemInterest" WHERE "userId" = who) THEN
        RAISE EXCEPTION 'item_interest: row outlived its user';
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = '"ItemInterest"'::regclass) THEN RAISE EXCEPTION 'item_interest: RLS off'; END IF;
END $$;
