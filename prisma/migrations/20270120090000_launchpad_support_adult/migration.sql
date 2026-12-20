-- Launchpad: chỉ người lớn đã khai năm sinh mới có mức ủng hộ hoặc đăng ký chơi thử sớm
-- (docs/nghiep-vu/08-launchpad.md; docs/nghiep-vu/53-ra-soat-studio-gay-quy-launchpad.md).
--
-- API /api/launchpad/rounds/{id}/support đã chặn, nhưng database chưa: một đường ghi khác
-- (công cụ quản trị, script, lỗi sau này) vẫn lưu được mức ủng hộ của người dưới 18. Và người
-- đã chọn mức rồi sửa năm sinh xuống dưới 18 vẫn giữ mức đó trong tổng studio thấy.
--
-- 1. Trước khi thêm/sửa RoundSupport có "amountVnd" > 0 hoặc "wantsTest": người đó phải có
--    năm sinh và đủ tuổi theo cách tính của app (src/lib/player/age.ts, isMinor): năm hiện tại
--    theo giờ Việt Nam trừ năm sinh phải lớn hơn 18. Dòng chỉ theo dõi (0, false) vẫn được.
-- 2. Khi năm sinh của một người đổi thành trống hoặc dưới 18: mọi mức ủng hộ và đăng ký chơi
--    thử của người đó về 0 / false (chỉ còn theo dõi).
--
-- Hàm SECURITY DEFINER, search_path rỗng, thu hồi EXECUTE của PUBLIC như các migration trước.
-- Chạy lại nhiều lần vẫn được.

CREATE OR REPLACE FUNCTION app_private.launchpad_is_adult(p_birth_year SMALLINT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
    SELECT p_birth_year IS NOT NULL
       AND EXTRACT(YEAR FROM (now() AT TIME ZONE 'Asia/Ho_Chi_Minh'))::INT - p_birth_year > 18;
$$;

CREATE OR REPLACE FUNCTION app_private.round_support_adult_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW."amountVnd" > 0 OR NEW."wantsTest" THEN
        IF NOT app_private.launchpad_is_adult((SELECT u."birthYear" FROM public."User" u WHERE u."id" = NEW."userId")) THEN
            RAISE EXCEPTION 'launchpad: only adults with a known birth year may pledge or ask to playtest'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "RoundSupport_adult_guard" ON public."RoundSupport";
CREATE TRIGGER "RoundSupport_adult_guard"
    BEFORE INSERT OR UPDATE OF "amountVnd", "wantsTest", "userId" ON public."RoundSupport"
    FOR EACH ROW EXECUTE FUNCTION app_private.round_support_adult_guard();

CREATE OR REPLACE FUNCTION app_private.round_support_birth_year_reset()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NOT app_private.launchpad_is_adult(NEW."birthYear") THEN
        UPDATE public."RoundSupport"
           SET "amountVnd" = 0, "wantsTest" = false
         WHERE "userId" = NEW."id" AND ("amountVnd" > 0 OR "wantsTest");
    END IF;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "User_birthYear_round_support_reset" ON public."User";
CREATE TRIGGER "User_birthYear_round_support_reset"
    AFTER UPDATE OF "birthYear" ON public."User"
    FOR EACH ROW
    WHEN (OLD."birthYear" IS DISTINCT FROM NEW."birthYear")
    EXECUTE FUNCTION app_private.round_support_birth_year_reset();

REVOKE ALL ON FUNCTION app_private.launchpad_is_adult(SMALLINT) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.round_support_adult_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.round_support_birth_year_reset() FROM PUBLIC;
