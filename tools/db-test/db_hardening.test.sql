-- 20270119090000_db_hardening: chỉ mục mới, chỉ mục trùng đã bỏ, và anon/authenticated không còn
-- quyền nào trên bảng, sequence, hàm ở public và app_private.
-- migrated-db.mjs cấp quyền mặc định kiểu Supabase trước khi chạy migration, nên test này bắt
-- được bảng nào còn mở cho anon.
DO $$
DECLARE
    v_bad text;
    v_def text;
BEGIN
    -- 1, 2. Tám chỉ mục mới, đúng cột và đúng điều kiện.
    FOR v_bad, v_def IN SELECT * FROM (VALUES
        ('idx_group_planet_log_player',       'ON public."GroupPlanetLog" USING btree ("playerId") WHERE ("playerId" IS NOT NULL)'),
        ('idx_astro_guess_player',            'ON public."AstroGuess" USING btree ("playerId") WHERE ("playerId" IS NOT NULL)'),
        ('idx_group_planet_world_updated_by', 'ON public."GroupPlanetWorld" USING btree ("updatedBy") WHERE ("updatedBy" IS NOT NULL)'),
        ('idx_story_badge_group',             'ON public."StoryBadge" USING btree ("groupId") WHERE ("groupId" IS NOT NULL)'),
        ('idx_feedback_user',                 'ON public."Feedback" USING btree ("userId") WHERE ("userId" IS NOT NULL)'),
        ('idx_group_astro_boost_event',       'ON public."GroupAstroBoost" USING btree ("eventId")'),
        ('idx_play_event_load_day',           'ON public."PlayEvent" USING btree (day) WHERE ((type)::text = ''GAME_LOAD''::text)'),
        ('idx_player_day_day',                'ON public."PlayerDay" USING btree (day)')
    ) t(name, def) LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = v_bad
                         AND indexdef LIKE '% ' || v_def) THEN
            RAISE EXCEPTION 'thiếu hoặc sai chỉ mục %: %', v_bad,
                (SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname = v_bad);
        END IF;
    END LOOP;

    -- Mọi khoá ngoại ở public đều có chỉ mục bắt đầu bằng đúng các cột của nó, trừ danh sách đã
    -- biết dưới đây (ngoài đề xuất đã duyệt; thêm chỉ mục thì xoá khỏi danh sách). Khoá ngoại mới
    -- không có chỉ mục sẽ làm test này đỏ.
    SELECT string_agg(c.conrelid::regclass || '.' || c.conname, ', ') INTO v_bad
      FROM pg_constraint c
     WHERE c.contype = 'f' AND c.connamespace = 'public'::regnamespace
       AND c.conname NOT IN (
           'EventSponsor_approvedBy_fkey',           -- bảng rất nhỏ
           'ExpertLaunchDefaults_updatedById_fkey',  -- bảng rất nhỏ
           'GroupMoment_sender_fkey',                -- 20270118090000_group_moments, chưa có chỉ mục
           'GroupMomentReport_resolver_fkey')        -- 20270118090000_group_moments, chưa có chỉ mục
       AND NOT EXISTS (
           SELECT 1 FROM pg_index i
            WHERE i.indrelid = c.conrelid
              AND (i.indkey::int2[])[0:cardinality(c.conkey) - 1] @> c.conkey
              AND (i.indkey::int2[])[0:cardinality(c.conkey) - 1] <@ c.conkey);
    IF v_bad IS NOT NULL THEN
        RAISE EXCEPTION 'khoá ngoại chưa có chỉ mục: %', v_bad;
    END IF;

    -- 3. Hai chỉ mục trùng đã bỏ, UNIQUE vẫn còn.
    IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname IN ('idx_user_game_status', 'idx_user_game_review')) THEN
        RAISE EXCEPTION 'chỉ mục trùng vẫn còn';
    END IF;
    IF (SELECT count(*) FROM pg_constraint WHERE contype = 'u'
          AND conname IN ('UserGameStatus_userId_gameId_key', 'Review_userId_gameId_key')) +
       (SELECT count(*) FROM pg_indexes WHERE indexname IN ('UserGameStatus_userId_gameId_key', 'Review_userId_gameId_key')
          AND indexdef LIKE 'CREATE UNIQUE INDEX%') = 0 THEN
        RAISE EXCEPTION 'mất UNIQUE (userId, gameId)';
    END IF;

    -- 4. anon, authenticated: không quyền nào trên bảng, view, sequence.
    SELECT string_agg(DISTINCT r.rolname || ' ' || c.oid::regclass::text, ', ') INTO v_bad
      FROM pg_class c
      CROSS JOIN (VALUES ('anon'), ('authenticated')) r(rolname)
     WHERE c.relnamespace IN ('public'::regnamespace, 'app_private'::regnamespace)
       AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')
       AND (has_table_privilege(r.rolname, c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
            OR (c.relkind = 'S' AND has_sequence_privilege(r.rolname, c.oid, 'USAGE, SELECT, UPDATE')));
    IF v_bad IS NOT NULL THEN
        RAISE EXCEPTION 'anon/authenticated còn quyền trên: %', v_bad;
    END IF;

    -- Hàm (không tính hàm của extension): không ai ngoài chủ hàm gọi được.
    SELECT string_agg(DISTINCT r.rolname || ' ' || p.oid::regprocedure::text, ', ') INTO v_bad
      FROM pg_proc p
      CROSS JOIN (VALUES ('anon'), ('authenticated')) r(rolname)
     WHERE p.pronamespace IN ('public'::regnamespace, 'app_private'::regnamespace)
       AND NOT EXISTS (SELECT 1 FROM pg_depend d
                        WHERE d.classid = 'pg_proc'::regclass AND d.objid = p.oid AND d.deptype = 'e')
       AND has_function_privilege(r.rolname, p.oid, 'EXECUTE');
    IF v_bad IS NOT NULL THEN
        RAISE EXCEPTION 'anon/authenticated còn gọi được hàm: %', v_bad;
    END IF;
END $$;

-- Bảng, sequence, hàm tạo sau này cũng không tự mở cho anon, authenticated.
CREATE TABLE "_db_hardening_probe" ("id" serial PRIMARY KEY);
CREATE FUNCTION "_db_hardening_probe_fn"() RETURNS int LANGUAGE sql AS 'SELECT 1';
REVOKE ALL ON FUNCTION "_db_hardening_probe_fn"() FROM PUBLIC;
DO $$
BEGIN
    IF has_table_privilege('anon', '"_db_hardening_probe"', 'SELECT')
       OR has_table_privilege('authenticated', '"_db_hardening_probe"', 'INSERT')
       OR has_sequence_privilege('anon', '"_db_hardening_probe_id_seq"', 'USAGE')
       OR has_function_privilege('authenticated', '"_db_hardening_probe_fn"()', 'EXECUTE') THEN
        RAISE EXCEPTION 'quyền mặc định vẫn cấp cho anon/authenticated';
    END IF;
END $$;
