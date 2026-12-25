-- Gia cố database (docs/kiem-thu/2026-12-ky-thuat.md: DB-2, DB-6, DB-7, DB-8; mục 8).
-- Chủ dự án duyệt hướng làm ngày 20/12/2026.
--
-- 1. Thêm 6 chỉ mục cho khoá ngoại chưa có chỉ mục. cleanup_guests xoá Player hàng loạt; mỗi
--    khoá ngoại ON DELETE SET NULL/CASCADE không có chỉ mục bắt Postgres quét cả bảng con.
-- 2. Thêm 2 chỉ mục cho các truy vấn lọc theo khoảng ngày (compute_quality,
--    studio_insights_hours, growth_report).
-- 3. Bỏ 2 chỉ mục trùng hệt ràng buộc UNIQUE trên cùng cột. UNIQUE vẫn giữ nguyên và vẫn phục
--    vụ mọi truy vấn theo (userId, gameId).
-- 4. Trình duyệt không đọc ghi bảng nào qua Supabase Data API: app đọc ghi qua máy chủ bằng
--    Prisma (vai postgres). Trình duyệt chỉ dùng Realtime broadcast/presence kênh công khai
--    (snow-plow), không cần quyền trên bảng. Nên thu hồi mọi quyền của anon và authenticated
--    trên bảng, sequence và hàm ở schema public và app_private, kể cả bảng/hàm tạo sau này.
--    Hàm: Postgres mặc định cho PUBLIC quyền EXECUTE, anon thừa hưởng qua PUBLIC, nên thu hồi
--    cả PUBLIC (như các migration trước vẫn làm với app_private). Chủ hàm (postgres) vẫn gọi
--    được; trigger chạy không cần quyền EXECUTE. Bỏ qua hàm thuộc extension.
--    Hàm tạo sau này vẫn mặc định cho PUBLIC gọi (không đổi mặc định toàn cục của vai postgres):
--    migration tạo hàm mới tiếp tục tự REVOKE ... FROM PUBLIC như hiện nay.
--
-- CREATE INDEX (không CONCURRENTLY, vì migration chạy trong giao dịch) khoá ghi bảng đó trong
-- lúc tạo. PlayEvent là bảng lớn nhất: áp vào giờ thấp điểm.
-- Chạy lại nhiều lần vẫn được (IF EXISTS / IF NOT EXISTS). Chạy được trên Postgres không có vai
-- anon/authenticated (PGlite, shadow DB): mục 4 khi đó bỏ qua phần của vai không tồn tại.

-- ─── 1. Khoá ngoại chưa có chỉ mục ──────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS "idx_group_planet_log_player" ON "GroupPlanetLog" ("playerId") WHERE "playerId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_astro_guess_player" ON "AstroGuess" ("playerId") WHERE "playerId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_group_planet_world_updated_by" ON "GroupPlanetWorld" ("updatedBy") WHERE "updatedBy" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_story_badge_group" ON "StoryBadge" ("groupId") WHERE "groupId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_feedback_user" ON "Feedback" ("userId") WHERE "userId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_group_astro_boost_event" ON "GroupAstroBoost" ("eventId");

-- ─── 2. Quét theo khoảng ngày ───────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS "idx_play_event_load_day" ON "PlayEvent" ("day") WHERE "type" = 'GAME_LOAD';
CREATE INDEX IF NOT EXISTS "idx_player_day_day" ON "PlayerDay" ("day");

-- ─── 3. Chỉ mục trùng UNIQUE ────────────────────────────────────────────────────
DROP INDEX IF EXISTS "idx_user_game_status";   -- trùng "UserGameStatus_userId_gameId_key"
DROP INDEX IF EXISTS "idx_user_game_review";   -- trùng "Review_userId_gameId_key"

-- ─── 4. Thu hồi quyền anon, authenticated ───────────────────────────────────────
DO $$
DECLARE
    v_roles text;
    v_schema text;
    v_fn regprocedure;
BEGIN
    SELECT string_agg(quote_ident(rolname), ', ' ORDER BY rolname) INTO v_roles
      FROM pg_roles WHERE rolname IN ('anon', 'authenticated');

    FOREACH v_schema IN ARRAY ARRAY['public', 'app_private'] LOOP
        CONTINUE WHEN NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = v_schema);

        IF v_roles IS NOT NULL THEN
            EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA %I FROM %s', v_schema, v_roles);
            EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA %I FROM %s', v_schema, v_roles);
            -- Bảng, sequence tạo sau này (bởi vai đang chạy migration) cũng không tự cấp lại.
            EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON TABLES FROM %s', v_schema, v_roles);
            EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON SEQUENCES FROM %s', v_schema, v_roles);
            EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON FUNCTIONS FROM %s', v_schema, v_roles);
        END IF;

        -- Hàm hiện có, trừ hàm của extension.
        FOR v_fn IN
            SELECT p.oid::regprocedure
              FROM pg_proc p
             WHERE p.pronamespace = v_schema::regnamespace
               AND NOT EXISTS (SELECT 1 FROM pg_depend d
                                WHERE d.classid = 'pg_proc'::regclass AND d.objid = p.oid AND d.deptype = 'e')
        LOOP
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC%s', v_fn,
                           CASE WHEN v_roles IS NULL THEN '' ELSE ', ' || v_roles END);
        END LOOP;
    END LOOP;
END $$;

