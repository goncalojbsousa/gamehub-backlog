-- Owner decision of 16/12/2026: mahjong is seen as gambling, so every mahjong
-- game goes for good. The list is what the publisher files under mahjong, the
-- games named after it and the two that show its tiles. The code drops the same
-- games from the catalogue (category 'mahjong' in REMOVED_CATEGORIES).
UPDATE "GameCuration" g
SET "shelf" = 'REMOVED', "hiddenReason" = 'Gỡ hẳn: game mạt chược', "updatedAt" = now()
FROM (
  SELECT unnest(ARRAY[
    'african-savannah', 'alchemist-symbols', 'alphabetmahj', 'animal-cubes', 'animal-kingdom-mahjong',
    'animals-connect-3', 'birds-kyodai', 'black-and-white-dimensions', 'bug-connect', 'bugs-kyodai',
    'butterfly-kyodai', 'candy-connect', 'cartoonmahjo', 'chinesedrago', 'chouchou-kyodai', 'christmas-connect',
    'christmas-dimensions', 'connect-dimensions', 'connect-fish', 'connect-the-blocks', 'crittermahjo',
    'cube-zoobies', 'daily-mahjongg', 'dark-mahjong-connect', 'delicious-duos', 'diamond-mahjong',
    'discover-ancient-rome', 'discover-egypt', 'draculi', 'dream-pet-connect', 'dream-pet-dimensions',
    'easter-mahjongg', 'easter-pile', 'enchantedmah', 'endless-dimensions', 'feed-the-animals', 'feed-the-parrot',
    'flower-dimensions', 'flower-mahjong-connect', 'free-aliens', 'halloween-connect', 'halloween-grabbers',
    'halloween-tiles-mahjong', 'happy-connect', 'hats-mahjong-connect', 'hex-connect', 'hex-link-christmas',
    'hexjong-cats', 'japanjong', 'jewel-mahjongg', 'jolly-jong-2', 'jolly-jong-2-5', 'jolly-jong-blitz',
    'jolly-jong-blitz-2', 'jolly-jong-connect', 'jolly-jong-journey', 'jolly-jong-one', 'jolly-jong-sands-of-egypt',
    'jungle-connect', 'jungle-link', 'kidsmahjongc', 'kings-and-knights', 'letter-dimensions', 'love-mahjong',
    'magicmahjong', 'mah-domino', 'mah-jong-connect-i', 'mah-jong-connect-ii', 'mahjong-at-home-scandinavian-edition',
    'mahjong-cafe', 'mahjong-chain', 'mahjong-connect-classic', 'mahjong-connect-fish-world',
    'mahjong-connect-jungle', 'mahjong-connect-merge', 'mahjong-deluxe', 'mahjong-fruit-3d', 'mahjong-garden',
    'mahjong-seasons', 'mahjong-tower', 'mahjong-tower-hd', 'mahjongconne', 'mahjongg', 'mahjongg-3-dimensions',
    'mahjongg-china', 'mahjongg-dimensions-3d', 'mahjongg-journey', 'mahjongg-pyramids', 'mahjongg-titans',
    'mahjongmaste', 'mahjongpeng', 'mahjongpuzzl', 'mahjonsorting', 'majong', 'marine-mahjong', 'match-3d',
    'monkey-connect', 'monsterjong', 'moving-tiles', 'mystical-forest', 'neonjong-3d', 'newmahjong20', 'nikakudori',
    'olko', 'olko-2', 'onet-mahjong-connect', 'opposites-attract', 'pet-link', 'pet-mahjongg', 'pile-of-tiles',
    'pile-of-tiles-connect', 'pirates-mahjong', 'rune-mahjongg', 'shanghai-dynasty', 'shisen-sho', 'space-cubes',
    'spooky-dimensions', 'spring-grabbers', 'steamjong', 'summertriple', 'sweettriplem', 'time-connect',
    'travelmahjon', 'triple-connect', 'triple-dimensions-ice-age', 'undead-mahjong', 'valentine-link', 'viking-tiles',
    'winter-mahjong'
  ]) AS slug
) r
WHERE g."gameSlug" = r.slug;

UPDATE "PlayerGameStat" s
SET "pinned" = false
FROM "GameCuration" g
WHERE s."gameSlug" = g."gameSlug" AND s."pinned" AND g."hiddenReason" = 'Gỡ hẳn: game mạt chược';

-- The days that had a mahjong game get another one that was opened and checked.
-- The goal stays. A day an admin has changed is kept, and so is 16/12 once it is over.
UPDATE "DailyChallenge" d
SET "gameSlug" = r.new_slug, "skill" = r.skill
FROM (VALUES
    (DATE '2026-12-16', 'chinesedrago',           'memory-emoji',            'MEMORY'),
    (DATE '2026-12-18', 'christmas-connect',      'christmas-matching-game', 'LOGIC'),  -- Giáng Sinh 2026
    (DATE '2026-12-26', 'winter-mahjong',         'winter-blast',            'LOGIC'),
    (DATE '2026-12-29', 'hex-link-christmas',     'jewel-christmas-story',   'LOGIC'),
    (DATE '2027-01-30', 'chinesedrago',           'ohfwxrvdv',               'LOGIC'),  -- Tết 2027: xếp hình rồng nước
    (DATE '2027-02-02', 'mahjong-seasons',        'flower-collection',       'LOGIC'),
    (DATE '2027-02-05', 'mahjong-fruit-3d',       'fruits-master',           'LOGIC'),  -- mâm ngũ quả
    (DATE '2027-02-09', 'flower-mahjong-connect', 'good-flower-master',      'LOGIC')
) AS r(day, old_slug, new_slug, skill)
WHERE d."day" = r.day AND d."gameSlug" = r.old_slug
  AND (d."day" > DATE '2026-12-16' OR (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = DATE '2026-12-16');

-- Any other coming day drawn automatically before this ran: let it be drawn again.
DELETE FROM "DailyChallenge" d
USING "GameCuration" g
WHERE d."gameSlug" = g."gameSlug" AND g."hiddenReason" = 'Gỡ hẳn: game mạt chược'
  AND d."day" > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
