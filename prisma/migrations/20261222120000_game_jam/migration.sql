-- Hội làm game (game jam) cho studio: docs/nghiep-vu/70-game-jam-tet-2027.md (luật chung, Tết 2027) và
-- docs/nghiep-vu/73-hoi-lam-game-giang-sinh-2026.md (Giáng Sinh 2026). Chủ dự án duyệt 22/12/2026.
--
-- Ba bảng, dùng chung cho mọi kỳ (mỗi kỳ là một dòng "GameJam", tìm theo slug):
--   "GameJam"  : một kỳ (slug tiếng Anh, chủ đề, các mốc giờ Việt Nam, tối đa bao nhiêu bài, ngưỡng
--                người chơi, giờ công bố kết quả).
--   "JamEntry" : một bài dự. Mỗi kỳ một bài một studio; một bài gửi (GameSubmission) chỉ dự một kỳ.
--                NEW = game mới gửi trong kỳ; UPDATE = bản mới của game đã lên kệ (chấm chung một bảng).
--   "JamVote"  : giải "Người chơi chọn" (§6a): mỗi tài khoản một phiếu mỗi ngày (giờ Việt Nam) cho cả kỳ.
--
-- Không tiền, không giải tiền. Số phiếu không hiện công khai tới ngày công bố và không cộng vào điểm.
--
-- Quyền: RLS bật, không cấp gì cho anon, authenticated; đọc và ghi chỉ qua máy chủ. Database tự giữ:
--   - nhận bài chỉ trong khung opensAt..closesAt, studio đang hoạt động, đúng studio của bài gửi,
--     tối đa "maxEntries" bài đang dự (khoá theo kỳ để hai bài cùng lúc không vượt);
--   - bài mới đặt trạng thái ENTERED, không điểm; kỳ, bài gửi, studio, loại không đổi được;
--   - chỉ admin (app_private.is_admin) duyệt bài, ghi điểm giám khảo, tính điểm và công bố;
--   - công bố rồi thì điểm khoá lại; công bố chỉ được sau khi hết khung chơi;
--   - phiếu chỉ trong khung chơi, tài khoản từ 7 ngày, đã chơi hết một lượt game đó, không phải bài của
--     studio mình; phiếu không sửa được, chỉ admin loại phiếu gian lận trước khi công bố.
--
-- Hàm:
--   app_private.jam_metrics(jam)           số liệu từng bài (người chơi, thời gian TB, D1, D7, tỉ lệ bấm chơi)
--                                          sau khi loại lượt chơi của thành viên studio, tài khoản tạo chưa
--                                          tới 24 giờ trước lượt chơi, lượt có cờ; tối đa 60 phút/người/bài.
--   app_private.jam_compute(slug, admin)   ghi số liệu và điểm theo §7 vào "JamEntry" (bấm "Tính điểm").
--   app_private.jam_publish(slug, admin)   công bố (bấm "Công bố").
--   app_private.jam_market_games(player, slug)  số game khác nhau của kỳ mà người chơi đã chơi xong một lượt,
--                                          cho huy hiệu người chơi (5 game).

