-- Connector MCP chỉ đọc cho Claude (docs/nghiep-vu/138-api-chi-doc-xp-chip-cho-app-ngoai.md).
--
-- Người chơi từ 18 tuổi tự cho Claude ĐỌC XP hôm nay, cấp bậc và đồ Chip đang mặc của chính mình.
-- Không bảng hay hàm nào ở đây ghi XP, đồ Chip hay tiến độ.
--
-- Token và mã chỉ lưu SHA-256 của chuỗi ngẫu nhiên 32 byte. Không lưu IP, user agent hay nội dung.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.
-- Xoá tài khoản thì mọi dòng của người đó mất theo.

-- Client được nối. Chỉ có Claude; không ai đăng ký thêm được. Địa chỉ quay về ghi cứng trong mã.
-- "active" = false   tạm dừng: không nối mới, không đọc, không làm mới token. Kết nối vẫn giữ.
-- "audience"         ADMIN: chỉ tài khoản admin nối và đọc được, người khác thấy "Sắp mở". ALL: mọi người từ 18 tuổi.
CREATE TABLE "ConnectorClient" (
    "id"        VARCHAR(20) NOT NULL,
    "active"    BOOLEAN     NOT NULL DEFAULT false,
    "audience"  VARCHAR(5)  NOT NULL DEFAULT 'ADMIN',
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "ConnectorClient_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ConnectorClient_audience_check" CHECK ("audience" IN ('ADMIN', 'ALL'))
);
INSERT INTO "ConnectorClient" ("id", "active", "audience") VALUES ('claude', true, 'ADMIN');

-- Mã OAuth sống 60 giây. Đổi mã là xoá dòng, nên không bao giờ dùng được hai lần.
CREATE TABLE "ConnectorCode" (
    "codeHash"       CHAR(64)     NOT NULL,
    "clientId"       VARCHAR(20)  NOT NULL,
    "playerId"       UUID         NOT NULL,
    "redirectUri"    VARCHAR(300) NOT NULL,
    "codeChallenge"  CHAR(43)     NOT NULL,
    "scopes"         TEXT[]       NOT NULL,
    "consentVersion" VARCHAR(20)  NOT NULL,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "expiresAt"      TIMESTAMPTZ  NOT NULL,
    CONSTRAINT "ConnectorCode_pkey" PRIMARY KEY ("codeHash"),
    CONSTRAINT "ConnectorCode_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "ConnectorClient"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorCode_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorCode_hash_check" CHECK ("codeHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ConnectorCode_challenge_check" CHECK ("codeChallenge" ~ '^[A-Za-z0-9_-]{43}$'),
    CONSTRAINT "ConnectorCode_scopes_check" CHECK (cardinality("scopes") > 0 AND "scopes" <@ ARRAY['xp:read', 'chip:read']),
    CONSTRAINT "ConnectorCode_expiry_check" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '60 seconds')
);
CREATE INDEX "idx_connector_code_client" ON "ConnectorCode"("clientId");
CREATE INDEX "idx_connector_code_player" ON "ConnectorCode"("playerId");

-- Kết nối, đồng thời là nhật ký đồng ý. Ngắt thì xoá token, giữ dòng này 24 tháng.
CREATE TABLE "ConnectorGrant" (
    "id"             UUID        NOT NULL DEFAULT gen_random_uuid(),
    "clientId"       VARCHAR(20) NOT NULL,
    "playerId"       UUID        NOT NULL,
    "scopes"         TEXT[]      NOT NULL,
    "consentVersion" VARCHAR(20) NOT NULL,
    "consentedAt"    TIMESTAMPTZ NOT NULL,
    "renewedAt"      TIMESTAMPTZ,
    "expiresAt"      TIMESTAMPTZ NOT NULL,
    "lastReadAt"     TIMESTAMPTZ,
    "revokedAt"      TIMESTAMPTZ,
    "revokedBy"      VARCHAR(8),
    CONSTRAINT "ConnectorGrant_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ConnectorGrant_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "ConnectorClient"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorGrant_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorGrant_scopes_check" CHECK (cardinality("scopes") > 0 AND "scopes" <@ ARRAY['xp:read', 'chip:read']),
    CONSTRAINT "ConnectorGrant_revoked_check" CHECK (("revokedAt" IS NULL) = ("revokedBy" IS NULL)),
    CONSTRAINT "ConnectorGrant_revokedBy_check" CHECK ("revokedBy" IN ('PLAYER', 'CLIENT', 'ADMIN', 'LIMIT', 'REUSE', 'EXPIRED'))
);
CREATE INDEX "idx_connector_grant_client" ON "ConnectorGrant"("clientId");
CREATE INDEX "idx_connector_grant_player" ON "ConnectorGrant"("playerId", "consentedAt" DESC);

