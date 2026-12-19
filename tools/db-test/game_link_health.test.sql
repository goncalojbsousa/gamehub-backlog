-- Kiểm link game (20270115090000_game_link_health): chết ≥ 2 lần liên tiếp mới hạ, sống lại thì trả,
-- UNCLEAR không đếm, lô quá nửa chết không đếm, vượt 2% kho thì không hạ, admin trả lại tay được.
DO $$
DECLARE
    t0 timestamptz := '2027-01-15 19:00:00+00';
    r jsonb;
    h RECORD;
    u uuid;
    batch jsonb;
    i int;
BEGIN
    -- Đêm 1: a chết (404), b 403 (chưa rõ), c sống.
    r := app_private.game_link_record('[
        {"slug":"a","url":"https://x.test/a","result":"DEAD","status":404,"ms":120},
        {"slug":"b","url":"https://x.test/b","result":"UNCLEAR","status":403,"ms":90},
        {"slug":"c","url":"https://x.test/c","result":"OK","status":200,"ms":80},
        {"slug":"bad","url":"javascript:alert(1)","result":"OK"}
    ]'::jsonb, 1000, t0);
    IF (r->>'checked')::int <> 3 OR (r->>'demoted')::int <> 0 THEN RAISE EXCEPTION 'night 1: %', r; END IF;
    SELECT * INTO h FROM "GameLinkHealth" WHERE "gameSlug" = 'a';
    IF h."consecutiveFailures" <> 1 OR h."demotedAt" IS NOT NULL OR h."lastStatus" <> 404 THEN RAISE EXCEPTION 'a after 1: %', row_to_json(h); END IF;
    IF EXISTS (SELECT 1 FROM "GameLinkHealth" WHERE "gameSlug" = 'bad') THEN RAISE EXCEPTION 'non-http url stored'; END IF;

    -- Đêm 2: a chết lần nữa → hạ. b vẫn 403 → không hạ.
    r := app_private.game_link_record('[
        {"slug":"a","url":"https://x.test/a","result":"DEAD","status":404},
        {"slug":"b","url":"https://x.test/b","result":"UNCLEAR","status":403}
    ]'::jsonb, 1000, t0 + interval '1 day');
    IF (r->>'demoted')::int <> 1 THEN RAISE EXCEPTION 'night 2: %', r; END IF;
    SELECT * INTO h FROM "GameLinkHealth" WHERE "gameSlug" = 'a';
    IF h."demotedAt" IS NULL OR h."demotedReason" <> 'HTTP 404 × 2' THEN RAISE EXCEPTION 'a not demoted: %', row_to_json(h); END IF;
    IF EXISTS (SELECT 1 FROM "GameLinkHealth" WHERE "gameSlug" = 'b' AND ("demotedAt" IS NOT NULL OR "consecutiveFailures" <> 0)) THEN
        RAISE EXCEPTION '403 counted as dead';
    END IF;

    -- Chuỗi chết không bị UNCLEAR xoá, nhưng một lần OK thì xoá: c chết, chưa rõ, chết → hạ; d chết, sống, chết → không hạ.
    PERFORM app_private.game_link_record('[{"slug":"c","url":"https://x.test/c","result":"DEAD","error":"timeout"},{"slug":"d","url":"https://x.test/d","result":"DEAD","error":"ENOTFOUND"}]'::jsonb, 1000, t0 + interval '2 day');
    PERFORM app_private.game_link_record('[{"slug":"c","url":"https://x.test/c","result":"UNCLEAR","status":503},{"slug":"d","url":"https://x.test/d","result":"OK","status":200}]'::jsonb, 1000, t0 + interval '3 day');
    r := app_private.game_link_record('[{"slug":"c","url":"https://x.test/c","result":"DEAD","error":"timeout"},{"slug":"d","url":"https://x.test/d","result":"DEAD","error":"ENOTFOUND"}]'::jsonb, 1000, t0 + interval '4 day');
    IF (r->>'demoted')::int <> 1 OR NOT EXISTS (SELECT 1 FROM "GameLinkHealth" WHERE "gameSlug" = 'c' AND "demotedReason" = 'timeout × 2') THEN
        RAISE EXCEPTION 'c should be demoted, d not: %', r;
    END IF;

    -- Sống lại: một lần OK là trả về kệ.
    r := app_private.game_link_record('[{"slug":"a","url":"https://x.test/a","result":"OK","status":200}]'::jsonb, 1000, t0 + interval '5 day');
    SELECT * INTO h FROM "GameLinkHealth" WHERE "gameSlug" = 'a';
    IF (r->>'restored')::int <> 1 OR h."demotedAt" IS NOT NULL OR h."consecutiveFailures" <> 0 OR h."restoredById" IS NOT NULL THEN
        RAISE EXCEPTION 'a not restored: % %', r, row_to_json(h);
    END IF;

    -- Admin trả lại tay: c lên kệ, chuỗi chết về 0; trả lại game không bị hạ thì báo false.
    INSERT INTO "User"(id) VALUES (gen_random_uuid()) RETURNING id INTO u;
    IF NOT app_private.game_link_restore('c', u) THEN RAISE EXCEPTION 'restore c failed'; END IF;
    IF app_private.game_link_restore('a', u) THEN RAISE EXCEPTION 'restore of a listed game returned true'; END IF;
    SELECT * INTO h FROM "GameLinkHealth" WHERE "gameSlug" = 'c';
    IF h."demotedAt" IS NOT NULL OR h."consecutiveFailures" <> 0 OR h."restoredById" <> u THEN RAISE EXCEPTION 'c after admin: %', row_to_json(h); END IF;
    DELETE FROM "User" WHERE id = u;
    IF (SELECT "restoredById" FROM "GameLinkHealth" WHERE "gameSlug" = 'c') IS NOT NULL THEN RAISE EXCEPTION 'restoredById not cleared'; END IF;

    -- Ngưỡng 2%: kho 100 game → tối đa 2 game một đêm. 3 game đủ điều kiện → không hạ game nào, chỉ báo.
    batch := '[{"slug":"p1","url":"https://y.test/1","result":"DEAD","status":410},{"slug":"p2","url":"https://y.test/2","result":"DEAD","status":410},{"slug":"p3","url":"https://y.test/3","result":"DEAD","status":410}]';
    PERFORM app_private.game_link_record(batch, 100, t0 + interval '6 day');
    r := app_private.game_link_record(batch, 100, t0 + interval '7 day');
    IF (r->>'demoted')::int <> 0 OR (r->>'held')::int <> 3 OR r->>'note' <> 'over_cap' THEN RAISE EXCEPTION 'cap not applied: %', r; END IF;
    IF EXISTS (SELECT 1 FROM "GameLinkHealth" WHERE "gameSlug" LIKE 'p_' AND "demotedAt" IS NOT NULL) THEN RAISE EXCEPTION 'demoted past the cap'; END IF;
    IF NOT EXISTS (SELECT 1 FROM "GameLinkCheckRun" WHERE "note" = 'over_cap' AND "held" = 3) THEN RAISE EXCEPTION 'over_cap run not logged'; END IF;
    -- Cùng 3 game với kho 1000 (ngưỡng 20): hạ hết.
    r := app_private.game_link_record(batch, 1000, t0 + interval '8 day');
    IF (r->>'demoted')::int <> 3 THEN RAISE EXCEPTION 'under the cap should demote: %', r; END IF;

    -- Lô đáng ngờ: 20 game, 15 chết → không đếm lần chết nào.
    batch := (SELECT jsonb_agg(jsonb_build_object('slug', 'q' || g, 'url', 'https://z.test/' || g,
                                                   'result', CASE WHEN g <= 15 THEN 'DEAD' ELSE 'OK' END, 'error', 'timeout'))
              FROM generate_series(1, 20) g);
    r := app_private.game_link_record(batch, 1000, t0 + interval '9 day');
    IF r->>'note' <> 'suspect_batch' THEN RAISE EXCEPTION 'suspect batch not flagged: %', r; END IF;
    IF EXISTS (SELECT 1 FROM "GameLinkHealth" WHERE "gameSlug" LIKE 'q%' AND ("consecutiveFailures" <> 0 OR "lastResult" = 'DEAD')) THEN
        RAISE EXCEPTION 'suspect batch counted failures';
    END IF;

    -- RLS bật, client không đọc được.
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'GameLinkHealth') OR NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'GameLinkCheckRun') THEN
        RAISE EXCEPTION 'RLS off';
    END IF;
    IF has_table_privilege('anon', '"GameLinkHealth"', 'SELECT') OR has_table_privilege('authenticated', '"GameLinkCheckRun"', 'SELECT') THEN
        RAISE EXCEPTION 'client roles can read link health';
    END IF;
END $$;
