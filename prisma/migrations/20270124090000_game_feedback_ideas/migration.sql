-- Góp ý theo từng game, đợt 1 (docs/nghiep-vu/95-gop-y-theo-game.md, chủ dự án duyệt 23/12/2026):
-- thẻ góp ý, bảng ý tưởng của từng game, nút "+1 Mình cũng muốn" và thẻ chia sẻ ý tưởng.
--
-- Trang công khai không có chữ của người chơi: họ chỉ bấm, mọi chữ hiện ra do đội Game9K viết (A7).
-- Trang chỉ hiện số đếm gộp. Chữ chi tiết (chủ dự án 23/12/2026: mọi người chơi, kể cả trẻ em và khách) là
-- riêng tư, nằm ở "GameNote", CHỈ admin đọc; studio chỉ nhận bản sao admin gửi ("GameStudioNote"). Không lưu IP hay mã thiết bị: "senderKey" là SHA-256 của IP + ngày + bí mật,
-- đổi mỗi ngày, như bảng "Feedback".
--
-- "GameFeedbackTag"  thẻ. "gameSlug" NULL là thẻ chung cho mọi game (có "code", nhãn 12 ngôn ngữ nằm trong
--                    src/lib/game-voice/tags.ts); có "gameSlug" là thẻ riêng do admin soạn. Ẩn bằng "active",
--                    không xoá, để số đếm cũ còn nguyên.
-- "GameFeedbackTap"  một lượt bấm thẻ. Mỗi người gửi một lần mỗi thẻ của một game trong một ngày.
-- "GameIdea"         ý tưởng của một game, do admin viết. REVIEW (đang xem) → PLANNED (sẽ làm) → DONE (đã làm),
--                    hoặc DECLINED (đã cân nhắc, chưa làm) kèm lý do. "updateId": tin trên Bảng tin thay đổi
--                    ("SiteUpdate") đã làm ý tưởng này; gắn tin là "Đã làm", bỏ "Đã làm" là mất liên kết.
-- "GameIdeaVote"     một "+1". Người đăng nhập: một lần mỗi tài khoản. Khách: một lần mỗi "senderKey".
--                    "seenAt" so với "GameIdea"."changedAt" cho chấm xanh ở "Góp ý của tôi" (tài liệu 62).
-- "GameNote"         một đoạn chữ riêng tư (tối đa 500 ký tự) về một game. Máy chủ đã che thông tin cá nhân
--                    ("•••") TRƯỚC khi ghi; bản gốc không lưu ở đâu cả. "playerId" là UUID ẩn danh của người chơi,
--                    NULL khi máy không giữ được danh tính; không tên, không email, không IP. "buildNumber",
--                    "version": bản game đang chơi lúc gửi. "sentAt": admin đã gửi cho studio lúc nào. "ideaId":
--                    ý tưởng admin rút ra từ đoạn này. Xoá tài khoản thì xoá luôn; tự xoá sau 180 ngày
--                    (/api/cron/nightly).
-- "GameStudioNote"   bản sao một câu admin gửi cho studio của game, đứng tên "Admin Game9K", có thể kèm ghi chú.
--                    Không có cột nào trỏ về người viết hay về "GameNote", nên xoá chữ gốc không mất tin studio đã
--                    nhận, và studio không lần ra được ai viết.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không cấp quyền cho anon, authenticated.

CREATE TABLE "GameFeedbackTag" (
    "id"        BIGSERIAL    NOT NULL,
    "gameSlug"  VARCHAR(64),
    "code"      VARCHAR(24),
    "kind"      VARCHAR(8)   NOT NULL,
    "label"     VARCHAR(40)  NOT NULL,
    "labelEn"   VARCHAR(40),
    "active"    BOOLEAN      NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameFeedbackTag_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameFeedbackTag_kind_check" CHECK ("kind" IN ('LIKE', 'PROBLEM', 'IDEA')),
    CONSTRAINT "GameFeedbackTag_label_check" CHECK (char_length(btrim("label")) BETWEEN 2 AND 40),
    CONSTRAINT "GameFeedbackTag_labelEn_check" CHECK ("labelEn" IS NULL OR char_length(btrim("labelEn")) BETWEEN 2 AND 40),
    CONSTRAINT "GameFeedbackTag_scope_check" CHECK (("gameSlug" IS NULL) = ("code" IS NOT NULL)),
    CONSTRAINT "GameFeedbackTag_code_key" UNIQUE ("code"),
    CONSTRAINT "GameFeedbackTag_game_label_key" UNIQUE ("gameSlug", "kind", "label")
);