-- Access token (1 giờ) và refresh token (30 ngày, đổi mỗi lần dùng).
CREATE TABLE "ConnectorToken" (
    "tokenHash" CHAR(64)    NOT NULL,
    "grantId"   UUID        NOT NULL,
    "kind"      VARCHAR(7)  NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "rotatedAt" TIMESTAMPTZ,
    CONSTRAINT "ConnectorToken_pkey" PRIMARY KEY ("tokenHash"),
    CONSTRAINT "ConnectorToken_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "ConnectorGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorToken_hash_check" CHECK ("tokenHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ConnectorToken_kind_check" CHECK ("kind" IN ('ACCESS', 'REFRESH')),
    CONSTRAINT "ConnectorToken_rotated_check" CHECK ("rotatedAt" IS NULL OR "kind" = 'REFRESH')
);
CREATE INDEX "idx_connector_token_grant" ON "ConnectorToken"("grantId");
CREATE INDEX "idx_connector_token_expires" ON "ConnectorToken"("expiresAt");

-- Nhật ký truy cập theo ngày (giờ Việt Nam), kiêm bộ đếm giới hạn của tài khoản. Giữ 90 ngày.
CREATE TABLE "ConnectorReadDay" (
    "playerId"    UUID        NOT NULL,
    "day"         DATE        NOT NULL,
    "reads"       INTEGER     NOT NULL DEFAULT 1,
    "minuteStart" TIMESTAMPTZ NOT NULL,
    "minuteReads" SMALLINT    NOT NULL DEFAULT 1,
    CONSTRAINT "ConnectorReadDay_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "ConnectorReadDay_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_connector_read_day" ON "ConnectorReadDay"("day");

-- Ai được nối và đọc: tài khoản không bị khoá, đã khai năm sinh, từ 18 tuổi, và connector đã mở cho họ.
-- Tuổi cùng luật với isMinor() trong src/lib/player/age.ts.
CREATE FUNCTION app_private.connector_player_ok(p_client TEXT, p_player UUID, p_now TIMESTAMPTZ)
RETURNS BOOLEAN LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (
        SELECT 1 FROM public."Player" p
          JOIN public."User" u ON u."id" = p."userId"
          JOIN public."ConnectorClient" c ON c."id" = p_client
         WHERE p."id" = p_player AND p."status" = 'LINKED' AND NOT u."isBanned"
           AND extract(year FROM p_now AT TIME ZONE 'Asia/Ho_Chi_Minh') - u."birthYear" > 18
           AND (c."audience" = 'ALL' OR u."role" = 'ADMIN'))
$$;

CREATE FUNCTION app_private.revoke_connector_grant(p_grant UUID, p_by TEXT, p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    UPDATE public."ConnectorGrant" SET "revokedAt" = p_now, "revokedBy" = p_by WHERE "id" = p_grant AND "revokedAt" IS NULL;
    DELETE FROM public."ConnectorToken" WHERE "grantId" = p_grant;
END $$;

CREATE FUNCTION app_private.issue_connector_tokens(p_grant UUID, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE sql SET search_path = '' AS $$
    INSERT INTO public."ConnectorToken" ("tokenHash", "grantId", "kind", "expiresAt")
    VALUES (p_access, p_grant, 'ACCESS', p_now + interval '1 hour'), (p_refresh, p_grant, 'REFRESH', p_now + interval '30 days')
$$;

-- Đổi mã lấy token, một transaction. Trả các mục được đọc; NULL là invalid_grant (không nói vì sao).
-- p_challenge do máy chủ tính từ code_verifier. Mã đã đem ra dùng là mất, kể cả khi các phần khác sai.
CREATE FUNCTION app_private.redeem_connector_code(
    p_client TEXT, p_code TEXT, p_redirect TEXT, p_challenge TEXT, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS TEXT[] LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_max_live CONSTANT INTEGER := 5;
    v_code  public."ConnectorCode"%ROWTYPE;
    v_grant UUID;
    v_old   UUID;
BEGIN
    DELETE FROM public."ConnectorCode" WHERE "codeHash" = p_code RETURNING * INTO v_code;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF v_code."clientId" IS DISTINCT FROM p_client OR v_code."expiresAt" <= p_now
       OR v_code."redirectUri" IS DISTINCT FROM p_redirect OR v_code."codeChallenge" IS DISTINCT FROM p_challenge
       OR NOT EXISTS (SELECT 1 FROM public."ConnectorClient" c WHERE c."id" = p_client AND c."active")
       OR NOT app_private.connector_player_ok(p_client, v_code."playerId", p_now) THEN
        RETURN NULL;
    END IF;
    -- Hai lần nối cùng lúc của một người thì xếp hàng, để giới hạn số kết nối luôn đúng.
    PERFORM 1 FROM public."Player" WHERE "id" = v_code."playerId" FOR UPDATE;
    INSERT INTO public."ConnectorGrant" ("clientId", "playerId", "scopes", "consentVersion", "consentedAt", "expiresAt")
    VALUES (p_client, v_code."playerId", v_code."scopes", v_code."consentVersion", v_code."createdAt", p_now + interval '180 days')
    RETURNING "id" INTO v_grant;
    PERFORM app_private.issue_connector_tokens(v_grant, p_access, p_refresh, p_now);
    FOR v_old IN
        SELECT g."id" FROM public."ConnectorGrant" g
         WHERE g."playerId" = v_code."playerId" AND g."revokedAt" IS NULL AND g."id" <> v_grant
         ORDER BY g."consentedAt" DESC, g."id" OFFSET v_max_live - 1
    LOOP
        PERFORM app_private.revoke_connector_grant(v_old, 'LIMIT', p_now);
    END LOOP;
    RETURN v_code."scopes";
END $$;

-- Làm mới token. "result": ok | invalid | off. "invalid" là invalid_grant; "off" là đang tạm dừng, kết nối vẫn giữ.
CREATE FUNCTION app_private.refresh_connector_token(p_client TEXT, p_old TEXT, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS TABLE ("result" TEXT, "scopes" TEXT[]) LANGUAGE plpgsql SET search_path = '' AS $$
#variable_conflict use_column
DECLARE
    v_grace CONSTANT INTERVAL := interval '60 seconds';
    v_grant  public."ConnectorGrant"%ROWTYPE;
    v_token  public."ConnectorToken"%ROWTYPE;
    v_active BOOLEAN;
BEGIN
    SELECT c."active" INTO v_active FROM public."ConnectorClient" c WHERE c."id" = p_client;
    IF v_active IS NULL THEN RETURN QUERY SELECT 'invalid'::text, NULL::text[]; RETURN; END IF;
    IF NOT v_active THEN RETURN QUERY SELECT 'off'::text, NULL::text[]; RETURN; END IF;
    -- Khoá kết nối trước, token sau: hai lần làm mới cùng lúc thì xếp hàng.
    SELECT g.* INTO v_grant FROM public."ConnectorGrant" g
     WHERE g."id" = (SELECT t."grantId" FROM public."ConnectorToken" t WHERE t."tokenHash" = p_old AND t."kind" = 'REFRESH')
       AND g."clientId" = p_client
     FOR UPDATE;
    IF NOT FOUND OR v_grant."revokedAt" IS NOT NULL OR v_grant."expiresAt" <= p_now THEN
        RETURN QUERY SELECT 'invalid'::text, NULL::text[]; RETURN;
    END IF;
    SELECT t.* INTO v_token FROM public."ConnectorToken" t WHERE t."tokenHash" = p_old;
    IF NOT FOUND OR v_token."expiresAt" <= p_now OR NOT app_private.connector_player_ok(p_client, v_grant."playerId", p_now) THEN
        RETURN QUERY SELECT 'invalid'::text, NULL::text[]; RETURN;
    END IF;
    -- Refresh token cũ bị dùng lại: dấu hiệu bị lộ, ngắt cả kết nối. 60 giây đầu thì cho, phòng câu trả lời bị mất giữa đường.
    IF v_token."rotatedAt" + v_grace < p_now THEN
        PERFORM app_private.revoke_connector_grant(v_grant."id", 'REUSE', p_now);
        RETURN QUERY SELECT 'invalid'::text, NULL::text[]; RETURN;
    END IF;
    UPDATE public."ConnectorToken" t SET "rotatedAt" = coalesce(t."rotatedAt", p_now) WHERE t."tokenHash" = p_old;
    PERFORM app_private.issue_connector_tokens(v_grant."id", p_access, p_refresh, p_now);
    RETURN QUERY SELECT 'ok'::text, v_grant."scopes";
END $$;

-- Cửa của mọi yêu cầu tới /api/mcp. "result": ok | inactive | off | scope | too_fast. Chỉ "ok" mới có người chơi.
-- p_scope NULL: chỉ kiểm token (danh sách công cụ), không đếm lượt. Có p_scope: một lần đọc, đếm vào giới hạn.
CREATE FUNCTION app_private.connector_read(p_token TEXT, p_scope TEXT, p_now TIMESTAMPTZ)
RETURNS TABLE ("result" TEXT, "playerId" UUID, "scopes" TEXT[], "retryAfter" INTEGER) LANGUAGE plpgsql SET search_path = '' AS $$
#variable_conflict use_column
DECLARE
    v_per_minute CONSTANT INTEGER := 10;
    v_per_day    CONSTANT INTEGER := 200;
    v_day    DATE := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_minute TIMESTAMPTZ := date_trunc('minute', p_now);
    v_reads  INTEGER;
    v_grant  public."ConnectorGrant"%ROWTYPE;
BEGIN
    SELECT g.* INTO v_grant FROM public."ConnectorToken" t JOIN public."ConnectorGrant" g ON g."id" = t."grantId"
     WHERE t."tokenHash" = p_token AND t."kind" = 'ACCESS' AND t."expiresAt" > p_now AND g."revokedAt" IS NULL AND g."expiresAt" > p_now;
    IF NOT FOUND THEN RETURN QUERY SELECT 'inactive'::text, NULL::uuid, NULL::text[], NULL::int; RETURN; END IF;
    PERFORM 1 FROM public."ConnectorClient" c WHERE c."id" = v_grant."clientId" AND c."active";
    IF NOT FOUND THEN RETURN QUERY SELECT 'off'::text, NULL::uuid, NULL::text[], NULL::int; RETURN; END IF;
    IF NOT app_private.connector_player_ok(v_grant."clientId", v_grant."playerId", p_now) THEN
        RETURN QUERY SELECT 'inactive'::text, NULL::uuid, NULL::text[], NULL::int; RETURN;
    END IF;
    IF p_scope IS NOT NULL THEN
        IF NOT (p_scope = ANY (v_grant."scopes")) THEN
            RETURN QUERY SELECT 'scope'::text, NULL::uuid, v_grant."scopes", NULL::int; RETURN;
        END IF;
        INSERT INTO public."ConnectorReadDay" AS d ("playerId", "day", "minuteStart") VALUES (v_grant."playerId", v_day, v_minute)
        ON CONFLICT ON CONSTRAINT "ConnectorReadDay_pkey" DO UPDATE
           SET "reads" = d."reads" + 1, "minuteStart" = v_minute,
               "minuteReads" = CASE WHEN d."minuteStart" = v_minute THEN d."minuteReads" + 1 ELSE 1 END
         WHERE d."reads" < v_per_day AND (d."minuteStart" <> v_minute OR d."minuteReads" < v_per_minute);
        IF NOT FOUND THEN
            SELECT d."reads" INTO v_reads FROM public."ConnectorReadDay" d WHERE d."playerId" = v_grant."playerId" AND d."day" = v_day;
            RETURN QUERY SELECT 'too_fast'::text, NULL::uuid, NULL::text[], ceil(extract(epoch FROM
                CASE WHEN v_reads >= v_per_day THEN (v_day + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh'
                     ELSE v_minute + interval '1 minute' END - p_now))::int;
            RETURN;
        END IF;
        UPDATE public."ConnectorGrant" g SET "lastReadAt" = p_now WHERE g."id" = v_grant."id";
    END IF;
    RETURN QUERY SELECT 'ok'::text, v_grant."playerId", v_grant."scopes", NULL::int;
END $$;

-- Nấc 2 của tắt khẩn cấp: tạm dừng và ngắt mọi kết nối. Trả số kết nối vừa ngắt.
CREATE FUNCTION app_private.revoke_all_connectors(p_now TIMESTAMPTZ)
RETURNS INTEGER LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_rows INTEGER;
BEGIN
    UPDATE public."ConnectorClient" SET "active" = false, "updatedAt" = p_now WHERE "id" IS NOT NULL;
    DELETE FROM public."ConnectorCode" WHERE "codeHash" IS NOT NULL;
    UPDATE public."ConnectorGrant" SET "revokedAt" = p_now, "revokedBy" = 'ADMIN' WHERE "revokedAt" IS NULL;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    DELETE FROM public."ConnectorToken" WHERE "tokenHash" IS NOT NULL;
    RETURN v_rows;
END $$;

-- Dọn mỗi đêm, gọi từ /api/cron/nightly. Kết nối không còn refresh token nào sống (30 ngày không dùng) cũng hết hạn.
CREATE FUNCTION app_private.purge_connectors(p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    DELETE FROM public."ConnectorCode" WHERE "expiresAt" <= p_now;
    DELETE FROM public."ConnectorToken" WHERE "expiresAt" <= p_now;
    UPDATE public."ConnectorGrant" g SET "revokedAt" = p_now, "revokedBy" = 'EXPIRED'
     WHERE g."revokedAt" IS NULL AND (g."expiresAt" <= p_now OR NOT EXISTS (
           SELECT 1 FROM public."ConnectorToken" t WHERE t."grantId" = g."id" AND t."kind" = 'REFRESH' AND t."rotatedAt" IS NULL));
    DELETE FROM public."ConnectorToken" t USING public."ConnectorGrant" g WHERE g."id" = t."grantId" AND g."revokedAt" IS NOT NULL;
    DELETE FROM public."ConnectorReadDay" WHERE "day" < (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 90;
    DELETE FROM public."ConnectorGrant" WHERE "revokedAt" < p_now - interval '24 months';
END $$;

ALTER TABLE "ConnectorClient" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorCode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorGrant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorReadDay" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.connector_player_ok(TEXT, UUID, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.revoke_connector_grant(UUID, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.issue_connector_tokens(UUID, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.redeem_connector_code(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.refresh_connector_token(TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.connector_read(TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.revoke_all_connectors(TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.purge_connectors(TIMESTAMPTZ) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ConnectorClient", "ConnectorCode", "ConnectorGrant", "ConnectorToken", "ConnectorReadDay" FROM anon, authenticated';
    END IF;
END $$;
