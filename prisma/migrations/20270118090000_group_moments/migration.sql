-- Khoảnh khắc Game9K (docs/nghiep-vu/48-khoanh-khac-nhom.md), chủ dự án chốt 19/12/2026.
--
-- Chơi xong một lượt, người chơi tự bấm "Gửi" một khoảnh khắc vào nhóm bạn bè hay gia đình:
-- thẻ điểm, Chip reo mừng, hoặc một cảnh trong game tự làm. Mỗi thành viên xem 1 lần, sau 24 giờ
-- tự xoá. Người nhận bấm "Thách lại" để chơi đúng game đó (ShareLink CHALLENGE, kênh 'moment').
--
-- Không có ảnh: thẻ được vẽ lại từ dữ liệu trên máy người xem. Không có chữ tự do: "note" là một
-- trong năm câu soạn sẵn. Không có camera, không có ảnh người thật.
--
-- Xoá: mọi câu đọc lọc "expiresAt" > now(); app_private.purge_moments xoá hẳn mỗi giờ (pg_cron,
-- nếu dự án có) và mỗi đêm (app_private.nightly, dự phòng). Báo cáo giữ bản sao dữ liệu, tối đa
-- 90 ngày sau khi xử lý, 180 ngày nếu chưa xử lý. Số tổng theo ngày (không gắn người, không gắn
-- nhóm) ghi vào "GroupMomentDay" trước khi xoá.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

-- ─── 1. Cột thêm vào bảng có sẵn ────────────────────────────────────────────────
-- "Nhận khoảnh khắc trong nhóm này" tắt.
ALTER TABLE "FriendGroupMember" ADD COLUMN "momentsOff" BOOLEAN NOT NULL DEFAULT false;
-- Admin hoặc 3 báo cáo trong 24 giờ khoá quyền gửi tới lúc này.
ALTER TABLE "Player" ADD COLUMN "momentsBlockedUntil" TIMESTAMPTZ;

-- "Thách lại" tạo một ShareLink CHALLENGE với kênh 'moment': danh sách kênh cũ cộng 'moment'.
DO $$
DECLARE
    v_def text;
    v_channels text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_channel_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_channels FROM regexp_matches(COALESCE(v_def, ''), '''([a-z_]+)''', 'g') AS m;
    v_channels := COALESCE(v_channels, ARRAY['zalo','messenger','facebook','tiktok','copy','native','qr']);
    IF NOT ('moment' = ANY (v_channels)) THEN
        v_channels := v_channels || 'moment'::text;
    END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_channel_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_channel_check" CHECK ("channel" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_channels) AS k));
END $$;

