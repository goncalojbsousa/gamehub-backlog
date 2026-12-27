-- Game tự làm: bảng kết quả duyệt năm cổng (OwnGameReview).
-- Điểm G, phân vị E trong 0–100; mục đã tick chỉ nhận mã đã biết; slug đúng dạng.

-- Dòng mới: mặc định chưa chấm, chưa sửa, chưa tick.
INSERT INTO "OwnGameReview" ("gameSlug") VALUES ('g9k-test-review');
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "OwnGameReview" WHERE "gameSlug" = 'g9k-test-review';
    IF r."gScore" IS NOT NULL OR r."percentile" IS NOT NULL OR r."launchedOn" IS NOT NULL THEN
        RAISE EXCEPTION 'own game review: a new row should have no score, percentile or date';
    END IF;
    IF r."fixedOnce" OR cardinality(r."checks") <> 0 THEN
        RAISE EXCEPTION 'own game review: a new row should not be fixed or ticked';
    END IF;
END $$;

-- Điểm và phân vị: 0–100 được nhận, ngoài khoảng bị từ chối.
UPDATE "OwnGameReview" SET "gScore" = 70, "percentile" = 40 WHERE "gameSlug" = 'g9k-test-review';
DO $$
BEGIN
    BEGIN
        UPDATE "OwnGameReview" SET "gScore" = 101 WHERE "gameSlug" = 'g9k-test-review';
        RAISE EXCEPTION 'own game review: G 101 should be refused';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
        UPDATE "OwnGameReview" SET "percentile" = -1 WHERE "gameSlug" = 'g9k-test-review';
        RAISE EXCEPTION 'own game review: percentile -1 should be refused';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
END $$;

-- Mục đã tick: mã đã biết được nhận, mã lạ bị từ chối.
UPDATE "OwnGameReview" SET "checks" = ARRAY['g2a', 'g4d'] WHERE "gameSlug" = 'g9k-test-review';
DO $$
BEGIN
    BEGIN
        UPDATE "OwnGameReview" SET "checks" = ARRAY['g9z'] WHERE "gameSlug" = 'g9k-test-review';
        RAISE EXCEPTION 'own game review: unknown check g9z should be refused';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
END $$;

-- Slug: chữ thường, số, gạch ngang; có chữ hoa hay khoảng trắng bị từ chối.
DO $$
BEGIN
    BEGIN
        INSERT INTO "OwnGameReview" ("gameSlug") VALUES ('G9K Bad Slug');
        RAISE EXCEPTION 'own game review: a slug with spaces should be refused';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
END $$;

-- Xoá dòng test để không để lại dữ liệu.
DELETE FROM "OwnGameReview" WHERE "gameSlug" = 'g9k-test-review';
