-- Hộ chiếu Game9K (docs/nghiep-vu/136-ho-chieu-game9k.md), chủ dự án duyệt 24/12/2026.
--
-- 1. "GroupPassport": người chơi tự bấm đăng hộ chiếu của một năm vào nhóm bạn hoặc nhóm gia đình.
--    Chỉ giữ ai, nhóm nào, năm nào. Số liệu luôn tính lại từ bảng có sẵn, không lưu bản sao, không
--    lưu ảnh, không chữ tự do. Rời nhóm hay bị mời ra thì dòng tự mất (khoá ngoại tới thành viên).
-- 2. "ShareLink" thêm loại PASSPORT, "score" là năm (như RECAP). Thêm vào danh sách đang có, không
--    viết cứng: bưu thiếp của Chip (tài liệu 129) cũng sẽ thêm loại POSTCARD, áp trước hay sau đều được.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "GroupPassport" (
    "id"        UUID        NOT NULL DEFAULT gen_random_uuid(),
    "groupId"   UUID        NOT NULL,
    "playerId"  UUID        NOT NULL,
    "year"      SMALLINT    NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupPassport_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GroupPassport_member_fkey" FOREIGN KEY ("groupId", "playerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupPassport_year_check" CHECK ("year" BETWEEN 2026 AND 2100)
);
-- Mỗi người một hộ chiếu mỗi năm trong một nhóm: bấm đăng hai lần vẫn là một.
CREATE UNIQUE INDEX "GroupPassport_groupId_playerId_year_key" ON "GroupPassport" ("groupId", "playerId", "year");

ALTER TABLE "GroupPassport" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GroupPassport" FROM anon, authenticated';
    END IF;
END $$;

DO $$
DECLARE
    v_def text;
    v_kinds text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_kind_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_kinds FROM regexp_matches(COALESCE(v_def, ''), '''([A-Z_]+)''', 'g') AS m;
    IF v_kinds IS NULL THEN
        RAISE EXCEPTION 'ShareLink_kind_check not found';
    END IF;
    IF NOT ('PASSPORT' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'PASSPORT'::text;
    END IF;
    EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_passport_check" CHECK ("kind" <> 'PASSPORT' OR ("score" IS NOT NULL AND "score" BETWEEN 2026 AND 2100 AND "gameSlug" IS NULL));
