-- Chủ dự án duyệt gỡ 23/12/2026 (báo cáo docs/bao-cao/test-logic-2026-12-23.md, V-17): chín game
-- ngoài danh sách tuyển chọn, còn mở được bằng link thẳng. Code bỏ cùng các mã này
-- (REMOVED_GAME_IDS, LORE_REMOVED_IDS trong src/data/playcombo.ts); tools/catalog/block.mjs chặn game mới cùng loại.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "hiddenReason", "updatedAt")
SELECT v.slug, 'REMOVED', v.reason, now()
  FROM (VALUES
    -- Luật A1, A2: vòng quay, rút thưởng, úp cốc.
    ('crazy-stickman-escape',      'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('scrap-arms-neo',             'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('midway-malarkey',            'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    ('guessthecup',                'Gỡ hẳn: vòng quay, rút thưởng may rủi'),
    -- Luật A8: ma quỷ.
    ('dream-kids-monster-blaster', 'Gỡ hẳn: có ma quỷ'),
    ('kinja-run-on-the-wall',      'Gỡ hẳn: có ma quỷ'),
    ('doodle-cats',                'Gỡ hẳn: có ma quỷ'),
    ('unbroken-soul',              'Gỡ hẳn: có ma quỷ'),
    ('3svc928ww',                  'Gỡ hẳn: có ma quỷ')
  ) AS v(slug, reason)
ON CONFLICT ("gameSlug") DO UPDATE
   SET "shelf" = 'REMOVED', "hiddenReason" = EXCLUDED."hiddenReason", "updatedAt" = now();

-- Bỏ ghim của người chơi, như các lần gỡ trước. Lượt chơi và kỷ lục giữ nguyên.
UPDATE "PlayerGameStat" s
   SET "pinned" = false
  FROM "GameCuration" g
 WHERE s."gameSlug" = g."gameSlug" AND s."pinned"
   AND g."hiddenReason" IN ('Gỡ hẳn: vòng quay, rút thưởng may rủi', 'Gỡ hẳn: có ma quỷ');