-- ── GameJam ─────────────────────────────────────────────────────────────────
CREATE TABLE "GameJam" (
    "id"             UUID         NOT NULL DEFAULT gen_random_uuid(),
    "slug"           VARCHAR(60)  NOT NULL,
    "title"          VARCHAR(80)  NOT NULL,
    "theme"          VARCHAR(80)  NOT NULL,
    "opensAt"        TIMESTAMPTZ  NOT NULL,
    "closesAt"       TIMESTAMPTZ  NOT NULL,
    "fixDeadline"    TIMESTAMPTZ  NOT NULL,
    "playStartsOn"   DATE         NOT NULL,
    "playEndsOn"     DATE         NOT NULL,
    "d7LastFirstDay" DATE         NOT NULL,
    "resultsOn"      DATE         NOT NULL,
    "maxEntries"     SMALLINT     NOT NULL DEFAULT 40,
    "minPlayers"     INTEGER      NOT NULL DEFAULT 100,
    "playCapMinutes" SMALLINT     NOT NULL DEFAULT 60,
    "scoredAt"       TIMESTAMPTZ,
    "scoredById"     UUID,
    "publishedAt"    TIMESTAMPTZ,
    "publishedById"  UUID,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameJam_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameJam_slug_key" UNIQUE ("slug"),
    CONSTRAINT "GameJam_scoredById_fkey" FOREIGN KEY ("scoredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameJam_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameJam_slug_check" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT "GameJam_text_check" CHECK (char_length(btrim("title")) BETWEEN 2 AND 80 AND char_length(btrim("theme")) BETWEEN 2 AND 80),
    CONSTRAINT "GameJam_dates_check" CHECK (
        "opensAt" < "closesAt" AND "closesAt" <= "fixDeadline"
        AND ("fixDeadline" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date < "playStartsOn"
        AND "playStartsOn" <= "d7LastFirstDay" AND "d7LastFirstDay" <= "playEndsOn" AND "playEndsOn" < "resultsOn"
    ),
    CONSTRAINT "GameJam_limits_check" CHECK ("maxEntries" BETWEEN 1 AND 200 AND "minPlayers" BETWEEN 1 AND 100000 AND "playCapMinutes" BETWEEN 1 AND 600),
    CONSTRAINT "GameJam_published_check" CHECK ("publishedAt" IS NULL OR ("publishedById" IS NOT NULL AND "scoredAt" IS NOT NULL))
);
CREATE INDEX "idx_game_jam_scored_by" ON "GameJam" ("scoredById");
CREATE INDEX "idx_game_jam_published_by" ON "GameJam" ("publishedById");

-- ── JamEntry ────────────────────────────────────────────────────────────────
CREATE TABLE "JamEntry" (
    "id"               UUID         NOT NULL DEFAULT gen_random_uuid(),
    "jamId"            UUID         NOT NULL,
    "submissionId"     UUID         NOT NULL,
    "studioId"         UUID         NOT NULL,
    "kind"             VARCHAR(6)   NOT NULL DEFAULT 'NEW',
    "note"             VARCHAR(300) NOT NULL DEFAULT '',
    "status"           VARCHAR(9)   NOT NULL DEFAULT 'ENTERED',
    "reviewedById"     UUID,
    "reviewedAt"       TIMESTAMPTZ,
    -- Giám khảo, 0–100, trung bình của ban giám khảo: đẹp, phút đầu, thương nhau (ngang nhau, chung 25%);
    -- chủ đề là điểm riêng (15%).
    "judgeLooks"       SMALLINT,
    "judgeFirstMinute" SMALLINT,
    "judgeTheme"       SMALLINT,
    "judgeKindness"    SMALLINT,
    "judgedById"       UUID,
    "judgedAt"         TIMESTAMPTZ,
    -- Số liệu và điểm, ghi bởi app_private.jam_compute.
    "players"          INTEGER,
    "avgPlayMs"        INTEGER,
    "d1"               NUMERIC(5,4),
    "d7"               NUMERIC(5,4),
    "playRate"         NUMERIC(5,4),
    "ranked"           BOOLEAN      NOT NULL DEFAULT false,
    "metricsScore"     NUMERIC(5,2),
    "finalScore"       NUMERIC(5,2),
    "computedById"     UUID,
    "computedAt"       TIMESTAMPTZ,
    "createdAt"        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "JamEntry_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "JamEntry_submission_key" UNIQUE ("submissionId"),
    CONSTRAINT "JamEntry_studio_key" UNIQUE ("jamId", "studioId"),
    CONSTRAINT "JamEntry_jamId_fkey" FOREIGN KEY ("jamId") REFERENCES "GameJam"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_judgedById_fkey" FOREIGN KEY ("judgedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_computedById_fkey" FOREIGN KEY ("computedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "JamEntry_kind_check" CHECK ("kind" IN ('NEW', 'UPDATE')),
    CONSTRAINT "JamEntry_status_check" CHECK ("status" IN ('ENTERED', 'ACCEPTED', 'RETURNED', 'WITHDRAWN')),
    CONSTRAINT "JamEntry_note_check" CHECK ("note" !~ '[<>]' AND ("kind" = 'NEW' OR char_length(btrim("note")) >= 10)),
    CONSTRAINT "JamEntry_judge_check" CHECK (
        coalesce("judgeLooks", 0) BETWEEN 0 AND 100 AND coalesce("judgeFirstMinute", 0) BETWEEN 0 AND 100
        AND coalesce("judgeTheme", 0) BETWEEN 0 AND 100 AND coalesce("judgeKindness", 0) BETWEEN 0 AND 100
        -- Cả bốn tiêu chí cùng có hoặc cùng trống.
        AND num_nulls("judgeLooks", "judgeFirstMinute", "judgeTheme", "judgeKindness") IN (0, 4)
    ),
    CONSTRAINT "JamEntry_metrics_check" CHECK (
        coalesce("players", 0) >= 0 AND coalesce("avgPlayMs", 0) >= 0
        AND coalesce("d1", 0) BETWEEN 0 AND 1 AND coalesce("d7", 0) BETWEEN 0 AND 1 AND coalesce("playRate", 0) BETWEEN 0 AND 1
        AND coalesce("metricsScore", 0) BETWEEN 0 AND 100 AND coalesce("finalScore", 0) BETWEEN 0 AND 100
        AND ("finalScore" IS NULL OR "ranked")
    )
);
CREATE INDEX "idx_jam_entry_jam_status" ON "JamEntry" ("jamId", "status");
CREATE INDEX "idx_jam_entry_studio" ON "JamEntry" ("studioId");
CREATE INDEX "idx_jam_entry_reviewed_by" ON "JamEntry" ("reviewedById");
CREATE INDEX "idx_jam_entry_judged_by" ON "JamEntry" ("judgedById");
CREATE INDEX "idx_jam_entry_computed_by" ON "JamEntry" ("computedById");

-- ── Luật của JamEntry ────────────────────────────────────────────────────────
CREATE FUNCTION app_private.jam_entry_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    j public."GameJam"%ROWTYPE;
    s record;
    n int;
BEGIN
    NEW."note" := btrim(NEW."note");
    NEW."updatedAt" := now();
    SELECT * INTO j FROM public."GameJam" WHERE "id" = NEW."jamId";

    IF TG_OP = 'INSERT' THEN
        IF now() < j."opensAt" THEN RAISE EXCEPTION 'jam.not_open' USING ERRCODE = 'P0001'; END IF;
        IF now() > j."closesAt" THEN RAISE EXCEPTION 'jam.closed' USING ERRCODE = 'P0001'; END IF;
        SELECT g."studioId", g."status", g."gameSlug", g."playUrl", st."status" AS studio_status INTO s
          FROM public."GameSubmission" g JOIN public."Studio" st ON st."id" = g."studioId"
         WHERE g."id" = NEW."submissionId";
        IF s."studioId" IS DISTINCT FROM NEW."studioId" THEN RAISE EXCEPTION 'jam.wrong_studio' USING ERRCODE = 'P0001'; END IF;
        IF s.studio_status <> 'ACTIVE' THEN RAISE EXCEPTION 'jam.studio_suspended' USING ERRCODE = 'P0001'; END IF;
        -- Game mới: bài đang chờ QA. Bản Tết: game đã lên kệ.
        IF NEW."kind" = 'NEW' AND s."status" NOT IN ('SUBMITTED', 'IN_QA') THEN RAISE EXCEPTION 'jam.bad_submission' USING ERRCODE = 'P0001'; END IF;
        IF NEW."kind" = 'UPDATE' AND (s."status" <> 'APPROVED' OR s."gameSlug" IS NULL) THEN RAISE EXCEPTION 'jam.bad_submission' USING ERRCODE = 'P0001'; END IF;
        -- Một game không dự hai kỳ: cùng bài gửi, hoặc gửi lại cùng địa chỉ game thành bài mới.
        IF EXISTS (
            SELECT 1 FROM public."JamEntry" o
              JOIN public."GameSubmission" og ON og."id" = o."submissionId"
             WHERE o."jamId" <> NEW."jamId" AND o."studioId" = NEW."studioId"
               AND (o."submissionId" = NEW."submissionId" OR lower(rtrim(og."playUrl", '/')) = lower(rtrim(s."playUrl", '/')))
        ) THEN RAISE EXCEPTION 'jam.other_jam' USING ERRCODE = 'P0001'; END IF;
        PERFORM pg_advisory_xact_lock(hashtext('game_jam:' || NEW."jamId"::text));
        SELECT count(*) INTO n FROM public."JamEntry" e WHERE e."jamId" = NEW."jamId" AND e."status" IN ('ENTERED', 'ACCEPTED');
        IF n >= j."maxEntries" THEN RAISE EXCEPTION 'jam.full' USING ERRCODE = 'P0001'; END IF;
        NEW."status" := 'ENTERED';
        NEW."createdAt" := now();
        NEW."reviewedById" := NULL; NEW."reviewedAt" := NULL;
        NEW."judgeLooks" := NULL; NEW."judgeFirstMinute" := NULL; NEW."judgeTheme" := NULL; NEW."judgeKindness" := NULL;
        NEW."judgedById" := NULL; NEW."judgedAt" := NULL;
        NEW."players" := NULL; NEW."avgPlayMs" := NULL; NEW."d1" := NULL; NEW."d7" := NULL; NEW."playRate" := NULL;
        NEW."ranked" := false; NEW."metricsScore" := NULL; NEW."finalScore" := NULL;
        NEW."computedById" := NULL; NEW."computedAt" := NULL;
        RETURN NEW;
    END IF;

    IF (NEW."jamId", NEW."submissionId", NEW."studioId", NEW."kind", NEW."createdAt")
       IS DISTINCT FROM (OLD."jamId", OLD."submissionId", OLD."studioId", OLD."kind", OLD."createdAt") THEN
        RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
    END IF;

    -- Trạng thái: ENTERED → ACCEPTED | RETURNED | WITHDRAWN; ACCEPTED → RETURNED | WITHDRAWN. Duyệt hay trả về: chỉ admin.
    IF NEW."status" IS DISTINCT FROM OLD."status" THEN
        IF NOT ((OLD."status" = 'ENTERED' AND NEW."status" IN ('ACCEPTED', 'RETURNED', 'WITHDRAWN'))
             OR (OLD."status" = 'ACCEPTED' AND NEW."status" IN ('RETURNED', 'WITHDRAWN'))) THEN
            RAISE EXCEPTION 'jam.bad_state' USING ERRCODE = 'P0001';
        END IF;
        IF NEW."status" IN ('ACCEPTED', 'RETURNED') THEN
            IF NOT coalesce(app_private.is_admin(NEW."reviewedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
            NEW."reviewedAt" := now();
        END IF;
    END IF;

    -- Điểm giám khảo: chỉ admin, và chưa công bố.
    IF (NEW."judgeLooks", NEW."judgeFirstMinute", NEW."judgeTheme", NEW."judgeKindness")
       IS DISTINCT FROM (OLD."judgeLooks", OLD."judgeFirstMinute", OLD."judgeTheme", OLD."judgeKindness") THEN
        IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
        IF NOT coalesce(app_private.is_admin(NEW."judgedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        NEW."judgedAt" := now();
    ELSIF (NEW."judgedById", NEW."judgedAt") IS DISTINCT FROM (OLD."judgedById", OLD."judgedAt") THEN
        RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
    END IF;

    -- Số liệu và điểm cuối: chỉ admin (qua app_private.jam_compute), và chưa công bố.
    IF (NEW."players", NEW."avgPlayMs", NEW."d1", NEW."d7", NEW."playRate", NEW."ranked", NEW."metricsScore", NEW."finalScore")
       IS DISTINCT FROM (OLD."players", OLD."avgPlayMs", OLD."d1", OLD."d7", OLD."playRate", OLD."ranked", OLD."metricsScore", OLD."finalScore") THEN
        IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
        IF NOT coalesce(app_private.is_admin(NEW."computedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        NEW."computedAt" := now();
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "jam_entry_guard" BEFORE INSERT OR UPDATE ON "JamEntry" FOR EACH ROW EXECUTE FUNCTION app_private.jam_entry_guard();

-- ── Luật của GameJam: slug không đổi; tính điểm và công bố chỉ admin; công bố sau khung chơi, một lần ──
CREATE FUNCTION app_private.game_jam_guard() RETURNS trigger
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
    IF NEW."publishedAt" IS NOT NULL AND OLD."publishedAt" IS NULL THEN
        IF NOT coalesce(app_private.is_admin(NEW."publishedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        IF (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date <= NEW."playEndsOn" THEN RAISE EXCEPTION 'jam.too_early' USING ERRCODE = 'P0001'; END IF;
        NEW."publishedAt" := now();
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_jam_guard" BEFORE UPDATE ON "GameJam" FOR EACH ROW EXECUTE FUNCTION app_private.game_jam_guard();

-- ── Bài gửi đổi trạng thái: game mới được duyệt thì bài jam đạt QA; rút bài thì rút khỏi jam ──
CREATE FUNCTION app_private.jam_entry_follow_submission() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF NEW."status" = 'APPROVED' THEN
        UPDATE public."JamEntry" SET "status" = 'ACCEPTED', "reviewedById" = NEW."reviewedById"
         WHERE "submissionId" = NEW."id" AND "kind" = 'NEW' AND "status" = 'ENTERED'
           AND coalesce(app_private.is_admin(NEW."reviewedById"), false);
    ELSIF NEW."status" = 'WITHDRAWN' THEN
        UPDATE public."JamEntry" SET "status" = 'WITHDRAWN'
         WHERE "submissionId" = NEW."id" AND "status" IN ('ENTERED', 'ACCEPTED');
    END IF;
    RETURN NULL;
END $$;
CREATE TRIGGER "jam_entry_follow_submission" AFTER UPDATE OF "status" ON "GameSubmission"
    FOR EACH ROW WHEN (NEW."status" IS DISTINCT FROM OLD."status") EXECUTE FUNCTION app_private.jam_entry_follow_submission();

-- ── Số liệu từng bài đạt QA (§7) ────────────────────────────────────────────
-- Chỉ lượt chơi trong khung playStartsOn..playEndsOn (ngày Việt Nam), flags = 0, không phải thành viên
-- studio của bài, và tài khoản (Player, hoặc User nếu đã đăng nhập, lấy mốc cũ hơn) đã tạo từ 24 giờ
-- trước lượt chơi. Thời gian chơi mỗi người: lớn hơn của tổng PLAY_TIME và tổng thời lượng ROUND_END,
-- tối đa playCapMinutes. D1, D7 theo GAME_LOAD; mỗi người góp một lần, ở ngày đầu tiên được tính.
-- D7 chỉ người chơi lần đầu tới hết d7LastFirstDay. Tỉ lệ bấm vào chơi: người đã chơi thật (ROUND_START,
-- ROUND_END hoặc từ 30 giây PLAY_TIME) trên người đã mở game (GAME_LOAD).
CREATE FUNCTION app_private.jam_metrics(p_jam uuid)
RETURNS TABLE ("entryId" uuid, "players" int, "avgPlayMs" int, "d1" numeric, "d7" numeric, "playRate" numeric)
LANGUAGE sql STABLE SET search_path = '' AS $$
    WITH j AS (SELECT * FROM public."GameJam" WHERE "id" = p_jam),
    e AS (
        SELECT en."id", en."studioId", g."gameSlug" AS slug
          FROM public."JamEntry" en JOIN public."GameSubmission" g ON g."id" = en."submissionId"
         WHERE en."jamId" = p_jam AND en."status" = 'ACCEPTED' AND g."gameSlug" IS NOT NULL
    ),
    ev AS (
        SELECT e."id" AS entry, pe."playerId", pe."type", pe."day", coalesce(pe."durationMs", 0)::bigint AS ms
          FROM e
          JOIN public."PlayEvent" pe ON pe."gameSlug" = e.slug
          JOIN j ON pe."day" BETWEEN j."playStartsOn" AND j."playEndsOn"
          JOIN public."Player" p ON p."id" = pe."playerId"
          LEFT JOIN public."User" u ON u."id" = p."userId"
         WHERE pe."flags" = 0
           AND pe."occurredAt" >= least(p."createdAt", coalesce(u."createdAt", p."createdAt")) + interval '24 hours'
           AND NOT EXISTS (SELECT 1 FROM public."StudioMember" m WHERE m."studioId" = e."studioId" AND m."userId" = p."userId")
    ),
    pp AS (
        SELECT entry, "playerId",
               least((SELECT "playCapMinutes" FROM j)::bigint * 60000,
                     greatest(sum(ms) FILTER (WHERE "type" = 'PLAY_TIME'), sum(ms) FILTER (WHERE "type" = 'ROUND_END'), 0)) AS ms,
               bool_or("type" = 'GAME_LOAD') AS loaded,
               bool_or("type" IN ('ROUND_START', 'ROUND_END')) OR coalesce(sum(ms) FILTER (WHERE "type" = 'PLAY_TIME'), 0) >= 30000 AS played,
               min("day") FILTER (WHERE "type" = 'GAME_LOAD') AS first_day
          FROM ev GROUP BY entry, "playerId"
    ),
    ret AS (
        SELECT pp.entry, pp."playerId", pp.first_day,
               EXISTS (SELECT 1 FROM ev x WHERE x.entry = pp.entry AND x."playerId" = pp."playerId" AND x."type" = 'GAME_LOAD' AND x."day" = pp.first_day + 1) AS back1,
               EXISTS (SELECT 1 FROM ev x WHERE x.entry = pp.entry AND x."playerId" = pp."playerId" AND x."type" = 'GAME_LOAD' AND x."day" = pp.first_day + 7) AS back7
          FROM pp WHERE pp.first_day IS NOT NULL
    )
    SELECT e."id",
           coalesce((SELECT count(*) FROM pp WHERE pp.entry = e."id"), 0)::int,
           coalesce((SELECT round(avg(pp.ms)) FROM pp WHERE pp.entry = e."id"), 0)::int,
           coalesce((SELECT avg(CASE WHEN r.back1 THEN 1 ELSE 0 END) FROM ret r, j WHERE r.entry = e."id" AND r.first_day < j."playEndsOn"), 0)::numeric(5,4),
           coalesce((SELECT avg(CASE WHEN r.back7 THEN 1 ELSE 0 END) FROM ret r, j WHERE r.entry = e."id" AND r.first_day <= j."d7LastFirstDay"), 0)::numeric(5,4),
           coalesce((SELECT avg(CASE WHEN pp.played THEN 1 ELSE 0 END) FROM pp WHERE pp.entry = e."id" AND pp.loaded), 0)::numeric(5,4)
      FROM e;
$$;

-- ── Tính điểm (§7): bấm "Tính điểm" ở trang admin ────────────────────────────
-- Điểm = 0,20·pct(thời gian TB) + 0,15·pct(D1) + 0,15·pct(D7) + 0,10·pct(tỉ lệ bấm chơi)
--        + 0,25·giám khảo + 0,15·chủ đề   (60% số liệu, 25% giám khảo, 15% chủ đề).
-- pct là phân vị (percent_rank × 100) trong các bài đủ minPlayers người chơi, như cổng 5 (một bài
-- duy nhất: 50). Giám khảo là trung bình 3 tiêu chí đẹp, phút đầu, thương nhau. Bài chưa đủ người chơi
-- có số liệu, không điểm (vẫn được giám khảo chọn). Bài đủ người mà chưa chấm: có điểm số liệu
-- (quy về thang 100), điểm cuối để trống.
CREATE FUNCTION app_private.jam_compute(p_slug text, p_admin uuid) RETURNS int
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
    s AS (
        SELECT r.*, (100 * (0.20 * pr.p_time + 0.15 * pr.p_d1 + 0.15 * pr.p_d7 + 0.10 * pr.p_play) / 0.60)::numeric AS metrics,
               (100 * (0.20 * pr.p_time + 0.15 * pr.p_d1 + 0.15 * pr.p_d7 + 0.10 * pr.p_play))::numeric AS part
          FROM r LEFT JOIN pr ON pr."entryId" = r."entryId"
    )
    UPDATE public."JamEntry" en
       SET "players" = s."players", "avgPlayMs" = s."avgPlayMs", "d1" = s."d1", "d7" = s."d7", "playRate" = s."playRate",
           "ranked" = s.ok,
           "metricsScore" = CASE WHEN s.ok THEN round(s.metrics, 2) END,
           "finalScore" = CASE WHEN s.ok AND en."judgeLooks" IS NOT NULL
                               THEN round(s.part + 0.25 * (en."judgeLooks" + en."judgeFirstMinute" + en."judgeKindness") / 3.0 + 0.15 * en."judgeTheme", 2) END,
           "computedById" = p_admin
      FROM s WHERE en."id" = s."entryId";
    GET DIAGNOSTICS n = ROW_COUNT;

    UPDATE public."GameJam" SET "scoredAt" = now(), "scoredById" = p_admin WHERE "id" = j."id";
    RETURN n;
END $$;

-- ── Công bố: bấm "Công bố" ở trang admin, sau khi đã tính điểm và hết khung chơi ──
CREATE FUNCTION app_private.jam_publish(p_slug text, p_admin uuid) RETURNS timestamptz
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v timestamptz;
BEGIN
    IF NOT coalesce(app_private.is_admin(p_admin), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public."GameJam" WHERE "slug" = p_slug AND "scoredAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'jam.not_scored' USING ERRCODE = 'P0001';
    END IF;
    UPDATE public."GameJam" SET "publishedAt" = now(), "publishedById" = p_admin
     WHERE "slug" = p_slug AND "publishedAt" IS NULL
    RETURNING "publishedAt" INTO v;
    IF v IS NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
    RETURN v;
END $$;

-- ── Huy hiệu người chơi: game khác nhau của kỳ đã chơi xong một lượt trong khung chơi ──
-- "Một lượt": một ROUND_END (PlayerGameDay.rounds), hoặc 3 phút chơi với game không gọi SDK.
CREATE FUNCTION app_private.jam_market_games(p_player uuid, p_slug text) RETURNS int
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT count(DISTINCT d."gameSlug")::int
      FROM public."GameJam" j
      JOIN public."JamEntry" en ON en."jamId" = j."id" AND en."status" = 'ACCEPTED'
      JOIN public."GameSubmission" g ON g."id" = en."submissionId"
      JOIN public."PlayerGameDay" d ON d."gameSlug" = g."gameSlug" AND d."playerId" = p_player
                                    AND d."day" BETWEEN j."playStartsOn" AND j."playEndsOn"
     WHERE j."slug" = p_slug AND (d."rounds" >= 1 OR d."playMs" >= 180000);
$$;

-- ── JamVote: giải "Người chơi chọn" (§6a) ────────────────────────────────────
CREATE TABLE "JamVote" (
    "id"         UUID        NOT NULL DEFAULT gen_random_uuid(),
    "jamId"      UUID        NOT NULL,
    "entryId"    UUID        NOT NULL,
    "voterId"    UUID        NOT NULL,
    "day"        DATE        NOT NULL, -- ngày Việt Nam, do trigger đặt
    "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Admin loại phiếu gian lận; phiếu đã loại vẫn giữ dòng để ngày đó không bầu lại được.
    "voidedAt"   TIMESTAMPTZ,
    "voidedById" UUID,
    CONSTRAINT "JamVote_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "JamVote_day_key" UNIQUE ("jamId", "voterId", "day"),
    CONSTRAINT "JamVote_jamId_fkey" FOREIGN KEY ("jamId") REFERENCES "GameJam"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamVote_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "JamEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamVote_voterId_fkey" FOREIGN KEY ("voterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JamVote_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "idx_jam_vote_entry" ON "JamVote" ("entryId");
CREATE INDEX "idx_jam_vote_voter" ON "JamVote" ("voterId");
CREATE INDEX "idx_jam_vote_voided_by" ON "JamVote" ("voidedById");

CREATE FUNCTION app_private.jam_vote_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    j public."GameJam"%ROWTYPE;
    e record;
    u record;
    today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
BEGIN
    SELECT * INTO j FROM public."GameJam" WHERE "id" = NEW."jamId";

    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."jamId", NEW."entryId", NEW."voterId", NEW."day", NEW."createdAt")
           IS DISTINCT FROM (OLD."id", OLD."jamId", OLD."entryId", OLD."voterId", OLD."day", OLD."createdAt") THEN
            RAISE EXCEPTION 'jam.frozen' USING ERRCODE = 'P0001';
        END IF;
        IF NEW."voidedAt" IS DISTINCT FROM OLD."voidedAt" THEN
            IF j."publishedAt" IS NOT NULL THEN RAISE EXCEPTION 'jam.published' USING ERRCODE = 'P0001'; END IF;
            IF NOT coalesce(app_private.is_admin(NEW."voidedById"), false) THEN RAISE EXCEPTION 'jam.admin_only' USING ERRCODE = 'P0001'; END IF;
        END IF;
        RETURN NEW;
    END IF;

    NEW."day" := today;
    NEW."createdAt" := now();
    NEW."voidedAt" := NULL;
    NEW."voidedById" := NULL;
    IF today NOT BETWEEN j."playStartsOn" AND j."playEndsOn" THEN RAISE EXCEPTION 'jam.vote_closed' USING ERRCODE = 'P0001'; END IF;

    SELECT en."studioId", en."status", g."gameSlug" INTO e
      FROM public."JamEntry" en JOIN public."GameSubmission" g ON g."id" = en."submissionId"
     WHERE en."id" = NEW."entryId" AND en."jamId" = NEW."jamId";
    IF NOT FOUND OR e."status" <> 'ACCEPTED' OR e."gameSlug" IS NULL THEN RAISE EXCEPTION 'jam.vote_entry' USING ERRCODE = 'P0001'; END IF;

    -- "User"."createdAt" là timestamp không múi giờ, ghi theo UTC.
    SELECT x."isBanned", x."createdAt" AT TIME ZONE 'UTC' AS since INTO u FROM public."User" x WHERE x."id" = NEW."voterId";
    IF u."isBanned" THEN RAISE EXCEPTION 'jam.vote_banned' USING ERRCODE = 'P0001'; END IF;
    IF u.since > now() - interval '7 days' THEN RAISE EXCEPTION 'jam.vote_new_account' USING ERRCODE = 'P0001'; END IF;
    IF EXISTS (SELECT 1 FROM public."StudioMember" m WHERE m."studioId" = e."studioId" AND m."userId" = NEW."voterId") THEN
        RAISE EXCEPTION 'jam.vote_own' USING ERRCODE = 'P0001';
    END IF;

    -- Đã chơi hết một lượt trong khung chơi: có ROUND_END, hoặc cộng lại từ 3 phút PLAY_TIME (game không gọi SDK).
    IF NOT EXISTS (
        SELECT 1 FROM public."PlayEvent" pe JOIN public."Player" p ON p."id" = pe."playerId"
         WHERE p."userId" = NEW."voterId" AND pe."gameSlug" = e."gameSlug" AND pe."flags" = 0
           AND pe."day" BETWEEN j."playStartsOn" AND j."playEndsOn"
        HAVING bool_or(pe."type" = 'ROUND_END') OR sum(pe."durationMs") FILTER (WHERE pe."type" = 'PLAY_TIME') >= 180000
    ) THEN RAISE EXCEPTION 'jam.vote_not_played' USING ERRCODE = 'P0001'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "jam_vote_guard" BEFORE INSERT OR UPDATE ON "JamVote" FOR EACH ROW EXECUTE FUNCTION app_private.jam_vote_guard();

ALTER TABLE "GameJam" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "JamVote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "JamEntry" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.jam_entry_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_jam_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_entry_follow_submission() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_vote_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_metrics(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_compute(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_publish(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.jam_market_games(uuid, text) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GameJam", "JamEntry", "JamVote" FROM anon, authenticated';
    END IF;
END $$;

-- ── Hai kỳ đầu, giờ Việt Nam (tài liệu 73 §2, tài liệu 70 §3) ─────────────────
INSERT INTO "GameJam" ("slug", "title", "theme", "opensAt", "closesAt", "fixDeadline", "playStartsOn", "playEndsOn", "d7LastFirstDay", "resultsOn", "maxEntries", "minPlayers", "playCapMinutes")
VALUES
    ('christmas-2026', 'Hội làm game Giáng Sinh 2026', 'Món quà trao tay',
     '2026-12-23 08:00:00+07', '2027-01-04 23:59:59+07', '2027-01-06 23:59:59+07',
     '2027-01-08', '2027-01-18', '2027-01-11', '2027-01-23', 40, 100, 60),
    ('lunar-new-year-2027', 'Hội làm game Tết 2027', 'Sum họp',
     '2027-01-05 00:00:00+07', '2027-01-24 23:59:59+07', '2027-01-28 23:59:59+07',
     '2027-01-30', '2027-02-12', '2027-02-05', '2027-02-20', 40, 100, 60)
ON CONFLICT ("slug") DO NOTHING;
