-- Admin › Game tự làm: lưu kết quả duyệt năm cổng của từng game tự làm
-- (docs/quy-tac/05-studio-va-tuyen-chon-game.md, docs/nghiep-vu/21-game-tu-lam-dot-2.md).
--
-- Một dòng cho mỗi game đã được chấm. Chỉ máy chủ đọc và ghi (service role của Prisma):
-- RLS bật, không policy, không cấp quyền cho anon hay authenticated.
-- Xoá người quản trị thì updatedById thành NULL, dòng vẫn giữ.

CREATE TABLE "OwnGameReview" (
    "gameSlug"    VARCHAR(64)  NOT NULL,
    -- Cổng 1: điểm G 0–100. NULL = chưa chấm.
    "gScore"      SMALLINT,
    -- Cổng 5: ngày ra mắt (giờ Việt Nam). NULL = chưa ra mắt hoặc chưa nhập.
    "launchedOn"  DATE,
    -- Cổng 5: phân vị E 0–100. NULL = chưa chấm.
    "percentile"  SMALLINT,
    -- Cổng 5: đã sửa một lần sau lần chấm đầu.
    "fixedOnce"   BOOLEAN      NOT NULL DEFAULT false,
    -- Các mục đã tick ở cổng 2, 3, 4 (mã mục xem CHECK bên dưới).
    "checks"      TEXT[]       NOT NULL DEFAULT '{}',
    "updatedAt"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedById" UUID,

    CONSTRAINT "OwnGameReview_pkey" PRIMARY KEY ("gameSlug"),
    CONSTRAINT "OwnGameReview_slug_check" CHECK ("gameSlug" ~ '^[a-z0-9][a-z0-9-]*$'),
    CONSTRAINT "OwnGameReview_gScore_check" CHECK ("gScore" IS NULL OR "gScore" BETWEEN 0 AND 100),
    CONSTRAINT "OwnGameReview_percentile_check" CHECK ("percentile" IS NULL OR "percentile" BETWEEN 0 AND 100),
    CONSTRAINT "OwnGameReview_checks_check" CHECK ("checks" <@ ARRAY[
        'g2a', 'g2b', 'g2c',
        'g3a', 'g3b', 'g3c', 'g3d',
        'g4a', 'g4b', 'g4c', 'g4d'
    ]::TEXT[]),
    CONSTRAINT "OwnGameReview_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "idx_own_game_review_updated_by" ON "OwnGameReview"("updatedById");

ALTER TABLE "OwnGameReview" ENABLE ROW LEVEL SECURITY;