CREATE TABLE "GameFeedbackTap" (
    "id"        BIGSERIAL    NOT NULL,
    "tagId"     BIGINT       NOT NULL,
    "gameSlug"  VARCHAR(64)  NOT NULL,
    "senderKey" CHAR(64)     NOT NULL,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameFeedbackTap_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameFeedbackTap_tag_fkey" FOREIGN KEY ("tagId") REFERENCES "GameFeedbackTag"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameFeedbackTap_senderKey_check" CHECK ("senderKey" ~ '^[0-9a-f]{64}$'),
    -- "senderKey" đổi mỗi ngày, nên đây là "một lần mỗi ngày".
    CONSTRAINT "GameFeedbackTap_once_key" UNIQUE ("gameSlug", "tagId", "senderKey")
);
CREATE INDEX "idx_game_feedback_tap_tag" ON "GameFeedbackTap" ("tagId");
CREATE INDEX "idx_game_feedback_tap_sender" ON "GameFeedbackTap" ("senderKey", "createdAt");

CREATE TABLE "GameIdea" (
    "id"        BIGSERIAL    NOT NULL,
    "gameSlug"  VARCHAR(64)  NOT NULL,
    "title"     VARCHAR(80)  NOT NULL,
    "titleEn"   VARCHAR(80),
    "status"    VARCHAR(8)   NOT NULL DEFAULT 'REVIEW',
    "reason"    VARCHAR(300),
    "reasonEn"  VARCHAR(300),
    "updateId"  BIGINT,
    "changedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameIdea_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameIdea_update_fkey" FOREIGN KEY ("updateId") REFERENCES "SiteUpdate"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameIdea_title_check" CHECK (char_length(btrim("title")) BETWEEN 6 AND 80),
    CONSTRAINT "GameIdea_titleEn_check" CHECK ("titleEn" IS NULL OR char_length(btrim("titleEn")) BETWEEN 6 AND 80),
    CONSTRAINT "GameIdea_status_check" CHECK ("status" IN ('REVIEW', 'PLANNED', 'DONE', 'DECLINED')),
    CONSTRAINT "GameIdea_reason_check" CHECK ("reason" IS NULL OR char_length(btrim("reason")) BETWEEN 10 AND 300),
    CONSTRAINT "GameIdea_reasonEn_check" CHECK ("reasonEn" IS NULL OR char_length(btrim("reasonEn")) BETWEEN 10 AND 300),
    CONSTRAINT "GameIdea_declined_check" CHECK ("status" <> 'DECLINED' OR "reason" IS NOT NULL),
    CONSTRAINT "GameIdea_done_check" CHECK ("updateId" IS NULL OR "status" = 'DONE')
);
CREATE INDEX "idx_game_idea_game" ON "GameIdea" ("gameSlug", "createdAt" DESC);
CREATE INDEX "idx_game_idea_update" ON "GameIdea" ("updateId") WHERE "updateId" IS NOT NULL;

