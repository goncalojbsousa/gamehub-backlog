-- "Chip đố bạn" (tài liệu 144): số cộng chung của từng bộ câu đố — số lượt làm và tổng điểm.
-- Không có cột nào về người chơi.
CREATE TABLE "QuizStat" (
    "quizId" VARCHAR(64) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "points" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "QuizStat_pkey" PRIMARY KEY ("quizId"),
    -- Mỗi lượt được tối đa 3 điểm (3 câu một bộ).
    CONSTRAINT "QuizStat_range_check" CHECK ("attempts" >= 0 AND "points" >= 0 AND "points" <= "attempts" * 3)
);
ALTER TABLE "QuizStat" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "QuizStat" FROM anon, authenticated;
