-- Công tắc hiện/tắt báo giá vật phẩm ở /admin/prices (docs/nghiep-vu/161 mục 12), chủ dự án 31/12/2026.
--
-- "ItemPriceDisplay"  một dòng một công tắc: "all" là công tắc chung (mặc định tắt), các dòng khác là mã món.
--                     Món chưa có dòng thì theo công tắc chung. Không lưu giá: giá nằm trong mã.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "ItemPriceDisplay" (
    "id"          VARCHAR(40) NOT NULL,
    "visible"     BOOLEAN     NOT NULL DEFAULT false,
    "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedById" UUID,
    CONSTRAINT "ItemPriceDisplay_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ItemPriceDisplay_admin_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ItemPriceDisplay_id_check" CHECK ("id" ~ '^[a-z0-9-]+$')
);
CREATE INDEX "idx_item_price_display_admin" ON "ItemPriceDisplay" ("updatedById");

INSERT INTO "ItemPriceDisplay" ("id", "visible") VALUES ('all', false);

ALTER TABLE "ItemPriceDisplay" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ItemPriceDisplay" FROM anon, authenticated';
    END IF;
END $$;