CREATE TABLE "GameIdeaVote" (
    "id"        BIGSERIAL    NOT NULL,
    "ideaId"    BIGINT       NOT NULL,
    "userId"    UUID,
    "senderKey" CHAR(64)     NOT NULL,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "seenAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameIdeaVote_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameIdeaVote_idea_fkey" FOREIGN KEY ("ideaId") REFERENCES "GameIdea"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    -- Xoá tài khoản thì xoá luôn các "+1" của tài khoản đó.
    CONSTRAINT "GameIdeaVote_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameIdeaVote_senderKey_check" CHECK ("senderKey" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_game_idea_vote_idea" ON "GameIdeaVote" ("ideaId");
CREATE INDEX "idx_game_idea_vote_sender" ON "GameIdeaVote" ("senderKey", "createdAt");
CREATE UNIQUE INDEX "uq_game_idea_vote_user" ON "GameIdeaVote" ("userId", "ideaId") WHERE "userId" IS NOT NULL;
CREATE UNIQUE INDEX "uq_game_idea_vote_guest" ON "GameIdeaVote" ("ideaId", "senderKey") WHERE "userId" IS NULL;

CREATE TABLE "GameNote" (
    "id"          BIGSERIAL    NOT NULL,
    "gameSlug"    VARCHAR(64)  NOT NULL,
    "kind"        VARCHAR(8)   NOT NULL,
    "body"        VARCHAR(500) NOT NULL,
    "masked"      BOOLEAN      NOT NULL DEFAULT false,
    "lang"        VARCHAR(5),
    "buildNumber" SMALLINT,
    "version"     VARCHAR(20),
    "playerId"    UUID,
    "senderKey"   CHAR(64)     NOT NULL,
    "sentAt"      TIMESTAMPTZ,
    "ideaId"      BIGINT,
    "changedAt"   TIMESTAMPTZ,
    "seenAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "createdAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameNote_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameNote_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameNote_idea_fkey" FOREIGN KEY ("ideaId") REFERENCES "GameIdea"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameNote_kind_check" CHECK ("kind" IN ('LIKE', 'PROBLEM', 'IDEA')),
    CONSTRAINT "GameNote_body_check" CHECK (char_length(btrim("body")) BETWEEN 2 AND 500),
    CONSTRAINT "GameNote_lang_check" CHECK ("lang" IS NULL OR "lang" ~ '^[a-z]{2}$'),
    CONSTRAINT "GameNote_build_check" CHECK (("buildNumber" IS NULL) = ("version" IS NULL)),
    CONSTRAINT "GameNote_senderKey_check" CHECK ("senderKey" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_game_note_game" ON "GameNote" ("gameSlug", "createdAt" DESC);
CREATE INDEX "idx_game_note_created" ON "GameNote" ("createdAt" DESC);
CREATE INDEX "idx_game_note_sender" ON "GameNote" ("senderKey", "createdAt");
CREATE INDEX "idx_game_note_player" ON "GameNote" ("playerId") WHERE "playerId" IS NOT NULL;
CREATE INDEX "idx_game_note_idea" ON "GameNote" ("ideaId") WHERE "ideaId" IS NOT NULL;

CREATE TABLE "GameStudioNote" (
    "id"          BIGSERIAL    NOT NULL,
    "studioId"    UUID         NOT NULL,
    "gameSlug"    VARCHAR(64)  NOT NULL,
    "kind"        VARCHAR(8)   NOT NULL,
    "body"        VARCHAR(500) NOT NULL,
    "adminNote"   VARCHAR(300),
    "lang"        VARCHAR(5),
    "buildNumber" SMALLINT,
    "version"     VARCHAR(20),
    "createdAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameStudioNote_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameStudioNote_studio_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameStudioNote_kind_check" CHECK ("kind" IN ('LIKE', 'PROBLEM', 'IDEA')),
    CONSTRAINT "GameStudioNote_body_check" CHECK (char_length(btrim("body")) BETWEEN 2 AND 500),
    CONSTRAINT "GameStudioNote_adminNote_check" CHECK ("adminNote" IS NULL OR char_length(btrim("adminNote")) BETWEEN 2 AND 300),
    CONSTRAINT "GameStudioNote_build_check" CHECK (("buildNumber" IS NULL) = ("version" IS NULL))
);
CREATE INDEX "idx_game_studio_note_studio" ON "GameStudioNote" ("studioId", "gameSlug", "createdAt" DESC);

-- Thẻ: game, mã và loại không đổi sau khi tạo (số đếm cũ phải còn đúng nghĩa).
CREATE FUNCTION app_private.game_feedback_tag_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
    ELSIF (NEW."id", NEW."gameSlug", NEW."code", NEW."kind", NEW."createdAt")
          IS DISTINCT FROM (OLD."id", OLD."gameSlug", OLD."code", OLD."kind", OLD."createdAt") THEN
        RAISE EXCEPTION 'game_tag.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."label" := btrim(NEW."label");
    NEW."labelEn" := NULLIF(btrim(NEW."labelEn"), '');
    RETURN NEW;
END $$;
CREATE TRIGGER "game_feedback_tag_guard" BEFORE INSERT OR UPDATE ON "GameFeedbackTag" FOR EACH ROW EXECUTE FUNCTION app_private.game_feedback_tag_guard();

-- Lượt bấm: thẻ phải đang bật và thuộc game đó (hoặc là thẻ chung); tối đa 60 lượt một giờ mỗi người gửi.
CREATE FUNCTION app_private.game_feedback_tap_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'game_tap.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."createdAt" := now();
    IF NOT EXISTS (SELECT 1 FROM public."GameFeedbackTag" t
                    WHERE t."id" = NEW."tagId" AND t."active" AND (t."gameSlug" IS NULL OR t."gameSlug" = NEW."gameSlug")) THEN
        RAISE EXCEPTION 'game_tap.tag' USING ERRCODE = 'P0001';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('game-voice:' || NEW."senderKey"));
    IF (SELECT count(*) FROM public."GameFeedbackTap" x
         WHERE x."senderKey" = NEW."senderKey" AND x."createdAt" > now() - interval '1 hour') >= 60 THEN
        RAISE EXCEPTION 'game_tap.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_feedback_tap_guard" BEFORE INSERT OR UPDATE ON "GameFeedbackTap" FOR EACH ROW EXECUTE FUNCTION app_private.game_feedback_tap_guard();

-- Ý tưởng: database đặt giờ và "changedAt" (điều người đã +1 cần biết: Sẽ làm, Đã làm, Chưa làm, gắn vào tin).
CREATE FUNCTION app_private.game_idea_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."title" := btrim(NEW."title");
    NEW."titleEn" := NULLIF(btrim(NEW."titleEn"), '');
    NEW."reason" := NULLIF(btrim(NEW."reason"), '');
    NEW."reasonEn" := NULLIF(btrim(NEW."reasonEn"), '');
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
        NEW."changedAt" := NULL;
        IF NEW."updateId" IS NOT NULL THEN NEW."status" := 'DONE'; END IF;
        RETURN NEW;
    END IF;
    IF (NEW."id", NEW."gameSlug", NEW."createdAt") IS DISTINCT FROM (OLD."id", OLD."gameSlug", OLD."createdAt") THEN
        RAISE EXCEPTION 'game_idea.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."changedAt" := OLD."changedAt";
    IF NEW."updateId" IS NOT NULL AND NEW."updateId" IS DISTINCT FROM OLD."updateId" THEN
        NEW."status" := 'DONE';
        NEW."changedAt" := now();
    ELSIF NEW."status" <> 'DONE' THEN
        NEW."updateId" := NULL;
    END IF;
    IF NEW."status" <> OLD."status" AND NEW."status" <> 'REVIEW' THEN
        NEW."changedAt" := now();
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_idea_guard" BEFORE INSERT OR UPDATE ON "GameIdea" FOR EACH ROW EXECUTE FUNCTION app_private.game_idea_guard();

-- "+1": chỉ khi ý tưởng còn mở (đang xem, sẽ làm), nên số trên dải "đã làm theo N góp ý" không tăng thêm sau
-- khi đã làm. Tối đa 30 "+1" một giờ mỗi người gửi. Sửa: chỉ "seenAt", giờ do database đặt.
CREATE FUNCTION app_private.game_idea_vote_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."ideaId", NEW."userId", NEW."senderKey", NEW."createdAt")
           IS DISTINCT FROM (OLD."id", OLD."ideaId", OLD."userId", OLD."senderKey", OLD."createdAt") THEN
            RAISE EXCEPTION 'game_vote.frozen' USING ERRCODE = 'P0001';
        END IF;
        NEW."seenAt" := now();
        RETURN NEW;
    END IF;
    NEW."createdAt" := now();
    NEW."seenAt" := now();
    IF NOT EXISTS (SELECT 1 FROM public."GameIdea" i WHERE i."id" = NEW."ideaId" AND i."status" IN ('REVIEW', 'PLANNED') FOR SHARE) THEN
        RAISE EXCEPTION 'game_vote.closed' USING ERRCODE = 'P0001';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('game-voice:' || NEW."senderKey"));
    IF (SELECT count(*) FROM public."GameIdeaVote" v
         WHERE v."senderKey" = NEW."senderKey" AND v."createdAt" > now() - interval '1 hour') >= 30 THEN
        RAISE EXCEPTION 'game_vote.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_idea_vote_guard" BEFORE INSERT OR UPDATE ON "GameIdeaVote" FOR EACH ROW EXECUTE FUNCTION app_private.game_idea_vote_guard();

-- Đoạn chữ: không ai sửa được lời hay chuyển nó sang người khác; admin chỉ đánh dấu đã gửi studio (một lần) và
-- nối với một ý tưởng của đúng game đó. Tối đa 5 đoạn một giờ mỗi người chơi, 20 một giờ mỗi mạng.
CREATE FUNCTION app_private.game_note_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_status text;
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
        NEW."seenAt" := now();
        NEW."changedAt" := NULL;
        NEW."sentAt" := NULL;
        NEW."ideaId" := NULL;
        NEW."body" := btrim(NEW."body");
        PERFORM pg_advisory_xact_lock(hashtext('game-note:' || NEW."senderKey"));
        IF (SELECT count(*) FROM public."GameNote" n
             WHERE n."senderKey" = NEW."senderKey" AND n."createdAt" > now() - interval '1 hour') >= 20
           OR (NEW."playerId" IS NOT NULL AND (SELECT count(*) FROM public."GameNote" n
             WHERE n."playerId" = NEW."playerId" AND n."createdAt" > now() - interval '1 hour') >= 5) THEN
            RAISE EXCEPTION 'game_note.rate' USING ERRCODE = 'P0001';
        END IF;
        RETURN NEW;
    END IF;
    IF (NEW."id", NEW."gameSlug", NEW."kind", NEW."body", NEW."masked", NEW."lang", NEW."buildNumber", NEW."version", NEW."playerId", NEW."senderKey", NEW."createdAt")
       IS DISTINCT FROM (OLD."id", OLD."gameSlug", OLD."kind", OLD."body", OLD."masked", OLD."lang", OLD."buildNumber", OLD."version", OLD."playerId", OLD."senderKey", OLD."createdAt") THEN
        RAISE EXCEPTION 'game_note.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."changedAt" := OLD."changedAt";
    IF OLD."sentAt" IS NOT NULL THEN
        NEW."sentAt" := OLD."sentAt";
    ELSIF NEW."sentAt" IS NOT NULL THEN
        NEW."sentAt" := now();
    END IF;
    IF NEW."ideaId" IS NOT NULL AND NEW."ideaId" IS DISTINCT FROM OLD."ideaId" THEN
        SELECT i."status" INTO v_status FROM public."GameIdea" i WHERE i."id" = NEW."ideaId" AND i."gameSlug" = NEW."gameSlug";
        IF v_status IS NULL THEN
            RAISE EXCEPTION 'game_note.idea' USING ERRCODE = 'P0001';
        END IF;
        -- Nối vào ý tưởng đã có quyết định: đó cũng là tin mới cho người viết.
        IF v_status <> 'REVIEW' THEN NEW."changedAt" := now(); END IF;
    END IF;
    IF NEW."seenAt" IS DISTINCT FROM OLD."seenAt" THEN NEW."seenAt" := now(); END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_note_guard" BEFORE INSERT OR UPDATE ON "GameNote" FOR EACH ROW EXECUTE FUNCTION app_private.game_note_guard();

-- Bản gửi studio: chỉ tới studio đang có game đó; gửi rồi thì không sửa.
CREATE FUNCTION app_private.game_studio_note_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'studio_note.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."createdAt" := now();
    NEW."body" := btrim(NEW."body");
    NEW."adminNote" := NULLIF(btrim(NEW."adminNote"), '');
    IF NOT EXISTS (SELECT 1 FROM public."CatalogGame" c WHERE c."slug" = NEW."gameSlug" AND c."studioId" = NEW."studioId") THEN
        RAISE EXCEPTION 'studio_note.studio' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "game_studio_note_guard" BEFORE INSERT OR UPDATE ON "GameStudioNote" FOR EACH ROW EXECUTE FUNCTION app_private.game_studio_note_guard();

-- Bộ thẻ chung. Nhãn tiếng Việt, tiếng Anh ở đây để admin đọc; trang dùng nhãn 12 ngôn ngữ theo "code".
INSERT INTO "GameFeedbackTag" ("code", "kind", "label", "labelEn") VALUES
    ('looks',           'LIKE',    'Hình đẹp',              'Looks great'),
    ('clear',           'LIKE',    'Dễ hiểu',               'Easy to pick up'),
    ('with-friends',    'LIKE',    'Vui khi chơi cùng bạn', 'Fun with friends'),
    ('learned',         'LIKE',    'Học được điều mới',     'Learned something'),
    ('sound',           'LIKE',    'Nhạc hay',              'Great music'),
    ('too-hard',        'PROBLEM', 'Khó quá',               'Too hard'),
    ('too-easy',        'PROBLEM', 'Dễ quá',                'Too easy'),
    ('slow',            'PROBLEM', 'Chậm, giật',            'Slow or laggy'),
    ('unclear',         'PROBLEM', 'Không hiểu luật',       'Rules unclear'),
    ('bug',             'PROBLEM', 'Gặp lỗi',               'Hit a bug'),
    ('more-levels',     'IDEA',    'Thêm màn',              'More levels'),
    ('more-characters', 'IDEA',    'Thêm nhân vật',         'More characters'),
    ('two-players',     'IDEA',    'Thêm chế độ hai người', 'Two-player mode'),
    ('more-music',      'IDEA',    'Thêm nhạc',             'More music');

-- Thẻ chia sẻ ý tưởng: "ShareLink" loại IDEA, "score" là mã ý tưởng (như ASTRO, ORBIT). Thêm vào danh sách đang
-- có, không viết cứng danh sách.
DO $$
DECLARE
    v_def text;
    v_kinds text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_kind_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_kinds FROM regexp_matches(COALESCE(v_def, ''), '''([A-Z_]+)''', 'g') AS m;
    IF v_kinds IS NULL THEN
        RAISE EXCEPTION 'ShareLink_kind_check not found';
    END IF;
    IF NOT ('IDEA' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'IDEA'::text;
    END IF;
    EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_idea_check" CHECK ("kind" <> 'IDEA' OR ("score" IS NOT NULL AND "score" > 0 AND "gameSlug" IS NULL));

ALTER TABLE "GameFeedbackTag" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameFeedbackTap" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameIdea" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameIdeaVote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameStudioNote" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.game_feedback_tag_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_feedback_tap_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_idea_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_idea_vote_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_note_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_studio_note_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GameFeedbackTag", "GameFeedbackTap", "GameIdea", "GameIdeaVote", "GameNote", "GameStudioNote" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "GameFeedbackTag_id_seq", "GameFeedbackTap_id_seq", "GameIdea_id_seq", "GameIdeaVote_id_seq", "GameNote_id_seq", "GameStudioNote_id_seq" FROM anon, authenticated';
    END IF;
END $$;
