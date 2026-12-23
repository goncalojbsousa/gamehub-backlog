-- Bản lưu toàn cục của từng game (docs/nghiep-vu/100-ban-luu-toan-cuc.md, chủ dự án yêu cầu 23/12/2026): đổi máy hay
-- xoá dữ liệu trình duyệt thì vào lại game vẫn đúng màn, đúng level, đúng điểm đang có.
--
-- Mỗi người chơi, mỗi game một dòng, kèm MỘT bản trước đó để khôi phục.
--
-- "state"     khối dữ liệu kín của game, là chữ JSON tối đa 32 KB. Kiểu TEXT chứ không phải JSONB: trang trả lại
--             đúng từng byte cho đúng game đó, không bao giờ đọc hay hiện ra; JSONB đổi thứ tự khoá, phình số lớn
--             (1e300 thành 301 chữ số) và từ chối \u0000.
-- "progress"  mức tiến độ game tự khai, NULL khi game không khai. Chỉ dùng để chọn giữa hai bản khi hai máy lệch nhau.
-- "rev"       tên của bản lưu, máy đặt. "savedAt" là giờ lưu trên máy, không bao giờ ở tương lai.
-- "prev…"     bản thua khi hai máy lệch nhau, hoặc bản trước khi "Chơi lại từ đầu".
--
-- KHÔNG dùng bảng này để tính hạng: người chơi sửa được bản lưu. Hạng chỉ lấy từ "PlayEvent" (ROUND_END).
-- Chỉ người chơi có tài khoản mới có dòng ở đây; khách lưu trên máy, đăng nhập thì máy gộp rồi gửi lên.
-- Xoá tài khoản → xoá "Player" → xoá bản lưu (ON DELETE CASCADE).
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "PlayerGameSave" (
    "playerId"     UUID        NOT NULL,
    "gameSlug"     VARCHAR(64) NOT NULL,
    "rev"          UUID        NOT NULL,
    "state"        TEXT        NOT NULL,
    "progress"     INTEGER,
    "savedAt"      TIMESTAMPTZ NOT NULL,
    "prevRev"      UUID,
    "prevState"    TEXT,
    "prevProgress" INTEGER,
    "prevSavedAt"  TIMESTAMPTZ,
    "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Khoá chính bắt đầu bằng "playerId", nên cũng phục vụ khoá ngoại và việc đếm số game của một người.
    CONSTRAINT "PlayerGameSave_pkey" PRIMARY KEY ("playerId", "gameSlug"),
    CONSTRAINT "PlayerGameSave_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayerGameSave_slug_check" CHECK ("gameSlug" ~ '^[a-z0-9][a-z0-9-]*$'),
    CONSTRAINT "PlayerGameSave_state_check" CHECK (octet_length("state") <= 32768 AND octet_length("prevState") <= 32768),
    CONSTRAINT "PlayerGameSave_progress_check" CHECK ("progress" >= 0 AND "prevProgress" >= 0),
    CONSTRAINT "PlayerGameSave_prev_check" CHECK (
        ("prevRev" IS NULL) = ("prevState" IS NULL) AND ("prevRev" IS NULL) = ("prevSavedAt" IS NULL)
        AND ("prevRev" IS NOT NULL OR "prevProgress" IS NULL))
);

-- Ghi một bản lưu và trả về dòng đang giữ (có thể là bản của máy kia). Cùng luật với mergeSave() trong
-- src/lib/saves/rules.ts:
--   · p_base là bản người chơi đang chơi tiếp. Trùng bản đang giữ thì ghi đè; p_keep ("Chơi lại từ đầu") hoặc
--     mức tiến độ thấp hơn thì bản đang giữ chuyển sang "prev…".
--   · Không trùng tức là hai máy lệch nhau: giữ bản tiến xa hơn; không so được tiến độ thì giữ bản lưu sau.
--     Bản thua nằm ở "prev…".
--   · Gửi lại cùng một "rev" không đổi gì.
CREATE FUNCTION app_private.save_player_game(
    p_player UUID, p_slug TEXT, p_rev UUID, p_state TEXT, p_progress INTEGER, p_saved_at TIMESTAMPTZ, p_base UUID, p_keep BOOLEAN)
