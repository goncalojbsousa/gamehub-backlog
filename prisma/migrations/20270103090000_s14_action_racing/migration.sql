-- S14 (17/12/2026): 40 racing and action games without gore join the selection
-- (tools/catalog/editorial.mjs ACTION_RACING, src/data/selection.json). Shooting in them is at
-- spaceships, aircraft, aliens, robots, toy machines or targets: no gun aimed at a person. Every one gets a curation
-- row so playing it counts towards skills and the nightly job can score it. Shooters are 12+, as
-- in src/data/age-ratings.ts. Rows an admin already edited are never overwritten.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill")
SELECT v.slug, 'SHELF', v.age, v.primary_skill, v.secondary_skill
FROM (VALUES
    ('2g8thh0kb', '12+', 'REFLEX', NULL),
    ('45swv56gi', '12+', 'REFLEX', NULL),
    ('6jb3wxbej', '12+', 'REFLEX', NULL),
    ('72q3waxnf', '12+', 'REFLEX', NULL),
    ('aquapark-surfer-race', 'ALL', 'REFLEX', NULL),
    ('car-racing', 'ALL', 'REFLEX', NULL),
    ('car-rush-game', 'ALL', 'REFLEX', NULL),
    ('carmiss', 'ALL', 'REFLEX', NULL),
    ('combo-galaxy', '12+', 'REFLEX', NULL),
    ('drifting-mania', 'ALL', 'REFLEX', NULL),
    ('dual-control-racing', 'ALL', 'REFLEX', NULL),
    ('epic-race-game', 'ALL', 'REFLEX', NULL),
    ('ercg7yyvz', '12+', 'REFLEX', NULL),
    ('fight-bros', '12+', 'REFLEX', NULL),
    ('fighting-vehicles-arena', '12+', 'REFLEX', NULL),
    ('galaxy-wars', '12+', 'REFLEX', NULL),
    ('gt-formula-championship', 'ALL', 'REFLEX', NULL),
    ('highway-car-traffic-racer', 'ALL', 'REFLEX', NULL),
    ('hill-racing', 'ALL', 'REFLEX', NULL),
    ('kart-racer-vs', 'ALL', 'REFLEX', NULL),
    ('mini-car-racing', 'ALL', 'REFLEX', NULL),
    ('moto-bike-highway-racing-game', 'ALL', 'REFLEX', NULL),
    ('moto-fury', 'ALL', 'REFLEX', NULL),
    ('numberless', '12+', 'REFLEX', NULL),
    ('panda-commander-air-combat', '12+', 'REFLEX', NULL),
    ('rato-milton-extreme-ramp-stunts', 'ALL', 'REFLEX', NULL),
    ('retro-speed', 'ALL', 'REFLEX', NULL),
    ('road-dash-3d', 'ALL', 'REFLEX', NULL),
    ('rocket-action', 'ALL', 'REFLEX', NULL),
    ('space-defender', '12+', 'REFLEX', NULL),
    ('space-fighter-2099', '12+', 'REFLEX', NULL),
    ('space-survivor', '12+', 'REFLEX', NULL),
    ('sport-car-hexagon', 'ALL', 'REFLEX', NULL),
    ('stickman-space-fighter', '12+', 'REFLEX', NULL),
    ('super-bike-racing', 'ALL', 'REFLEX', NULL),
    ('super-suv-driving', 'ALL', 'REFLEX', NULL),
    ('tiny-archer', '12+', 'REFLEX', NULL),
    ('tiny-crash-fighters-pro', '12+', 'REFLEX', NULL),
    ('two-cars', 'ALL', 'REFLEX', NULL),
    ('xtrem-freestyle', 'ALL', 'REFLEX', NULL)
) AS v(slug, age, primary_skill, secondary_skill)
ON CONFLICT ("gameSlug") DO NOTHING;

-- Games of the earlier import that were on trial leave it, unless an admin has edited them.
UPDATE "GameCuration"
SET "shelf" = 'SHELF', "updatedAt" = now()
WHERE "shelf" = 'TRIAL' AND "updatedById" IS NULL AND "gameSlug" = ANY(ARRAY[
    '2g8thh0kb',
    '45swv56gi',
    '6jb3wxbej',
    '72q3waxnf',
    'aquapark-surfer-race',
    'car-racing',
    'car-rush-game',
    'carmiss',
    'combo-galaxy',
    'drifting-mania',
    'dual-control-racing',
    'epic-race-game',
    'ercg7yyvz',
    'fight-bros',
    'fighting-vehicles-arena',
    'galaxy-wars',
    'gt-formula-championship',
    'highway-car-traffic-racer',
    'hill-racing',
    'kart-racer-vs',
    'mini-car-racing',
    'moto-bike-highway-racing-game',
    'moto-fury',
    'numberless',
    'panda-commander-air-combat',
    'rato-milton-extreme-ramp-stunts',
    'retro-speed',
    'road-dash-3d',
    'rocket-action',
    'space-defender',
    'space-fighter-2099',
    'space-survivor',
    'sport-car-hexagon',
    'stickman-space-fighter',
    'super-bike-racing',
    'super-suv-driving',
    'tiny-archer',
    'tiny-crash-fighters-pro',
    'two-cars',
    'xtrem-freestyle'
]);

-- A shooter is never rated for all ages.
UPDATE "GameCuration"
SET "ageRating" = '12+', "updatedAt" = now()
WHERE "ageRating" = 'ALL' AND "updatedById" IS NULL AND "gameSlug" = ANY(ARRAY[
    '2g8thh0kb',
    '45swv56gi',
    '6jb3wxbej',
    '72q3waxnf',
    'combo-galaxy',
    'ercg7yyvz',
    'fight-bros',
    'fighting-vehicles-arena',
    'galaxy-wars',
    'numberless',
    'panda-commander-air-combat',
    'space-defender',
    'space-fighter-2099',
    'space-survivor',
    'stickman-space-fighter',
    'tiny-archer',
    'tiny-crash-fighters-pro'
]);
