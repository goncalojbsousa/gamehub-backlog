-- Bưu thiếp của Chip (docs/nghiep-vu/129-buu-thiep-cua-chip.md, mục 4.3). BẢN NHÁP, chưa duyệt, chưa áp.
-- "ShareLink"."kind" thêm 'POSTCARD': thẻ chia sẻ một bưu thiếp. "score" là số thứ tự cố định của bưu thiếp
-- (1 = ha-long-bay …), như JOURNEY, ASTRO, ORBIT và IDEA. Máy chủ kiểm bưu thiếp đã mở trước khi ghi.
-- Không có bảng mới, không có cột mới: bưu thiếp đã mở được tính lại từ số liệu có sẵn.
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
    IF NOT ('POSTCARD' = ANY (v_kinds)) THEN
        v_kinds := v_kinds || 'POSTCARD'::text;
    END IF;
    EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_postcard_check"
    CHECK ("kind" <> 'POSTCARD' OR ("score" IS NOT NULL AND "score" BETWEEN 1 AND 999 AND "gameSlug" IS NULL));
