-- V-20: tối đa 10 khoảnh khắc một người mỗi 24 giờ (tài liệu 48). Trigger đếm số dòng còn lại, mà job
-- mỗi giờ xoá ngay dòng đã thu hồi, nên gửi rồi thu hồi thì gửi được mãi. Nay dòng đã thu hồi cũng ở
-- lại tới khi đủ 24 giờ như mọi khoảnh khắc. Không ai đọc được nó: mọi câu đọc lọc "withdrawnAt" IS NULL.
CREATE OR REPLACE FUNCTION app_private.purge_moments(p_now timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
                               WHERE g."expiresAt" <= p_now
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
$function$;

REVOKE ALL ON FUNCTION app_private.purge_moments(timestamptz) FROM PUBLIC;
