-- Nút "Quan tâm" ở /plus (docs/nghiep-vu/161 mục 12), chủ dự án 1/1/2027.
--
-- "ItemInterest"  một dòng cho một người lớn quan tâm một món. Không thu tiền, không có hạn chót,
--                 không đếm số người theo từng món trên trang. Người dùng tự bỏ được (xoá dòng).
--                 Người xoá tài khoản thì dòng cũng mất.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "ItemInterest" (
    "userId"    UUID        NOT NULL,
    "itemId"    VARCHAR(40) NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "ItemInterest_pkey" PRIMARY KEY ("userId", "itemId"),
    CONSTRAINT "ItemInterest_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemInterest_id_check" CHECK ("itemId" ~ '^[a-z0-9-]+$')
);
CREATE INDEX "idx_item_interest_item" ON "ItemInterest" ("itemId");

ALTER TABLE "ItemInterest" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ItemInterest" FROM anon, authenticated';
    END IF;
END $$;
