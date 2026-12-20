-- G6 · Studio không còn ai quản lý (docs/nghiep-vu/56-xem-truoc-va-studio-khong-nguoi-quan-ly.md,
-- docs/nghiep-vu/53-ra-soat-studio-gay-quy-launchpad.md mục N19). Chủ dự án chọn phương án (b).
--
-- Trước đây: người quản lý cuối cùng xoá tài khoản thì studio còn 0 thành viên mà vẫn ACTIVE,
-- game vẫn trên kệ, không ai trả lời người chơi hay khiếu nại.
--
-- 1. Studio có thêm lý do và thời điểm tạm ngưng: "suspendedReason" là NO_OWNER (không còn người
--    quản lý, do trigger đặt) hoặc ADMIN (đội Game9K tạm ngưng). ACTIVE thì cả hai trống.
--    Studio đang SUSPENDED từ trước được ghi là ADMIN.
-- 2. Cuối giao dịch, nếu một studio ACTIVE không còn thành viên OWNER nào (thường là vì không còn
--    thành viên nào), studio chuyển sang SUSPENDED / NO_OWNER. Kiểm ở cuối giao dịch nên chuyển
--    quyền rồi rời đi trong cùng một giao dịch không bị tạm ngưng nhầm. Xoá hẳn studio thì bỏ qua.
-- 3. Studio ACTIVE đang không có OWNER (từ trước migration này) cũng chuyển sang NO_OWNER.
--
-- Không xoá dữ liệu nào: game, bài nộp, tờ khai, số liệu giữ nguyên. Game rời kệ vì app chỉ hiện
-- game của studio ACTIVE (src/lib/catalog/studio.ts); admin khôi phục thì game quay lại.
-- Hàm trong app_private, SECURITY DEFINER, search_path rỗng, thu hồi EXECUTE của PUBLIC.

ALTER TABLE public."Studio"
    ADD COLUMN IF NOT EXISTS "suspendedReason" VARCHAR(10),
    ADD COLUMN IF NOT EXISTS "suspendedAt" TIMESTAMPTZ;

UPDATE public."Studio"
   SET "suspendedReason" = 'ADMIN', "suspendedAt" = COALESCE("suspendedAt", now())
 WHERE "status" = 'SUSPENDED' AND "suspendedReason" IS NULL;

ALTER TABLE public."Studio" DROP CONSTRAINT IF EXISTS "Studio_suspended_check";
ALTER TABLE public."Studio" ADD CONSTRAINT "Studio_suspended_check" CHECK (
    ("status" = 'ACTIVE' AND "suspendedReason" IS NULL AND "suspendedAt" IS NULL)
    OR ("status" = 'SUSPENDED' AND "suspendedReason" IN ('NO_OWNER', 'ADMIN') AND "suspendedAt" IS NOT NULL)
);

CREATE OR REPLACE FUNCTION app_private.studio_suspend_without_owner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE public."Studio" s
       SET "status" = 'SUSPENDED', "suspendedReason" = 'NO_OWNER', "suspendedAt" = now()
     WHERE s."id" = OLD."studioId"
       AND s."status" = 'ACTIVE'
       AND NOT EXISTS (
           SELECT 1 FROM public."StudioMember" m
            WHERE m."studioId" = OLD."studioId" AND m."role" = 'OWNER'
       );
    RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION app_private.studio_suspend_without_owner() FROM PUBLIC;

DROP TRIGGER IF EXISTS "StudioMember_suspend_without_owner" ON public."StudioMember";
CREATE CONSTRAINT TRIGGER "StudioMember_suspend_without_owner"
    AFTER DELETE OR UPDATE OF "role", "studioId" ON public."StudioMember"
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION app_private.studio_suspend_without_owner();

UPDATE public."Studio" s
   SET "status" = 'SUSPENDED', "suspendedReason" = 'NO_OWNER', "suspendedAt" = now()
 WHERE s."status" = 'ACTIVE'
   AND NOT EXISTS (SELECT 1 FROM public."StudioMember" m WHERE m."studioId" = s."id" AND m."role" = 'OWNER');
