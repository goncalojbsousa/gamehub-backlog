-- S6: "Xe ủi tuyết" nằm trên kệ cho mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r record;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-xe-ui-tuyet';
    IF NOT FOUND THEN RAISE EXCEPTION 'g9k-xe-ui-tuyet has no GameCuration row'; END IF;
    IF r."shelf" <> 'SHELF' OR r."ageRating" <> 'ALL' OR NOT r."hasResultSdk" OR r."scoreOrder" <> 'DESC' THEN
        RAISE EXCEPTION 'g9k-xe-ui-tuyet curation is wrong: % % % %', r."shelf", r."ageRating", r."hasResultSdk", r."scoreOrder";
    END IF;
    IF r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'g9k-xe-ui-tuyet skills are % / %', r."primarySkill", r."secondarySkill";
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-xe-ui-tuyet';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-xe-ui-tuyet', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-xe-ui-tuyet') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the S6 insert overwrote an admin edit';
    END IF;
END $$;