RETURNS SETOF public."PlayerGameSave" LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_max_games CONSTANT INTEGER := 300;
    v_at  TIMESTAMPTZ := least(p_saved_at, now());
    v_row public."PlayerGameSave"%ROWTYPE;
BEGIN
    -- FOR SHARE: người chơi đang được gộp hay xoá thì chờ, không ghi vào dòng sắp mất.
    PERFORM 1 FROM public."Player" WHERE "id" = p_player AND "status" = 'LINKED' FOR SHARE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'player_not_writable' USING ERRCODE = '42501';
    END IF;

    SELECT * INTO v_row FROM public."PlayerGameSave" s WHERE s."playerId" = p_player AND s."gameSlug" = p_slug FOR UPDATE;
    IF NOT FOUND THEN
        IF (SELECT count(*) FROM public."PlayerGameSave" s WHERE s."playerId" = p_player) >= v_max_games THEN
            RAISE EXCEPTION 'too_many_saves' USING ERRCODE = 'P0001';
        END IF;
        INSERT INTO public."PlayerGameSave" ("playerId", "gameSlug", "rev", "state", "progress", "savedAt")
        VALUES (p_player, p_slug, p_rev, p_state, p_progress, v_at)
        ON CONFLICT ("playerId", "gameSlug") DO NOTHING;
        -- Máy kia vừa tạo dòng cùng lúc thì khoá dòng đó rồi so như thường.
        SELECT * INTO v_row FROM public."PlayerGameSave" s WHERE s."playerId" = p_player AND s."gameSlug" = p_slug FOR UPDATE;
    END IF;

    IF v_row."rev" = p_rev OR v_row."prevRev" = p_rev THEN
        NULL; -- đã có
    ELSIF v_row."rev" = p_base THEN
        UPDATE public."PlayerGameSave" s
           SET "rev" = p_rev, "state" = p_state, "progress" = p_progress, "savedAt" = v_at, "updatedAt" = now(),
               ("prevRev", "prevState", "prevProgress", "prevSavedAt") = (
                   SELECT CASE WHEN k THEN s."rev" ELSE s."prevRev" END, CASE WHEN k THEN s."state" ELSE s."prevState" END,
                          CASE WHEN k THEN s."progress" ELSE s."prevProgress" END, CASE WHEN k THEN s."savedAt" ELSE s."prevSavedAt" END
                     FROM (SELECT p_keep OR coalesce(p_progress < s."progress", false) AS k) q)
         WHERE s."playerId" = p_player AND s."gameSlug" = p_slug;
    ELSIF v_row."state" = p_state THEN
        NULL; -- hai máy giống hệt nhau
    ELSIF (CASE WHEN p_progress <> v_row."progress" THEN p_progress > v_row."progress" ELSE v_at > v_row."savedAt" END) THEN
        UPDATE public."PlayerGameSave" s
           SET "rev" = p_rev, "state" = p_state, "progress" = p_progress, "savedAt" = v_at, "updatedAt" = now(),
               "prevRev" = s."rev", "prevState" = s."state", "prevProgress" = s."progress", "prevSavedAt" = s."savedAt"
         WHERE s."playerId" = p_player AND s."gameSlug" = p_slug;
    ELSE
        UPDATE public."PlayerGameSave" s
           SET "prevRev" = p_rev, "prevState" = p_state, "prevProgress" = p_progress, "prevSavedAt" = v_at, "updatedAt" = now()
         WHERE s."playerId" = p_player AND s."gameSlug" = p_slug;
    END IF;

    RETURN QUERY SELECT * FROM public."PlayerGameSave" s WHERE s."playerId" = p_player AND s."gameSlug" = p_slug;
END $$;

ALTER TABLE "PlayerGameSave" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.save_player_game(UUID, TEXT, UUID, TEXT, INTEGER, TIMESTAMPTZ, UUID, BOOLEAN) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "PlayerGameSave" FROM anon, authenticated';
    END IF;
END $$;
