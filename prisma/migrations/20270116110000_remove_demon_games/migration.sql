-- Owner decision of 19/12/2026 (docs/quy-tac/02-noi-dung-an-toan.md A8): demons
-- are a supernatural theme too. The two catalogue games built around them go
-- for good. The code drops the same games (LORE_REMOVED_IDS in
-- src/data/playcombo.ts); tools/catalog/block.mjs keeps new ones out.
UPDATE "GameCuration"
SET "shelf" = 'REMOVED', "hiddenReason" = 'Gỡ hẳn: chủ đề ma quỷ, siêu nhiên', "updatedAt" = now()
WHERE "gameSlug" IN ('ninja-hero-cats', 'jump-into-the-hell-inferno-leap');

UPDATE "PlayerGameStat" s
SET "pinned" = false
FROM "GameCuration" g
WHERE s."gameSlug" = g."gameSlug" AND s."pinned" AND g."hiddenReason" = 'Gỡ hẳn: chủ đề ma quỷ, siêu nhiên';
