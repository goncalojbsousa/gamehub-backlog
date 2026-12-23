-- N-1 (chủ dự án duyệt 23/12/2026): username cũ do máy đặt từ email hoặc tên thật thành tên trung
-- tính `player-xxxxxxxx`, như tài khoản mới (src/lib/auth/public-username.ts). Chạy một lần.
--
-- Đổi khi username:
--   * không đúng mẫu người dùng tự đặt được (chữ, số, "_", "-"): cả địa chỉ email, hoặc rỗng;
--   * hoặc là tên hiển thị viết không dấu, có thể thêm số ở cuối ("nguyen-van-an", "nguyen-van-an12").
-- Không đổi username mà chính người đó đã tự đặt trong cài đặt (có dòng USERNAME_CHANGE).
-- Tên cũ không được ghi lại ở đâu. Địa chỉ /user/<tên cũ> không còn mở được: chuyển hướng sẽ cho
-- người biết email cũ tìm ra tài khoản.
DO $$
DECLARE
    v_user record;
    v_new  text;
BEGIN
    FOR v_user IN
        WITH plain AS (
            SELECT u."id", u."username",
                   trim(both '-' from regexp_replace(translate(lower(normalize(coalesce(u."name", ''), NFC)),
                       'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđäåçñöüëïîûÿø',
                       'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyydaacnoueiiuyo'),
                       '[^a-z0-9]+', '-', 'g')) AS from_name,
                   trim(both '-' from regexp_replace(lower(u."username"), '[^a-z0-9]+', '-', 'g')) AS plain_username
              FROM "User" u
             WHERE u."username" IS NOT NULL
        )
        SELECT p."id" FROM plain p
         WHERE p."username" !~ '^player-[a-z0-9]{8}$'
           AND (p."username" !~ '^[A-Za-z0-9_-]+$'
                OR (p.from_name <> '' AND left(p.plain_username, length(p.from_name)) = p.from_name
                    AND substr(p.plain_username, length(p.from_name) + 1) ~ '^[0-9]*$'
                    AND NOT EXISTS (SELECT 1 FROM "UserLog" l
                                     WHERE l."userId" = p."id" AND l."action" = 'USERNAME_CHANGE' AND l."newValue" = p."username")))
    LOOP
        LOOP
            v_new := 'player-' || left(replace(gen_random_uuid()::text, '-', ''), 8);
            EXIT WHEN NOT EXISTS (SELECT 1 FROM "User" x WHERE x."username" = v_new);
        END LOOP;
        UPDATE "User" SET "username" = v_new WHERE "id" = v_user."id";
    END LOOP;
END $$;