-- ─── 2. Khoảnh khắc ─────────────────────────────────────────────────────────────
-- Một dòng là một khoảnh khắc gửi vào một nhóm (gửi vào 3 nhóm là 3 dòng).
CREATE TABLE "GroupMoment" (
    "id"             UUID         NOT NULL DEFAULT gen_random_uuid(),
    "groupId"        UUID         NOT NULL,
    "senderPlayerId" UUID         NOT NULL,
    "kind"           VARCHAR(6)   NOT NULL,
    "gameSlug"       VARCHAR(64)  NOT NULL,
    "score"          BIGINT,
    "isRecord"       BOOLEAN      NOT NULL DEFAULT false,
    "chipPose"       VARCHAR(6),
    "scene"          JSONB,
    "note"           VARCHAR(8)   NOT NULL,
    "challengeCode"  VARCHAR(12),
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "expiresAt"      TIMESTAMPTZ  NOT NULL DEFAULT now() + interval '24 hours',
    "withdrawnAt"    TIMESTAMPTZ,
    CONSTRAINT "GroupMoment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GroupMoment_sender_fkey" FOREIGN KEY ("groupId", "senderPlayerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMoment_challenge_fkey" FOREIGN KEY ("challengeCode") REFERENCES "ShareLink"("code") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GroupMoment_kind_check" CHECK ("kind" IN ('SCORE', 'CHEER', 'SCENE')),
    CONSTRAINT "GroupMoment_note_check" CHECK ("note" IN ('BEAT', 'TOGETHER', 'FUN', 'PROUD', 'RELAX')),
    CONSTRAINT "GroupMoment_pose_check" CHECK ("chipPose" IS NULL OR "chipPose" IN ('cheer', 'wave', 'point', 'think')),
    CONSTRAINT "GroupMoment_shape_check" CHECK (
        ("kind" = 'SCORE' AND "score" IS NOT NULL AND "scene" IS NULL)
     OR ("kind" = 'CHEER' AND "chipPose" IS NOT NULL AND "scene" IS NULL)
     OR ("kind" = 'SCENE' AND "scene" IS NOT NULL AND jsonb_typeof("scene") = 'object')),
    CONSTRAINT "GroupMoment_scene_size_check" CHECK ("scene" IS NULL OR octet_length("scene"::text) <= 2048),
    CONSTRAINT "GroupMoment_record_check" CHECK (NOT "isRecord" OR "score" IS NOT NULL),
    -- Không ai kéo dài được: tối đa 24 giờ kể từ lúc gửi.
    CONSTRAINT "GroupMoment_expiry_check" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '24 hours')
);
CREATE INDEX "idx_group_moment_group_live" ON "GroupMoment" ("groupId", "expiresAt" DESC);
CREATE INDEX "idx_group_moment_sender" ON "GroupMoment" ("senderPlayerId", "createdAt" DESC);
CREATE INDEX "idx_group_moment_expires" ON "GroupMoment" ("expiresAt");
CREATE INDEX "idx_group_moment_challenge" ON "GroupMoment" ("challengeCode") WHERE "challengeCode" IS NOT NULL;

