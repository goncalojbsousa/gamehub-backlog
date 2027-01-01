-- Điểm công sức (docs/nghiep-vu/163 mục 7): bảng mốc đã cấp và món đã đổi, một migration cho cả tính năng.
--
-- "EffortPointAward"  một dòng cho một người và một mốc. Mốc chỉ cho điểm một lần (khoá chính).
--                     awardedAt dùng để tính trần 30 điểm mỗi ngày (UTC).
-- "ItemRedemption"    một dòng cho một người và một món đổi bằng điểm. Đổi xong giữ mãi, không hoàn lại.
--                     points ghi lại giá lúc đổi.
--
-- Số dư = tổng EffortPointAward trừ tổng ItemRedemption. Không có cột số dư để không lệch.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "EffortPointAward" (
    "userId"       UUID        NOT NULL,
    "milestoneKey" VARCHAR(40) NOT NULL,
    "points"       INTEGER     NOT NULL,
    "awardedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "EffortPointAward_pkey" PRIMARY KEY ("userId", "milestoneKey"),
    CONSTRAINT "EffortPointAward_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "EffortPointAward_points_check" CHECK ("points" BETWEEN 1 AND 100),
    CONSTRAINT "EffortPointAward_key_check" CHECK ("milestoneKey" ~ '^[a-z0-9-]+$')
);
CREATE INDEX "idx_effort_point_award_day" ON "EffortPointAward" ("userId", "awardedAt");

CREATE TABLE "ItemRedemption" (
    "userId"     UUID        NOT NULL,
    "itemId"     VARCHAR(40) NOT NULL,
    "points"     INTEGER     NOT NULL,
    "redeemedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "ItemRedemption_pkey" PRIMARY KEY ("userId", "itemId"),
    CONSTRAINT "ItemRedemption_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemRedemption_points_check" CHECK ("points" BETWEEN 1 AND 100),
    CONSTRAINT "ItemRedemption_id_check" CHECK ("itemId" ~ '^[a-z0-9-]+$')
);

ALTER TABLE "EffortPointAward" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ItemRedemption" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "EffortPointAward", "ItemRedemption" FROM anon, authenticated';
    END IF;
END $$;
