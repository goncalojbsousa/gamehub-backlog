-- Chấm hội làm game giấu tên ("So hai bài"): docs/nghiep-vu/79-cham-jam-giau-ten.md. Chủ dự án duyệt 22/12/2026.
--
-- Ban tổ chức chọn cho mỗi kỳ ("GameJam"."judgingMode"): SINGLE chấm từng bài như cũ (mặc định), PAIRS so hai
-- bài, BOTH cả hai. "JamPair" là một cặp giao cho một giám khảo: hai bài hiện là "Bài A", "Bài B"; với từng tiêu
-- chí (giám khảo, chủ đề) chọn một bài hoặc ngang nhau. Trả lời rồi mới hiện tên, nên trả lời xong là khoá.
--
-- Điểm mỗi tiêu chí = 100 × (số lần thắng + ½ số lần ngang nhau) / số lần được so.
-- Phần giám khảo (25%) và chủ đề (15%) của điểm jam giữ nguyên, chỉ đổi nguồn điểm.
--
-- Database tự giữ:
--   - mỗi giám khảo so mỗi bài "pairRounds" lần (hoặc với mọi bài khác, nếu hội ít bài), không lặp cặp;
--   - không bao giờ giao bài của studio mình, bài đã khai tránh, bài chưa đạt QA hay trượt kiểm chứng;
--   - khai tránh sau khi so thì cả cặp đó bị bỏ, để bài kia không bị thiệt;
--   - công bố rồi thì khoá; có cặp mới hay đổi cách chấm sau lần tính cuối thì phải tính lại.
--
-- Sửa bốn hàm của 20261222120000_game_jam (thân cũ giữ nguyên, chỉ thêm phần so cặp):
--   game_jam_guard, jam_score_guard, jam_compute, jam_publish.

