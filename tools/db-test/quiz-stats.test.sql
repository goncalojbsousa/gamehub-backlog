-- QuizStat: cộng dồn theo bộ, không nhận số vô lý, khoá với anon/authenticated.
DO $$
DECLARE ok boolean;
BEGIN
    INSERT INTO "QuizStat" ("quizId", "attempts", "points") VALUES ('g9k-2048', 1, 2)
    ON CONFLICT ("quizId") DO UPDATE SET "attempts" = "QuizStat"."attempts" + 1, "points" = "QuizStat"."points" + 2;
    INSERT INTO "QuizStat" ("quizId", "attempts", "points") VALUES ('g9k-2048', 1, 3)
    ON CONFLICT ("quizId") DO UPDATE SET "attempts" = "QuizStat"."attempts" + 1, "points" = "QuizStat"."points" + 3;
    IF (SELECT "attempts" * 100 + "points" FROM "QuizStat" WHERE "quizId" = 'g9k-2048') <> 205 THEN
        RAISE EXCEPTION 'quiz stats: totals do not add up';
    END IF;
    ok := false;
    BEGIN
        UPDATE "QuizStat" SET "points" = 7 WHERE "quizId" = 'g9k-2048';
    EXCEPTION WHEN check_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'quiz stats: more points than 3 per attempt was accepted'; END IF;
    IF has_table_privilege('anon', 'public."QuizStat"', 'SELECT') OR has_table_privilege('authenticated', 'public."QuizStat"', 'INSERT') THEN
        RAISE EXCEPTION 'quiz stats: open to the public API';
    END IF;
END $$;
