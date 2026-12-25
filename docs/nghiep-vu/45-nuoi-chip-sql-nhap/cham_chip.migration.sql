-- Chạm Chip (docs/nghiep-vu/45-nuoi-chip.md, mục 14). BẢN NHÁP, chưa duyệt, chưa áp.
-- 1. "ShareLink"."kind" thêm 'CHIPMEET': mã QR "Chip của tôi", sống tối đa 10 phút, dùng một lần.
-- 2. "ShareLink"."kind" thêm 'CHIPTAG': link Chip ghi vào thẻ NFC dán ốp lưng; không hết hạn, xoá dòng là thu hồi.
-- 3. "ShareLink"."channel" thêm 'nfc'.
-- Không lưu vị trí, không lưu người quét: lần gặp ghi bằng "TrackEvent" name 'chip_meet' do máy chủ viết.
DO $$
DECLARE
    v_def text;
    v_kinds text[];
BEGIN
    SELECT pg_get_constraintdef(c.oid) INTO v_def
      FROM pg_constraint c
     WHERE c.conname = 'ShareLink_kind_check' AND c.conrelid = 'public."ShareLink"'::regclass;
    SELECT array_agg(DISTINCT m[1]) INTO v_kinds FROM regexp_matches(COALESCE(v_def, ''), '''([A-Z_]+)''', 'g') AS m;
    v_kinds := COALESCE(v_kinds, ARRAY['GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO','ORBIT']);
    IF NOT ('CHIPMEET' = ANY (v_kinds)) THEN v_kinds := v_kinds || 'CHIPMEET'::text; END IF;
    IF NOT ('CHIPTAG' = ANY (v_kinds)) THEN v_kinds := v_kinds || 'CHIPTAG'::text; END IF;
    IF v_def IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public."ShareLink" DROP CONSTRAINT "ShareLink_kind_check"';
    END IF;
    EXECUTE format('ALTER TABLE public."ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN (%s))',
                   (SELECT string_agg(quote_literal(k), ',' ORDER BY k) FROM unnest(v_kinds) AS k));
END $$;

ALTER TABLE "ShareLink" DROP CONSTRAINT IF EXISTS "ShareLink_channel_check";
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_channel_check"
    CHECK ("channel" IN ('zalo','messenger','facebook','tiktok','copy','native','qr','nfc'));

ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_chipmeet_check" CHECK (
    "kind" <> 'CHIPMEET' OR (
        "channel" = 'qr' AND "gameSlug" IS NULL AND "score" IS NULL
        AND "expiresAt" IS NOT NULL AND "expiresAt" <= "createdAt" + interval '10 minutes'
        AND "openCount" <= 1
    ));
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_chiptag_check" CHECK (
    "kind" <> 'CHIPTAG' OR ("channel" = 'nfc' AND "gameSlug" IS NULL AND "score" IS NULL AND "expiresAt" IS NULL)
);
-- Mỗi người tối đa 2 thẻ NFC đang dùng (một ốp lưng, một dự phòng).
CREATE UNIQUE INDEX IF NOT EXISTS "idx_share_link_chiptag_slot"
    ON "ShareLink" ("creatorPlayerId", "code") WHERE "kind" = 'CHIPTAG';