ALTER TABLE "GameJam"
    ADD COLUMN "judgingMode"    VARCHAR(6)  NOT NULL DEFAULT 'SINGLE',
    ADD COLUMN "pairRounds"     SMALLINT    NOT NULL DEFAULT 3,
    ADD COLUMN "judgingSetById" UUID,
    ADD COLUMN "judgingSetAt"   TIMESTAMPTZ,
    ADD CONSTRAINT "GameJam_judging_check" CHECK ("judgingMode" IN ('SINGLE', 'PAIRS', 'BOTH') AND "pairRounds" BETWEEN 1 AND 10),
    ADD CONSTRAINT "GameJam_judgingSetById_fkey" FOREIGN KEY ("judgingSetById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "idx_game_jam_judging_set_by" ON "GameJam" ("judgingSetById");

CREATE TABLE "JamPair" (
    "id"         UUID        NOT NULL DEFAULT gen_random_uuid(),
    "jamId"      UUID        NOT NULL,
    "judgeId"    UUID        NOT NULL,
    -- entry1Id < entry2Id, để một cặp chỉ có một cách ghi và khoá duy nhất chặn được cặp lặp.
    "entry1Id"   UUID        NOT NULL,
    "entry2Id"   UUID        NOT NULL,
    "flipped"    BOOLEAN     NOT NULL DEFAULT false, -- true: Bài A là entry2
    "judgePick"  SMALLINT,                           -- 1 | 2 | 0 ngang nhau: đẹp, phút đầu dễ hiểu, thương nhau
    "themePick"  SMALLINT,                           -- 1 | 2 | 0 ngang nhau: chủ đề
    "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now(),
    "answeredAt" TIMESTAMPTZ,
    "skippedAt"  TIMESTAMPTZ,                        -- giám khảo xin đổi cặp (bài không mở được)
    CONSTRAINT "JamPair_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "JamPair_once_key" UNIQUE ("judgeId", "entry1Id", "entry2Id"),
    CONSTRAINT "JamPair_jamId_fkey" FOREIGN KEY ("jamId") REFERENCES "GameJam"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamPair_judgeId_fkey" FOREIGN KEY ("judgeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamPair_entry1Id_fkey" FOREIGN KEY ("entry1Id") REFERENCES "JamEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamPair_entry2Id_fkey" FOREIGN KEY ("entry2Id") REFERENCES "JamEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamPair_order_check" CHECK ("entry1Id" < "entry2Id"),
    CONSTRAINT "JamPair_answer_check" CHECK (
        ("judgePick" IS NULL) = ("answeredAt" IS NULL) AND ("themePick" IS NULL) = ("answeredAt" IS NULL)
        AND coalesce("judgePick", 0) BETWEEN 0 AND 2 AND coalesce("themePick", 0) BETWEEN 0 AND 2
        AND ("answeredAt" IS NULL OR "skippedAt" IS NULL)
    )
);
CREATE INDEX "idx_jam_pair_jam_judge" ON "JamPair" ("jamId", "judgeId");
CREATE INDEX "idx_jam_pair_entry1" ON "JamPair" ("entry1Id", "entry2Id");
CREATE INDEX "idx_jam_pair_entry2" ON "JamPair" ("entry2Id");

-- Các bài giám khảo này được so: đạt QA, không trượt kiểm chứng, không phải bài phải tránh.
CREATE FUNCTION app_private.jam_pair_entries(p_jam uuid, p_judge uuid) RETURNS TABLE ("entryId" uuid)
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT en."id"
      FROM public."JamEntry" en JOIN public."GameSubmission" g ON g."id" = en."submissionId"
     WHERE en."jamId" = p_jam AND en."status" = 'ACCEPTED' AND en."factCheck" <> 'FAIL' AND g."gameSlug" IS NOT NULL
       AND NOT app_private.jam_recused(en."id", p_judge);
$$;

-- Các cặp được tính, mỗi cặp hai dòng (một dòng mỗi bài): thắng 1, ngang nhau 0,5, thua 0.
-- Cặp có bài đã rời hội, hay bài mà giám khảo phải tránh, thì bỏ cả cặp.
CREATE FUNCTION app_private.jam_counted_pairs(p_jam uuid)
RETURNS TABLE ("entryId" uuid, "judgeId" uuid, "judgePoints" numeric, "themePoints" numeric)
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT x.entry, p."judgeId",
           CASE p."judgePick" WHEN 0 THEN 0.5 WHEN x.side THEN 1 ELSE 0 END,
           CASE p."themePick" WHEN 0 THEN 0.5 WHEN x.side THEN 1 ELSE 0 END
      FROM public."JamPair" p CROSS JOIN LATERAL (VALUES (p."entry1Id", 1), (p."entry2Id", 2)) x(entry, side)
     WHERE p."jamId" = p_jam AND p."answeredAt" IS NOT NULL
       AND 2 = (SELECT count(*) FROM app_private.jam_pair_entries(p_jam, p."judgeId") e WHERE e."entryId" IN (p."entry1Id", p."entry2Id"));
$$;

CREATE FUNCTION app_private.jam_pair_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    j record;
BEGIN
    IF TG_OP = 'DELETE' THEN
        -- Xoá theo khoá ngoại (xoá tài khoản, xoá kỳ) thì qua; xoá thẳng sau khi công bố thì chặn.
        IF pg_trigger_depth() = 1 AND EXISTS (SELECT 1 FROM public."GameJam" g WHERE g."id" = OLD."jamId" AND g."publishedAt" IS NOT NULL) THEN
            RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001';
        END IF;
        RETURN OLD;
    END IF;
    -- Khoá dòng kỳ để không so chen vào giữa lúc đang tính điểm hay công bố.
    SELECT g."publishedAt", g."judgingMode" INTO j FROM public."GameJam" g WHERE g."id" = NEW."jamId" FOR SHARE;
    IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
    IF j."judgingMode" = 'SINGLE' THEN RAISE EXCEPTION 'jam.pairs_off' USING ERRCODE = 'P0001'; END IF;
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."jamId", NEW."judgeId", NEW."entry1Id", NEW."entry2Id", NEW."flipped", NEW."createdAt")
           IS DISTINCT FROM (OLD."id", OLD."jamId", OLD."judgeId", OLD."entry1Id", OLD."entry2Id", OLD."flipped", OLD."createdAt") THEN
            RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
        END IF;
        -- Tên hai bài đã hiện (hoặc cặp đã đổi): không sửa được nữa.
        IF OLD."answeredAt" IS NOT NULL OR OLD."skippedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.pair_done' USING ERRCODE = 'P0001'; END IF;
    ELSE
        NEW."judgePick" := NULL; NEW."themePick" := NULL; NEW."answeredAt" := NULL; NEW."skippedAt" := NULL;
        NEW."createdAt" := clock_timestamp();
    END IF;
    IF NOT app_private.jam_may_judge(NEW."jamId", NEW."judgeId", 'SCORE') THEN RAISE EXCEPTION 'jam.judge_only' USING ERRCODE = 'P0001'; END IF;
    IF app_private.jam_recused(NEW."entry1Id", NEW."judgeId") OR app_private.jam_recused(NEW."entry2Id", NEW."judgeId") THEN
        RAISE EXCEPTION 'jam.recused' USING ERRCODE = 'P0001';
    END IF;
    IF 2 <> (SELECT count(*) FROM app_private.jam_pair_entries(NEW."jamId", NEW."judgeId") e WHERE e."entryId" IN (NEW."entry1Id", NEW."entry2Id")) THEN
        RAISE EXCEPTION 'jam.bad_state' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."answeredAt" IS NOT NULL THEN NEW."answeredAt" := clock_timestamp(); END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "jam_pair_guard" BEFORE INSERT OR UPDATE OR DELETE ON "JamPair" FOR EACH ROW EXECUTE FUNCTION app_private.jam_pair_guard();

