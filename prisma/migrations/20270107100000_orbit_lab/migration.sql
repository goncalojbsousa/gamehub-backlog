-- Phòng thí nghiệm quỹ đạo (docs/nghiep-vu/27-phong-thi-nghiem-quy-dao.md).
-- Khoa học thật: Newton, Poincaré, phần tử quỹ đạo NASA JPL, thời gian ánh sáng đi. Phòng thí nghiệm
-- mở cả năm; từ 03 đến 10/01/2027 (giờ Việt Nam, chương 3 "Theo ngôi sao · 03/01" của "Mùa Giáng Sinh") hai
-- việc nhẹ cho huy hiệu "Nhà quỹ đạo". Không phí, không giải thưởng vật chất, không may rủi, không cược.
--
-- 1. "OrbitLabRun": one lab run the player finished (any outcome). The server works the outcome out
--    again itself from the starting bodies (src/lib/astro/three-body.ts); "createdAt" is always the
--    database clock. Never changed after. At most 200 a day per player.
-- 2. "OrbitLabStep": the two badge steps, LAB (a run) and LIGHT (looked up how long light takes).
--    Accepted only within app_private.orbit_lab_window() by the DATABASE clock; LAB needs a run
--    in the window. The badge is counted from these rows, never stored as a flag. Never changed after.
-- 3. "ShareLink"."kind" gains 'ORBIT': the card of an orbit the player made; "score" names the
--    "OrbitLabRun" row. The kind list is read from the constraint in place and 'ORBIT' added to it,
--    so this and any other migration that adds a kind can be applied in either order.
--
-- Read and written only by the server; RLS on, nothing granted. No table or column is dropped.

CREATE FUNCTION app_private.orbit_lab_window() RETURNS tstzrange
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT tstzrange('2027-01-03 00:00:00+07'::timestamptz, '2027-01-11 00:00:00+07'::timestamptz, '[)')
$$;

CREATE TABLE "OrbitLabRun" (
    "id"        BIGSERIAL        NOT NULL,
    "playerId"  UUID             NOT NULL,
    "preset"    VARCHAR(16)      NOT NULL,
    "bodies"    JSONB            NOT NULL,
    "outcome"   VARCHAR(10)      NOT NULL,
    "simTime"   DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMPTZ      NOT NULL DEFAULT now(),
    CONSTRAINT "OrbitLabRun_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "OrbitLabRun_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrbitLabRun_preset_check" CHECK ("preset" IN ('sun-earth-moon', 'alpha-centauri', 'figure-eight')),
    CONSTRAINT "OrbitLabRun_outcome_check" CHECK ("outcome" IN ('stable', 'escape', 'collision', 'stopped')),
    CONSTRAINT "OrbitLabRun_bodies_check" CHECK (jsonb_typeof("bodies") = 'array' AND jsonb_array_length("bodies") = 3 AND octet_length("bodies"::text) <= 2000),
    CONSTRAINT "OrbitLabRun_time_check" CHECK ("simTime" >= 0 AND "simTime" < 1e7)
);
CREATE INDEX "idx_orbit_lab_run_player" ON "OrbitLabRun" ("playerId", "createdAt" DESC);

CREATE TABLE "OrbitLabStep" (
    "playerId" UUID        NOT NULL,
    "step"     VARCHAR(6)  NOT NULL,
    "doneAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "OrbitLabStep_pkey" PRIMARY KEY ("playerId", "step"),
    CONSTRAINT "OrbitLabStep_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrbitLabStep_step_check" CHECK ("step" IN ('LAB', 'LIGHT'))
);

-- A run: the database clock, a daily cap, never changed after.
CREATE FUNCTION app_private.orbit_lab_run_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'orbit_lab_run.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."createdAt" := now();
    IF (SELECT count(*) FROM public."OrbitLabRun" r
         WHERE r."playerId" = NEW."playerId" AND r."createdAt" > now() - interval '1 day') >= 200 THEN
        RAISE EXCEPTION 'orbit_lab_run.limit' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "orbit_lab_run_guard" BEFORE INSERT OR UPDATE ON "OrbitLabRun" FOR EACH ROW EXECUTE FUNCTION app_private.orbit_lab_run_guard();

-- A step: only within the window (database clock), LAB with its run; never changed after.
CREATE FUNCTION app_private.orbit_lab_step_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    w tstzrange := app_private.orbit_lab_window();
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'orbit_lab_step.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."doneAt" := now();
    IF NOT (now() <@ w) THEN
        RAISE EXCEPTION 'orbit_lab_step.window' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."step" = 'LAB' AND NOT EXISTS (
        SELECT 1 FROM public."OrbitLabRun" r WHERE r."playerId" = NEW."playerId" AND r."createdAt" <@ w
    ) THEN
        RAISE EXCEPTION 'orbit_lab_step.no_run' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "orbit_lab_step_guard" BEFORE INSERT OR UPDATE ON "OrbitLabStep" FOR EACH ROW EXECUTE FUNCTION app_private.orbit_lab_step_guard();

ALTER TABLE "OrbitLabRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrbitLabStep" ENABLE ROW LEVEL SECURITY;

-- Add 'ORBIT' to whatever kinds the constraint already allows (never a fixed list: a kind another
-- migration adds must survive whichever is applied first).
DO $$
DECLARE
    v_def text;
    v_kinds text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_kind_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_kinds FROM regexp_matches(COALESCE(v_def, ''), '''([A-Z_]+)''', 'g') AS m;
    v_kinds := COALESCE(v_kinds, ARRAY['GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO']);
    IF NOT ('ORBIT' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'ORBIT'::text;
    END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_orbit_check" CHECK ("kind" <> 'ORBIT' OR ("score" IS NOT NULL AND "score" > 0 AND "gameSlug" IS NULL));

REVOKE ALL ON FUNCTION app_private.orbit_lab_window() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.orbit_lab_run_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.orbit_lab_step_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "OrbitLabRun", "OrbitLabStep" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "OrbitLabRun_id_seq" FROM anon, authenticated';
    END IF;
END $$;