-- Ai đã xem. Có dòng ở đây thì máy chủ không trả nội dung nữa (xem 1 lần).
CREATE TABLE "GroupMomentView" (
    "momentId"       UUID        NOT NULL,
    "viewerPlayerId" UUID        NOT NULL,
    "viewedAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),
    "challengedAt"   TIMESTAMPTZ,
    CONSTRAINT "GroupMomentView_pkey" PRIMARY KEY ("momentId", "viewerPlayerId"),
    CONSTRAINT "GroupMomentView_moment_fkey" FOREIGN KEY ("momentId") REFERENCES "GroupMoment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentView_viewer_fkey" FOREIGN KEY ("viewerPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_group_moment_view_viewer" ON "GroupMomentView" ("viewerPlayerId");

-- "Ẩn khoảnh khắc của X" trong một nhóm. Người bị ẩn không được báo. Một trong hai rời nhóm thì hết.
CREATE TABLE "GroupMomentMute" (
    "groupId"       UUID        NOT NULL,
    "playerId"      UUID        NOT NULL,
    "mutedPlayerId" UUID        NOT NULL,
    "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupMomentMute_pkey" PRIMARY KEY ("groupId", "playerId", "mutedPlayerId"),
    CONSTRAINT "GroupMomentMute_member_fkey" FOREIGN KEY ("groupId", "playerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentMute_muted_fkey" FOREIGN KEY ("groupId", "mutedPlayerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentMute_other_check" CHECK ("playerId" <> "mutedPlayerId")
);
CREATE INDEX "idx_group_moment_mute_muted" ON "GroupMomentMute" ("groupId", "mutedPlayerId");

-- Báo cáo: bản sao dữ liệu của khoảnh khắc (không có ảnh vì không có ảnh nào), sống lâu hơn khoảnh khắc.
CREATE TABLE "GroupMomentReport" (
    "id"               UUID        NOT NULL DEFAULT gen_random_uuid(),
    "momentId"         UUID,
    "groupId"          UUID        NOT NULL,
    "reporterPlayerId" UUID        NOT NULL,
    "reportedPlayerId" UUID        NOT NULL,
    "reason"           VARCHAR(8)  NOT NULL,
    "snapshot"         JSONB       NOT NULL,
    "status"           VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    "createdAt"        TIMESTAMPTZ NOT NULL DEFAULT now(),
    "resolvedAt"       TIMESTAMPTZ,
    "resolvedByUserId" UUID,
    CONSTRAINT "GroupMomentReport_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GroupMomentReport_moment_fkey" FOREIGN KEY ("momentId") REFERENCES "GroupMoment"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentReport_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentReport_reporter_fkey" FOREIGN KEY ("reporterPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentReport_reported_fkey" FOREIGN KEY ("reportedPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentReport_resolver_fkey" FOREIGN KEY ("resolvedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GroupMomentReport_reason_check" CHECK ("reason" IN ('SPAM', 'MEAN', 'NOT_ME', 'OTHER')),
    CONSTRAINT "GroupMomentReport_status_check" CHECK ("status" IN ('PENDING', 'RESOLVED', 'DISMISSED')),
    CONSTRAINT "GroupMomentReport_snapshot_check" CHECK (jsonb_typeof("snapshot") = 'object' AND octet_length("snapshot"::text) <= 4096),
    CONSTRAINT "GroupMomentReport_other_check" CHECK ("reporterPlayerId" <> "reportedPlayerId")
);
CREATE UNIQUE INDEX "GroupMomentReport_once" ON "GroupMomentReport" ("momentId", "reporterPlayerId") WHERE "momentId" IS NOT NULL;
CREATE INDEX "idx_group_moment_report_status" ON "GroupMomentReport" ("status", "createdAt");
CREATE INDEX "idx_group_moment_report_reported" ON "GroupMomentReport" ("reportedPlayerId", "createdAt" DESC);
CREATE INDEX "idx_group_moment_report_reporter" ON "GroupMomentReport" ("reporterPlayerId");
CREATE INDEX "idx_group_moment_report_group" ON "GroupMomentReport" ("groupId");
CREATE INDEX "idx_group_moment_report_moment" ON "GroupMomentReport" ("momentId") WHERE "momentId" IS NOT NULL;

-- Số tổng theo ngày gửi (giờ Việt Nam) và loại. Không có người, không có nhóm: đo được mà không theo dõi ai.
CREATE TABLE "GroupMomentDay" (
    "day"        DATE       NOT NULL,
    "kind"       VARCHAR(6) NOT NULL,
    "sent"       INTEGER    NOT NULL DEFAULT 0,
    "opens"      INTEGER    NOT NULL DEFAULT 0,
    "challenges" INTEGER    NOT NULL DEFAULT 0,
    "withdrawn"  INTEGER    NOT NULL DEFAULT 0,
    CONSTRAINT "GroupMomentDay_pkey" PRIMARY KEY ("day", "kind"),
    CONSTRAINT "GroupMomentDay_kind_check" CHECK ("kind" IN ('SCORE', 'CHEER', 'SCENE'))
);

-- ─── 3. Luật khi gửi và khi sửa ─────────────────────────────────────────────────
-- Gửi: giờ do database đặt; người bị khoá không gửi được; tối đa 10 khoảnh khắc mỗi 24 giờ trên
-- mọi nhóm; cùng game, cùng loại vào cùng nhóm thì cách nhau ít nhất 2 phút (một lượt một lần);
-- tối đa 3 khoảnh khắc đang sống mỗi người mỗi nhóm: gửi cái thứ tư thì cái cũ nhất tự thu hồi.
-- Sửa: chỉ đặt "withdrawnAt" (một lần) và "challengeCode" (một lần); nội dung không đổi.
CREATE FUNCTION app_private.group_moment_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_blocked timestamptz;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."groupId", NEW."senderPlayerId", NEW."kind", NEW."gameSlug", NEW."score", NEW."isRecord",
            NEW."chipPose", NEW."scene", NEW."note", NEW."createdAt", NEW."expiresAt")
           IS DISTINCT FROM
           (OLD."id", OLD."groupId", OLD."senderPlayerId", OLD."kind", OLD."gameSlug", OLD."score", OLD."isRecord",
            OLD."chipPose", OLD."scene", OLD."note", OLD."createdAt", OLD."expiresAt")
           OR (OLD."withdrawnAt" IS NOT NULL AND NEW."withdrawnAt" IS DISTINCT FROM OLD."withdrawnAt")
           OR (OLD."challengeCode" IS NOT NULL AND NEW."challengeCode" IS DISTINCT FROM OLD."challengeCode") THEN
            RAISE EXCEPTION 'moment.frozen' USING ERRCODE = 'P0001';
        END IF;
        RETURN NEW;
    END IF;

    NEW."createdAt" := now();
    NEW."expiresAt" := now() + interval '24 hours';
    NEW."withdrawnAt" := NULL;
    NEW."challengeCode" := NULL;

    -- Một người gửi một lúc, để giới hạn đúng khi hai lần bấm chạy cùng lúc.
    PERFORM pg_advisory_xact_lock(hashtext('moment:' || NEW."senderPlayerId"::text));

    SELECT p."momentsBlockedUntil" INTO v_blocked FROM public."Player" p WHERE p."id" = NEW."senderPlayerId";
    IF v_blocked IS NOT NULL AND v_blocked > now() THEN
        RAISE EXCEPTION 'moment.blocked' USING ERRCODE = 'P0001';
    END IF;
    IF (SELECT count(*) FROM public."GroupMoment" m
         WHERE m."senderPlayerId" = NEW."senderPlayerId" AND m."createdAt" > now() - interval '24 hours') >= 10 THEN
        RAISE EXCEPTION 'moment.slow_down' USING ERRCODE = 'P0001';
    END IF;
    IF EXISTS (SELECT 1 FROM public."GroupMoment" m
                WHERE m."senderPlayerId" = NEW."senderPlayerId" AND m."groupId" = NEW."groupId"
                  AND m."gameSlug" = NEW."gameSlug" AND m."kind" = NEW."kind"
                  AND m."createdAt" > now() - interval '2 minutes') THEN
        RAISE EXCEPTION 'moment.again' USING ERRCODE = 'P0001';
    END IF;
    UPDATE public."GroupMoment" m SET "withdrawnAt" = now()
     WHERE m."id" IN (
        SELECT o."id" FROM public."GroupMoment" o
         WHERE o."senderPlayerId" = NEW."senderPlayerId" AND o."groupId" = NEW."groupId"
           AND o."withdrawnAt" IS NULL AND o."expiresAt" > now()
         ORDER BY o."createdAt" DESC
        OFFSET 2);
    RETURN NEW;
END $$;
CREATE TRIGGER "group_moment_guard" BEFORE INSERT OR UPDATE ON "GroupMoment" FOR EACH ROW EXECUTE FUNCTION app_private.group_moment_guard();

-- Báo cáo: giờ và trạng thái do database đặt. Ba người khác nhau báo cáo một người trong 24 giờ
-- thì quyền gửi của người đó tự khoá 24 giờ, chờ admin xem.
CREATE FUNCTION app_private.group_moment_report_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."createdAt" := now();
    NEW."status" := 'PENDING';
    NEW."resolvedAt" := NULL;
    NEW."resolvedByUserId" := NULL;
    RETURN NEW;
END $$;
CREATE TRIGGER "group_moment_report_guard" BEFORE INSERT ON "GroupMomentReport" FOR EACH ROW EXECUTE FUNCTION app_private.group_moment_report_guard();

CREATE FUNCTION app_private.group_moment_report_after() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF (SELECT count(DISTINCT r."reporterPlayerId") FROM public."GroupMomentReport" r
         WHERE r."reportedPlayerId" = NEW."reportedPlayerId" AND r."createdAt" > now() - interval '24 hours') >= 3 THEN
        UPDATE public."Player" p
           SET "momentsBlockedUntil" = greatest(coalesce(p."momentsBlockedUntil", now()), now() + interval '24 hours')
         WHERE p."id" = NEW."reportedPlayerId";
    END IF;
    RETURN NULL;
END $$;
CREATE TRIGGER "group_moment_report_after" AFTER INSERT ON "GroupMomentReport" FOR EACH ROW EXECUTE FUNCTION app_private.group_moment_report_after();

-- ─── 4. Mở xem: đúng một lần ────────────────────────────────────────────────────
-- Trả {"status": "ok", "moment": {...}} chỉ khi lượt xem vừa được ghi. Lần sau: "seen".
-- Hết hạn hoặc đã thu hồi: "expired". Không phải thành viên, đã tắt nhóm, đã ẩn người gửi: "missing".
-- Người gửi mở khoảnh khắc của chính mình: "own", không ghi lượt xem.
-- Kiểm nhãn tuổi của game nằm ở máy chủ Next.js (cần kho game), trước khi gọi hàm này.
CREATE FUNCTION app_private.open_moment(p_moment uuid, p_viewer uuid, p_now timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    m public."GroupMoment"%ROWTYPE;
    v_nick text;
    v_off boolean;
    v_rows integer;
    v_body jsonb;
BEGIN
    SELECT * INTO m FROM public."GroupMoment" WHERE "id" = p_moment;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('status', 'missing');
    END IF;
    SELECT f."momentsOff" INTO v_off FROM public."FriendGroupMember" f WHERE f."groupId" = m."groupId" AND f."playerId" = p_viewer;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('status', 'missing');
    END IF;
    SELECT s."nickname" INTO v_nick FROM public."FriendGroupMember" s WHERE s."groupId" = m."groupId" AND s."playerId" = m."senderPlayerId";
    v_body := jsonb_build_object(
        'id', m."id", 'groupId', m."groupId", 'kind', m."kind", 'gameSlug', m."gameSlug",
        'score', m."score", 'isRecord', m."isRecord", 'chipPose', m."chipPose", 'scene', m."scene",
        'note', m."note", 'nickname', v_nick, 'createdAt', m."createdAt", 'expiresAt', m."expiresAt");
    IF m."withdrawnAt" IS NOT NULL OR m."expiresAt" <= p_now THEN
        RETURN jsonb_build_object('status', 'expired');
    END IF;
    IF m."senderPlayerId" = p_viewer THEN
        RETURN jsonb_build_object('status', 'own', 'moment', v_body);
    END IF;
    IF v_off OR EXISTS (SELECT 1 FROM public."GroupMomentMute" u
                         WHERE u."groupId" = m."groupId" AND u."playerId" = p_viewer AND u."mutedPlayerId" = m."senderPlayerId") THEN
        RETURN jsonb_build_object('status', 'missing');
    END IF;
    INSERT INTO public."GroupMomentView" ("momentId", "viewerPlayerId", "viewedAt")
    VALUES (m."id", p_viewer, p_now)
    ON CONFLICT ("momentId", "viewerPlayerId") DO NOTHING;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    IF v_rows = 0 THEN
        RETURN jsonb_build_object('status', 'seen');
    END IF;
    RETURN jsonb_build_object('status', 'ok', 'moment', v_body);
END;
$$;

-- ─── 5. Xoá ─────────────────────────────────────────────────────────────────────
-- Xoá khoảnh khắc hết hạn hoặc đã thu hồi (lượt xem đi theo), theo lô 5.000 dòng; cộng số tổng
-- theo ngày trước khi xoá. Xoá báo cáo đã xử lý quá 90 ngày, chưa xử lý quá 180 ngày.
CREATE FUNCTION app_private.purge_moments(p_now timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_batch integer;
    v_moments integer := 0;
    v_reports integer;
    v_round integer := 0;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('game9k-purge-moments')) THEN
        RETURN jsonb_build_object('skipped', true);
    END IF;
    LOOP
        v_round := v_round + 1;
        WITH gone AS (
            DELETE FROM public."GroupMoment" m
             WHERE m."id" IN (SELECT g."id" FROM public."GroupMoment" g
                               WHERE g."expiresAt" <= p_now OR g."withdrawnAt" IS NOT NULL
                               LIMIT 5000)
            RETURNING m."id", m."kind", m."withdrawnAt",
                      (m."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS "day"
        ), views AS (
            SELECT g."day", g."kind", count(*) AS opens, count(v."challengedAt") AS challenges
              FROM gone g JOIN public."GroupMomentView" v ON v."momentId" = g."id"
             GROUP BY g."day", g."kind"
        ), sent AS (
            SELECT g."day", g."kind", count(*) AS sent, count(g."withdrawnAt") AS withdrawn
              FROM gone g GROUP BY g."day", g."kind"
        ), counted AS (
            INSERT INTO public."GroupMomentDay" AS d ("day", "kind", "sent", "opens", "challenges", "withdrawn")
            SELECT s."day", s."kind", s.sent, coalesce(v.opens, 0), coalesce(v.challenges, 0), s.withdrawn
              FROM sent s LEFT JOIN views v ON v."day" = s."day" AND v."kind" = s."kind"
            ON CONFLICT ("day", "kind") DO UPDATE
               SET "sent" = d."sent" + EXCLUDED."sent",
                   "opens" = d."opens" + EXCLUDED."opens",
                   "challenges" = d."challenges" + EXCLUDED."challenges",
                   "withdrawn" = d."withdrawn" + EXCLUDED."withdrawn"
            RETURNING 1
        )
        SELECT count(*) INTO v_batch FROM gone;
        v_moments := v_moments + v_batch;
        EXIT WHEN v_batch < 5000 OR v_round >= 20;
    END LOOP;

    DELETE FROM public."GroupMomentReport" r
     WHERE (r."status" <> 'PENDING' AND r."resolvedAt" < p_now - interval '90 days')
        OR (r."status" = 'PENDING' AND r."createdAt" < p_now - interval '180 days');
    GET DIAGNOSTICS v_reports = ROW_COUNT;

    RETURN jsonb_build_object('moments', v_moments, 'reports', v_reports);
END;
$$;

-- Job đêm (02:00 giờ Việt Nam): như 20261217100000_implausible_scores, thêm việc xoá khoảnh khắc làm lưới an toàn.
CREATE OR REPLACE FUNCTION app_private.nightly(p_now timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_today date := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_day date := v_today - 1;
    v_week date := date_trunc('week', v_day)::date;
    v_skills integer;
    v_quality integer;
    v_guests integer := 0;
    v_limits integer;
    v_moments jsonb;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('game9k-nightly')) THEN
        RETURN jsonb_build_object('skipped', true);
    END IF;

    v_skills := app_private.compute_skill_snapshots(v_week);
    v_quality := app_private.compute_quality(v_day);
    v_limits := app_private.compute_score_limits(v_day);
    IF extract(isodow FROM v_today) = 1 THEN
        v_guests := app_private.cleanup_guests(p_now);
    END IF;
    v_moments := app_private.purge_moments(p_now);

    RETURN jsonb_build_object('day', v_day, 'week', v_week, 'skills', v_skills,
                              'quality', v_quality, 'guestsRemoved', v_guests, 'scoreLimits', v_limits,
                              'moments', v_moments);
END;
$$;

-- ─── 6. Quyền ───────────────────────────────────────────────────────────────────
ALTER TABLE "GroupMoment"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentView"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentMute"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentReport" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentDay"    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON FUNCTION app_private.group_moment_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.group_moment_report_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.group_moment_report_after() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.open_moment(uuid, uuid, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.purge_moments(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.nightly(timestamptz) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GroupMoment", "GroupMomentView", "GroupMomentMute", "GroupMomentReport", "GroupMomentDay" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.open_moment(uuid, uuid, timestamptz) FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.purge_moments(timestamptz) FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.nightly(timestamptz) FROM anon, authenticated';
    END IF;
END $$;

-- ─── 7. Xoá mỗi giờ bằng pg_cron (chủ dự án đồng ý bật, Q4) ─────────────────────
-- Chỉ chạy nơi có pg_cron (Supabase). PGlite trên máy không có, nên bỏ qua; test gọi thẳng
-- app_private.purge_moments. Phút 7 mỗi giờ, để không trùng các việc chạy đúng giờ.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
        EXECUTE 'CREATE EXTENSION IF NOT EXISTS pg_cron';
        EXECUTE $cron$SELECT cron.schedule('game9k-moments-purge', '7 * * * *', 'SELECT app_private.purge_moments(now())')$cron$;
    END IF;
END $$;