-- Cặp đang chờ giám khảo này trả lời, hoặc cặp mới; NULL khi mọi bài đã đủ số lần so.
-- Ưu tiên: bài được giám khảo này so ít nhất, rồi cặp ít giám khảo khác so nhất, rồi ngẫu nhiên.
CREATE FUNCTION app_private.jam_next_pair(p_slug text, p_judge uuid) RETURNS uuid
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    j record;
    v uuid;
BEGIN
    SELECT g."id", g."publishedAt", g."judgingMode", g."pairRounds" INTO j FROM public."GameJam" g WHERE g."slug" = p_slug FOR SHARE;
    IF NOT FOUND THEN RAISE EXCEPTION 'jam.not_found' USING ERRCODE = 'P0001'; END IF;
    IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
    IF j."judgingMode" = 'SINGLE' THEN RAISE EXCEPTION 'jam.pairs_off' USING ERRCODE = 'P0001'; END IF;
    IF NOT app_private.jam_may_judge(j."id", p_judge, 'SCORE') THEN RAISE EXCEPTION 'jam.judge_only' USING ERRCODE = 'P0001'; END IF;
    -- Hai tab cùng lúc vẫn nhận cùng một cặp.
    PERFORM pg_advisory_xact_lock(hashtext('jam_pair:' || j."id"::text || p_judge::text));

    -- Cặp chờ mà một bài đã rời hội hoặc giám khảo vừa khai tránh: bỏ.
    DELETE FROM public."JamPair" p
     WHERE p."jamId" = j."id" AND p."judgeId" = p_judge AND p."answeredAt" IS NULL AND p."skippedAt" IS NULL
       AND 2 <> (SELECT count(*) FROM app_private.jam_pair_entries(j."id", p_judge) e WHERE e."entryId" IN (p."entry1Id", p."entry2Id"));
    SELECT p."id" INTO v FROM public."JamPair" p
     WHERE p."jamId" = j."id" AND p."judgeId" = p_judge AND p."answeredAt" IS NULL AND p."skippedAt" IS NULL
     ORDER BY p."createdAt" LIMIT 1;
    IF v IS NOT NULL THEN RETURN v; END IF;

    WITH c AS (
        SELECT e."entryId" AS entry,
               (SELECT count(*) FROM app_private.jam_counted_pairs(j."id") k WHERE k."entryId" = e."entryId" AND k."judgeId" = p_judge) AS n
          FROM app_private.jam_pair_entries(j."id", p_judge) e
    )
    INSERT INTO public."JamPair" ("jamId", "judgeId", "entry1Id", "entry2Id", "flipped")
    SELECT j."id", p_judge, a.entry, b.entry, random() < 0.5
      FROM c a JOIN c b ON a.entry < b.entry
     WHERE least(a.n, b.n) < j."pairRounds"
       AND NOT EXISTS (SELECT 1 FROM public."JamPair" p WHERE p."judgeId" = p_judge AND p."entry1Id" = a.entry AND p."entry2Id" = b.entry)
     ORDER BY least(a.n, b.n), greatest(a.n, b.n),
              (SELECT count(*) FROM public."JamPair" p WHERE p."entry1Id" = a.entry AND p."entry2Id" = b.entry), random()
     LIMIT 1
    RETURNING "id" INTO v;
    RETURN v;
