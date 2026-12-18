-- Owner rule of 18/12/2026 (docs/quy-tac/02-noi-dung-an-toan.md A8): the site
-- does not mention aliens, UFOs or mysterious phenomena that were never
-- verified. Every catalogue game whose title or description names them goes
-- for good. The code drops the same games (REMOVED_GAME_IDS in
-- src/data/playcombo.ts); tools/catalog/block.mjs keeps new ones out.
UPDATE "GameCuration" g
SET "shelf" = 'REMOVED', "hiddenReason" = 'Gỡ hẳn: người ngoài hành tinh, chuyện kỳ bí', "updatedAt" = now()
FROM (
  SELECT unnest(ARRAY[
    '3x2udf8cc', '4mysb17o2', 'alien-blocks', 'alien-bouncing', 'alien-quarantine', 'alien-wreckage',
    'b9jxtgk05', 'coloring-book-games-for-kids', 'crazymoto', 'dark-sector-kids', 'fall-words', 'galala',
    'kingmoon', 'nightmare-2d-shooters', 'oduyi1f3h', 'space-bubbles-must-die', 'spot-the-ufo',
    'super-grotto-escape', 'ufo-run', 'y3xwbtryt', '1sqdhgh2v', '2g8thh0kb', '45swv56gi', '6jb3wxbej',
    'combo-galaxy', 'galaxy-wars', 'graffiti-time', 'intergalactic-battleship',
    'looking-for-aliens-collector-s-edition', 'magic-finger-3d', 'panda-commander-air-combat',
    'space-defender', 'space-fighter-2099', 'space-survivor', 'haunted-panic', 'astro-digger', 'astro-racing'
  ]) AS slug
) r
WHERE g."gameSlug" = r.slug;

UPDATE "PlayerGameStat" s
SET "pinned" = false
FROM "GameCuration" g
WHERE s."gameSlug" = g."gameSlug" AND s."pinned" AND g."hiddenReason" = 'Gỡ hẳn: người ngoài hành tinh, chuyện kỳ bí';
