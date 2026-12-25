-- Catalogue check of 16/12/2026 (tools/catalog/check-live.mjs): eight games go.
--   · six no longer load (their publisher or host took them down);
--   · two carry ads that have no place next to children: a third-party frame
--     for "adult-puzzles.com" and an adult ad network with push prompts.
-- Two of them were scheduled in the Christmas event; their days get another
-- winter game that was opened and checked. The code drops the same slugs from the
-- catalogue (REMOVED_GAME_IDS).
UPDATE "GameCuration" g
SET "shelf" = 'REMOVED', "hiddenReason" = r.reason, "updatedAt" = now()
FROM (VALUES
    ('christmassno',   'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('hauntedhallo',   'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('hiddenobject-hidden-object-haunted-mansion-estate', 'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('gtamanmemory',   'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('wordle',         'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('zkljs434g',      'Gỡ: game không còn chạy (kiểm tra 16/12/2026)'),
    ('kids-and-snowman-dress-up', 'Gỡ: nhúng quảng cáo không hợp trẻ em (kiểm tra 16/12/2026)'),
    ('hunting-frog',   'Gỡ: nhúng quảng cáo không hợp trẻ em (kiểm tra 16/12/2026)')
) AS r(slug, reason)
WHERE g."gameSlug" = r.slug;

UPDATE "PlayerGameStat" s
SET "pinned" = false
FROM "GameCuration" g
WHERE s."gameSlug" = g."gameSlug" AND s."pinned" AND g."hiddenReason" LIKE 'Gỡ: % (kiểm tra 16/12/2026)';

-- Same goal. A day an admin has already given another game is kept.
UPDATE "DailyChallenge" SET "gameSlug" = 'rotate-puzzle-winter-fun', "skill" = 'LOGIC'
 WHERE "day" = '2026-12-22' AND "gameSlug" = 'kids-and-snowman-dress-up';
UPDATE "DailyChallenge" SET "gameSlug" = 'christmas-buster'
 WHERE "day" = '2026-12-24' AND "gameSlug" = 'christmassno';
