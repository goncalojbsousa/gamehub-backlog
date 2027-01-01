-- Điểm công sức (20270311090000_effort_points): một người một mốc, một người một món đổi một lần,
-- điểm trong khoảng 1..100, mã đúng dạng, xoá người dùng kéo theo dòng, RLS bật trên cả hai bảng.
DO $$
DECLARE
    who uuid;
    ok boolean := false;
BEGIN
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO who;
    INSERT INTO "EffortPointAward" ("userId", "milestoneKey", points) VALUES (who, 'games-10', 10);
    BEGIN
        INSERT INTO "EffortPointAward" ("userId", "milestoneKey", points) VALUES (who, 'games-10', 10);
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'effort_points: a milestone was awarded twice'; END IF;

    ok := false;
    BEGIN
        INSERT INTO "EffortPointAward" ("userId", "milestoneKey", points) VALUES (who, 'Bad Key', 5);
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'effort_points: bad milestone key accepted'; END IF;

    ok := false;
    BEGIN
        INSERT INTO "EffortPointAward" ("userId", "milestoneKey", points) VALUES (who, 'level-2', 0);
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'effort_points: zero points accepted'; END IF;

    INSERT INTO "ItemRedemption" ("userId", "itemId", points) VALUES (who, 'bandana-helper', 15);
    ok := false;
    BEGIN
        INSERT INTO "ItemRedemption" ("userId", "itemId", points) VALUES (who, 'bandana-helper', 15);
    EXCEPTION WHEN unique_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'effort_points: one item redeemed twice'; END IF;

    ok := false;
    BEGIN
        INSERT INTO "ItemRedemption" ("userId", "itemId", points) VALUES (who, '../x', 15);
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'effort_points: bad item id accepted'; END IF;

    DELETE FROM "User" WHERE id = who;
    IF EXISTS (SELECT 1 FROM "EffortPointAward" WHERE "userId" = who)
       OR EXISTS (SELECT 1 FROM "ItemRedemption" WHERE "userId" = who) THEN
        RAISE EXCEPTION 'effort_points: rows outlived their user';
    END IF;

    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = '"EffortPointAward"'::regclass) THEN RAISE EXCEPTION 'effort_points: RLS off on awards'; END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = '"ItemRedemption"'::regclass) THEN RAISE EXCEPTION 'effort_points: RLS off on redemptions'; END IF;
END $$;
