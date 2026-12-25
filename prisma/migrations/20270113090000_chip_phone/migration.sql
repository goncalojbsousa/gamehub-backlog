-- Điện thoại của Chíp (docs/nghiep-vu/31-dien-thoai-cua-chip.md): mỗi ngày Chíp hỏi một câu có
-- hai lựa chọn (sở thích, không có đúng sai). Bảng này chỉ để hiện "x% phi hành gia chọn giống cậu".
--
-- Một người chơi trả lời mỗi ngày một lần và không sửa được (như tin nhắn đã gửi). Không lưu chữ,
-- chỉ lưu số ngày và một chữ cái. "createdAt" do database đặt. Xoá người chơi thì xoá luôn câu trả lời.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không cấp quyền cho anon, authenticated.

CREATE TABLE "ChipChoice" (
    "playerId"  UUID         NOT NULL,
    "day"       SMALLINT     NOT NULL,
    "choice"    CHAR(1)      NOT NULL,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "ChipChoice_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "ChipChoice_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChipChoice_day_check" CHECK ("day" BETWEEN 1 AND 99),
    CONSTRAINT "ChipChoice_choice_check" CHECK ("choice" IN ('a', 'b'))
);
CREATE INDEX "idx_chip_choice_day" ON "ChipChoice" ("day", "choice");

-- Thêm: đồng hồ của database. Sửa: không được (câu trả lời là cuối cùng).
CREATE FUNCTION app_private.chip_choice_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'chip_choice.final' USING ERRCODE = 'P0001';
    END IF;
    NEW."createdAt" := now();
    RETURN NEW;
END $$;
CREATE TRIGGER "chip_choice_guard" BEFORE INSERT OR UPDATE ON "ChipChoice" FOR EACH ROW EXECUTE FUNCTION app_private.chip_choice_guard();

ALTER TABLE "ChipChoice" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.chip_choice_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ChipChoice" FROM anon, authenticated';
    END IF;
END $$;