END $$;

-- Tiến độ của một giám khảo: số cặp đã tính, và ước lượng số cặp còn lại.
CREATE FUNCTION app_private.jam_pair_progress(p_jam uuid, p_judge uuid) RETURNS TABLE ("done" int, "left" int)
LANGUAGE sql STABLE SET search_path = '' AS $$
    WITH k AS (SELECT c."entryId" FROM app_private.jam_counted_pairs(p_jam) c WHERE c."judgeId" = p_judge),
    e AS (
        SELECT x."entryId", (SELECT count(*) FROM k WHERE k."entryId" = x."entryId") AS n, count(*) OVER () AS total
          FROM app_private.jam_pair_entries(p_jam, p_judge) x
    )
    SELECT ((SELECT count(*) FROM k) / 2)::int,
           coalesce((SELECT ceil(sum(greatest(0, least(g."pairRounds", e.total - 1) - e.n)) / 2.0) FROM e), 0)::int
      FROM public."GameJam" g WHERE g."id" = p_jam;
$$;

-- ── Hàm cũ, thêm phần so cặp ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION app_private.game_jam_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF (NEW."slug", NEW."createdAt") IS DISTINCT FROM (OLD."slug", OLD."createdAt") THEN
        RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
    END IF;
    IF OLD."publishedAt" IS NOT NULL AND (NEW."publishedAt", NEW."publishedById", NEW."scoredAt") IS DISTINCT FROM (OLD."publishedAt", OLD."publishedById", OLD."scoredAt") THEN
        RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."scoredAt" IS DISTINCT FROM OLD."scoredAt" AND NOT coalesce(app_private.is_admin(NEW."scoredById"), false) THEN
        RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001';
    END IF;
    -- Cách chấm: chỉ admin đổi, và khoá khi đã công bố. Đổi sau lần tính điểm thì phải tính lại (jam_publish).
    IF (NEW."judgingMode", NEW."pairRounds") IS DISTINCT FROM (OLD."judgingMode", OLD."pairRounds") THEN
        IF OLD."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
        IF NOT coalesce(app_private.is_admin(NEW."judgingSetById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        NEW."judgingSetAt" := clock_timestamp();
    END IF;
    IF NEW."publishedAt" IS NOT NULL AND OLD."publishedAt" IS NULL THEN
        IF NOT coalesce(app_private.is_admin(NEW."publishedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        IF (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date <= NEW."playEndsOn" THEN RAISE EXCEPTION 'jam.too_early' USING ERRCODE = 'P0001'; END IF;
        NEW."publishedAt" := now();
    END IF;
    RETURN NEW;
END $$;

-- Kỳ chỉ so hai bài thì không nhận điểm 0–100.
CREATE OR REPLACE FUNCTION app_private.jam_score_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    e record;
    published timestamptz;
    mode text;
BEGIN
    IF TG_OP = 'DELETE' THEN
        -- Xoá theo khoá ngoại (xoá tài khoản, xoá kỳ) thì qua; xoá thẳng sau khi công bố thì chặn.
        IF pg_trigger_depth() = 1 AND EXISTS (
            SELECT 1 FROM public."JamEntry" en JOIN public."GameJam" j ON j."id" = en."jamId"
             WHERE en."id" = OLD."entryId" AND j."publishedAt" IS NOT NULL
        ) THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
        RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE' AND (NEW."entryId", NEW."judgeId", NEW."createdAt") IS DISTINCT FROM (OLD."entryId", OLD."judgeId", OLD."createdAt") THEN
        RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
    END IF;
    SELECT en."jamId", en."status" INTO e FROM public."JamEntry" en WHERE en."id" = NEW."entryId";
    -- Khoá dòng kỳ để không chấm chen vào giữa lúc đang tính điểm hay công bố.
    SELECT j."publishedAt", j."judgingMode" INTO published, mode FROM public."GameJam" j WHERE j."id" = e."jamId" FOR SHARE;
    IF published IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
    IF mode = 'PAIRS' THEN RAISE EXCEPTION 'jam.marks_off' USING ERRCODE = 'P0001'; END IF;
    IF NOT app_private.jam_may_judge(e."jamId", NEW."judgeId", 'SCORE') THEN RAISE EXCEPTION 'jam.judge_only' USING ERRCODE = 'P0001'; END IF;
    IF app_private.jam_recused(NEW."entryId", NEW."judgeId") THEN RAISE EXCEPTION 'jam.recused' USING ERRCODE = 'P0001'; END IF;
    IF e."status" <> 'ACCEPTED' THEN RAISE EXCEPTION 'jam.bad_state' USING ERRCODE = 'P0001'; END IF;
    NEW."updatedAt" := clock_timestamp();
    RETURN NEW;
END $$;

-- Công thức §7 của tài liệu 70 giữ nguyên; điểm giám khảo và chủ đề lấy theo cách chấm của kỳ.
CREATE OR REPLACE FUNCTION app_private.jam_compute(p_slug text, p_admin uuid) RETURNS int
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    j public."GameJam"%ROWTYPE;
    n int;
BEGIN
    IF NOT coalesce(app_private.is_admin(p_admin), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
    SELECT * INTO j FROM public."GameJam" WHERE "slug" = p_slug FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'jam.not_found' USING ERRCODE = 'P0001'; END IF;
    IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;

    WITH m AS (SELECT * FROM app_private.jam_metrics(j."id")),
    r AS (
        SELECT m.*, (m."players" >= j."minPlayers") AS ok FROM m
    ),
    pr AS (
        SELECT r."entryId",
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY r."avgPlayMs") ELSE 0.5 END AS p_time,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY r."d1") ELSE 0.5 END AS p_d1,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY r."d7") ELSE 0.5 END AS p_d7,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY r."playRate") ELSE 0.5 END AS p_play
          FROM r WHERE r.ok
    ),
    -- Chấm từng bài: trung bình các giám khảo đã chấm.
    sg AS (
        SELECT sc."entryId", avg(sc."judgeScore") AS judge, avg(sc."themeScore") AS theme
          FROM public."JamScore" sc JOIN r ON r."entryId" = sc."entryId"
         WHERE j."judgingMode" IN ('SINGLE', 'BOTH') AND NOT app_private.jam_recused(sc."entryId", sc."judgeId")
         GROUP BY sc."entryId"
    ),
    -- So hai bài: 100 × (số lần thắng + ½ số lần ngang nhau) / số lần được so.
    pc AS (SELECT * FROM app_private.jam_counted_pairs(j."id") WHERE j."judgingMode" IN ('PAIRS', 'BOTH')),
    pg AS (SELECT pc."entryId", 100 * avg(pc."judgePoints") AS judge, 100 * avg(pc."themePoints") AS theme FROM pc GROUP BY pc."entryId"),
    who AS (
        SELECT u."entryId", count(DISTINCT u."judgeId") AS judges FROM (
            SELECT sc."entryId", sc."judgeId" FROM public."JamScore" sc JOIN sg ON sg."entryId" = sc."entryId" WHERE NOT app_private.jam_recused(sc."entryId", sc."judgeId")
            UNION ALL SELECT pc."entryId", pc."judgeId" FROM pc
        ) u GROUP BY u."entryId"
    ),
    -- Cả hai cách: mỗi cách một nửa; bài chỉ có một cách thì lấy cách đó.
    jd AS (
        SELECT who."entryId", who.judges,
               (coalesce(sg.judge, pg.judge) + coalesce(pg.judge, sg.judge)) / 2 AS judge,
               (coalesce(sg.theme, pg.theme) + coalesce(pg.theme, sg.theme)) / 2 AS theme
          FROM who LEFT JOIN sg ON sg."entryId" = who."entryId" LEFT JOIN pg ON pg."entryId" = who."entryId"
    ),
    s AS (
        SELECT r.*, coalesce(jd.judges, 0) AS judges, jd.judge, jd.theme, (100 * (0.20 * pr.p_time + 0.15 * pr.p_d1 + 0.15 * pr.p_d7 + 0.10 * pr.p_play) / 0.60)::numeric AS metrics,
               (100 * (0.20 * pr.p_time + 0.15 * pr.p_d1 + 0.15 * pr.p_d7 + 0.10 * pr.p_play))::numeric AS part
          FROM r LEFT JOIN pr ON pr."entryId" = r."entryId" LEFT JOIN jd ON jd."entryId" = r."entryId"
    )
    UPDATE public."JamEntry" en
       SET "players" = s."players", "avgPlayMs" = s."avgPlayMs", "d1" = s."d1", "d7" = s."d7", "playRate" = s."playRate",
           "ranked" = s.ok,
           "metricsScore" = CASE WHEN s.ok THEN round(s.metrics, 2) END,
           "judgeScore" = round(s.judge, 2), "themeScore" = round(s.theme, 2), "judgeCount" = s.judges,
           "finalScore" = CASE WHEN s.ok AND s.judges > 0 THEN round(s.part + 0.25 * s.judge + 0.15 * s.theme, 2) END,
           "computedById" = p_admin
      FROM s WHERE en."id" = s."entryId";
    GET DIAGNOSTICS n = ROW_COUNT;

    -- Bài trượt kiểm chứng hay bị trả về sau lần tính trước: bỏ khỏi bảng.
    UPDATE public."JamEntry" en
       SET "ranked" = false, "metricsScore" = NULL, "finalScore" = NULL, "computedById" = p_admin
     WHERE en."jamId" = j."id" AND (en."factCheck" = 'FAIL' OR en."status" <> 'ACCEPTED') AND (en."ranked" OR en."metricsScore" IS NOT NULL);

    UPDATE public."GameJam" SET "scoredAt" = clock_timestamp(), "scoredById" = p_admin WHERE "id" = j."id";
    RETURN n;
END $$;

CREATE OR REPLACE FUNCTION app_private.jam_publish(p_slug text, p_admin uuid) RETURNS timestamptz
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v timestamptz;
BEGIN
    IF NOT coalesce(app_private.is_admin(p_admin), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public."GameJam" WHERE "slug" = p_slug AND "scoredAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'jam.not_scored' USING ERRCODE = 'P0001';
    END IF;
    -- Có người chấm, khai tránh hay kiểm chứng sau lần tính cuối: phải tính lại trước khi công bố.
    PERFORM 1 FROM public."GameJam" WHERE "slug" = p_slug FOR UPDATE;
    IF EXISTS (
        SELECT 1 FROM public."GameJam" j JOIN public."JamEntry" en ON en."jamId" = j."id"
         WHERE j."slug" = p_slug AND j."publishedAt" IS NULL
           AND (en."factCheckedAt" > j."scoredAt"
                OR j."judgingSetAt" > j."scoredAt"
                OR EXISTS (SELECT 1 FROM public."JamPair" p WHERE p."jamId" = j."id" AND p."answeredAt" > j."scoredAt")
                OR EXISTS (SELECT 1 FROM public."JamScore" sc WHERE sc."entryId" = en."id" AND sc."updatedAt" > j."scoredAt")
                OR EXISTS (SELECT 1 FROM public."JamRecusal" x WHERE x."entryId" = en."id" AND x."createdAt" > j."scoredAt"))
    ) THEN RAISE EXCEPTION 'jam.not_scored' USING ERRCODE = 'P0001'; END IF;
    UPDATE public."GameJam" SET "publishedAt" = now(), "publishedById" = p_admin
     WHERE "slug" = p_slug AND "publishedAt" IS NULL
    RETURNING "publishedAt" INTO v;
    IF v IS NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
    RETURN v;
END $$;

ALTER TABLE "JamPair" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.jam_pair_entries(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_counted_pairs(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_pair_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_next_pair(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_pair_progress(uuid, uuid) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "JamPair" FROM anon, authenticated';
    END IF;
END $$;
