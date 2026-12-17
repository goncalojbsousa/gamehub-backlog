/** Decisions made one title at a time while reading the shortlist of tools/catalog/curate.mjs (16/12/2026). */

/** Titles about guns, crime or gore. Family site: these never reach the shelves. */
export const HARSH_TITLE = /\b(kill\w*|blood\w*|sniper|gangster|mafia|terroris\w*|murder\w*|crime|horror|zombies?|massacre|slaughter|assassin\w*|fps|shoot(?:er|ing|out)?|guns?|rifle|warfare|army|tanks?|soldier\w*|weapons?|prison|thief|robber\w*|steal\w*|beer|bar|drunk\w*|drug\w*|ragdoll)\b/i;

/** GamePix tags that mean the same, or play with strangers online. */
export const HARSH_TAGS = new Set(['sniper', 'gun', 'killing', 'blood', 'gangster', 'zombie', 'horror', 'scary', 'skibidi-toilet', 'war', 'first-person-shooter', 'card', 'casino', 'solitaire', 'mahjong', 'slots', 'io', 'multiplayer', 'brainrot', 'roblox', 'minecraft', 'among-us', 'fnaf', 'surgery']);

/** Harmless in spite of a word in the title. */
export const KEEP = new Set(['ragdoll-mega-dunk', 'penalty-shooters', 'bois-d-arc-bow-shooting', 'fruits-shooter-pop-master']);

/** Good numbers, wrong place: fights, horror, alcohol, betting games, or someone else's brand. By GamePix name. */
export const LEAVE_OUT = new Set([
    // Played online against strangers, says the description.
    'formula-car-racing-games-real', // Formula Car Racing Games Real
    'penalty-challenge-multiplayer', // Penalty Kick
    // The cover shows someone else's character, or something unfit for a family page.
    'cat-clicker', // Cat Clicker
    'super-willie-world', // Super Willie World
    'monster-go', // Monster Go
    'niko-adventure', // Niko Adventure
    'red-and-blue-stickman-rope', // Red and Blue Stickman Rope
    'battboy-adventure', // Battboy Adventure
    'sustainable', // Sustainable
    'lovely-virtual-cat', // Lovely Virtual Cat
    'asmr-pet-treatment', // ASMR Pet Treatment
    // Seen next to the others, plainly less finished.
    'stickman-party-parkour', // Stickman Party Parkour
    'jump-drop-shell', // Jump Drop Shell
    'canjump', // Canjump
    'dotto-botto', // Dotto Botto
    'a-mole-in-a-hole', // A Mole in a Hole
    'park-the-cars', // Park the Cars
    'puzzlebot', // Puzzlebot
    'wear-the-helmet', // Wear the Helmet
    'red-and-blue-cat', // Red and Blue Cat
    'bouncing-bug', // Bouncing Bug
    'swipy-basketball', // Swipy Basketball
    'rope-bowing-puzzle', // Rope Bowing Puzzle
    'drop-dunks', // Drop Dunks
    'shoe-race-1', // Shoe Race
    'makeover-run-1', // Makeover Run
    'wall-painter', // Wall Painter
    'sand-truck', // Sand Truck
    'tall-and-rush', // Tall and Rush
    // Title and description.
    'death-run', // Death Run
    'knife-smash', // Knife Smash
    'war-of-islands-mine-and-craft', // War of Islands Mine and Craft
    'road-madness', // Road Madness
    'dino-squad-battle-mission-1', // Dino Squad Battle Mission
    'heroes-inc', // Heroes Inc!
    'magikmon', // Magikmon
    'merge-battler', // Merge Battler
    'city-driver-destroy-car', // City Driver Destroy Car
    'spinning-oia-oia-cat-bricker', // Spinning Oia Oia Cat Bricker
    'spinning-cat-clicker', // Spinning Cat Clicker
    'aidol-k-pop-adventure', // Aidol K-pop Adventure
    'loaf-clicker', // Loaf Clicker
    'candy-clicker-2', // Candy Clicker 2
    'snail-clicker', // Snail Clicker
    'egg-clicker', // Egg Clicker
    'satisfying-ball-clicker', // Satisfying Ball Clicker
    'slime-clicker', // Slime Clicker
    'tarantula-clicker', // Tarantula Clicker
    'mantis-clicker', // Mantis Clicker
    'gem-clicker', // Gem Clicker
    'muscle-clicker-2', // Muscle Clicker 2
    'dop2-delete-part-in-love-story', // DOP2 Delete part in Love Story
    'turbo-dismounting', // Turbo Crash Test
    'car-crash-test', // Car Crash Test
    'downhill-car-ride-crash-test', // Downhill Car Ride Crash Test
    'bmg-crashday-2025', // BMG! CrashDay 2025
    'ludo-offline', // Ludo Offline
    'ludo-fever', // Ludo Fever
    'tic-tac-toe-mania', // Tic Tac Toe Mania
    'stickman-rescue-draw-2-save', // Stickman Rescue Draw 2 Save
    'ninja-samurai-runner-online', // Ninja Samurai Runner Online
    'stick-hero-tower-defense', // Stick Hero Tower Defense
    'crusher-clicker', // Power Crusher
    'color-blocks', // Color Blocks
    'jewel-blocks-quest', // Jewel Blocks Quest
    'candy-match-saga-2', // Candy Match Saga 2
    'candy-star-jelly-saga', // Candy Star Jelly Saga
    'jewel-legend', // Jewel Legend
    'emergency-dispatcher-911', // Emergency Dispatcher 911
    'save-the-baby-home-rush', // Save the Baby Home Rush
    '99-nights-in-the-forest', // 99 Nights in the Forest
    'amazing-sheriff', // Amazing Sheriff
    'baba-is-you', // Baba Is You
    'bff-stylish-off-shoulder-outfits', // Bff Stylish Off Shoulder Outfits
    'bodybuilder-karate-fighting', // Bodybuilder Karate Fighting
    'box-playground-punch-it', // Box Playground Punch It
    'build-a-queen-2025', // Build a Queen 2025
    'classic-backgammon', // Classic Backgammon
    'coloring-alphabet-lore', // Coloring Alphabet Lore
    'cute-pet-friends', // Cute Pet Friends
    'dark-strokes-hidden-object', // Dark Strokes: Sins of the Fathers
    'do-not-feed-the-monkeys', // Do Not Feed the Monkeys
    'domino-battle', // Domino Battle
    'drunken-boxing-2', // Drunken Boxing 2
    'dungeon-master-cult-craft', // Dungeon Master - Cult & Craft
    'endless-car-chase', // Endless Car Chase
    'evil-invader', // Evil Invader
    'face-breaker', // Face Breaker
    'falling-dummy', // Falling Dummy
    'foot-chinko', // Foot Chinko
    'galaxy-warriors', // Galaxy Warriors
    'getting-over-it', // Getting Over It
    'gladiators-merge-and-fight', // Gladiators Merge and Fight
    'gram-simulator', // Gram Simulator
    'grand-city-police-simulation', // Grand City Police Simulation
    'humans-playground-sandbox', // Humans Playground Sandbox
    'k-pop-stars-inspired-look', // K-Pop Stars Inspired Look
    'mech-monster-arena', // Mech Monster Arena
    'mechangelion-robot-fight', // Mechangelion Robot Fight
    'merge-dragons', // Merge Dragons
    'merge-grabber-race-to-2048', // Merge Grabber Race to 2048
    'money-rush', // Money Rush
    'moonshine-runners-samogonki', // Moonshine Runners Samogonki
    'openttd', // Transport Tycoon Deluxe - Open TTD
    'red-stickman-vs-monster-school-2', // Red Stickman vs Monster School 2
    'road-fury', // Road Fury
    'robot-police-iron-panther', // Robot Police Iron Panther
    'save-the-alphabet-lore', // Save the Alphabet lore
    'size-up', // Size Up: Giant Fighter Game
    'solar-smash', // Solar Smash
    'squad-tower', // Squad Tower
    'squid-puzzle', // Squid Puzzle
    'stick-rope-hero', // Stick Rope Hero
    'stickman-archero-fight', // Stickman Archero Fight
    'stickman-broken-bones-io', // Stickman Broken Bones io
    'stickman-epic', // Stickman Epic
    'stickman-fighter-epic-battle', // Stickman Fighter Epic Battle
    'stickman-fighter-mega-brawl', // Stickman Fighter Mega Brawl
    'stickman-fighting', // Stickman Fighting
    'stickman-mega-boss-battles', // Stickman Mega Boss Battles!
    'stickman-simulator-final-battle', // Stickman Simulator Final Battle
    'stickman-street-fighting', // Stickman Street Fighting 3D
    'stickman-warriors-1', // Stickman Warriors
    'telekinesis-battle-3d', // Telekinesis Attack
    'the-man-from-the-window', // The Man from the Window
    'the-superhero-league', // The Superhero League
    'two-cups', // Two Cups
    'unbroken-soul', // Unbroken Soul
    'undisputed-mma', // Undisputed MMA
    'wild-hunting-clash', // Wild Hunting Clash
    'woods-of-nevia-forest-survival', // Woods of Nevia: Forest Survival
    'your-silver-wife', // Your Silver Wife
]);

/** Classic brain games of HTMLGames, chosen by opening each one. Catalogue ids. */
export const HAND_PICKED = [
    'emoji-pairs',
    'fruit-flip',
    'pair-zoobies',
    'treasure-chests',
    'river-diamonds',
    'blub-love',
    'binairo',
    'hashiwokakero',
    'daily-nonograms',
    'tangrams',
    'tangram-bird',
    'one-line',
    'rectangles',
    'matchstick-math-puzzle',
    'jigsaw-jam-world',
    'jigsaw-jam-animal',
    'tap-it-away-3d',
    '1010-deluxe',
    'car-parking-2',
    'sokoban',
    'push-puzzle',
    'tower-of-hanoi',
    'mouse-and-cheese',
    'daily-sudoku',
    'daily-mini-sudoku',
    'daily-kakuro',
    'daily-word-search',
    'letter-scramble',
    'bee-english',
    'daily-queens',
    'picturewords',
    'tic-tac-toe',
    'gobang',
    'escape-the-forest',
];

/** Category to show a game under when the publisher's own is wrong. By GamePix name, or catalogue id for HTMLGames. */
export const RECATEGORISE = {
    'yummy-cupcake': 'girls',
    'doctor-teeth': 'girls',
    'merge-to-million': '2048',
    'get-10': '2048',
    '2048': '2048',
    '2048-link-n-merge': '2048',
    '1010-deluxe': 'puzzle',
    'tap-it-away-3d': 'puzzle',
    'sokoban': 'puzzle',
    'minesweeper': 'puzzle',
    'lipuzz-water-sort-puzzle': 'puzzle',
    'monster-go': 'puzzle',
    'screw-puzzle-nuts-and-bolts': 'puzzle',
    'liquid-sort': 'puzzle',
    'water-me-please': 'puzzle',
    'super-chains': 'puzzle',
    'tic-tac-toe': 'puzzle',
    'looking-for-aliens-collector-s-edition': 'puzzle',
    'battlebox': 'memory',
    'raccoon-retail': 'arcade',
    'defend-the-castle': 'arcade',
    'jump-in-rhythm-to-the-hit-cat-disco': 'arcade',
    'airplane-pilot-simulator': 'adventure',
    'runaway-toad': 'platform',
    'jurassic-run': 'platform',
    'niko-and-dino-run': 'platform',
    'stickman-that-one-level': 'platform',
    'sea-rush': 'match3',
    'speed-pool-king': 'sports',
};

/**
 * S14 (17/12/2026): racing and action without gore, for teens who searched "bắn súng" and found nothing.
 * Chosen by hand from the GamePix quality feed (q = its quality_score; the votes API was not reachable),
 * after reading every title, description and cover. Shooting here is at spaceships, aircraft, aliens,
 * robots, toy machines or targets, or a cartoon slingshot duel: no gun aimed at a person, no blood, no
 * real war, no police chase. Shooters are 12+ as a category.
 * [catalogue id, GamePix name, category], best q first. Kept by curate.mjs when it runs again.
 */
export const ACTION_RACING = [
    ['72q3waxnf', 'fractal-combat-x', 'shooter'], // Fractal Combat X · q 0.88
    ['45swv56gi', 'star-wing', 'shooter'], // Star Wing · q 0.86
    ['mini-car-racing', 'mini-car', 'racing'], // Mini Car Racing · q 0.85
    ['super-suv-driving', 'super-suv-driving', 'racing'], // Super SUV Driving · q 0.84
    ['2g8thh0kb', 'super-pork', 'shooter'], // Super Pork · q 0.84
    ['aquapark-surfer-race', 'aquapark-surfer-race-1', 'racing'], // Aquapark Surfer Race · q 0.82
    ['super-bike-racing', 'super-bike-racing', 'racing'], // Super Bike Racing · q 0.81
    ['hill-racing', 'hill-racing', 'racing'], // Hill Racing · q 0.80
    ['car-rush-game', 'car-rush-game', 'racing'], // Car Rush Game · q 0.79
    ['retro-speed', 'retro-speed', 'racing'], // Retro Speed · q 0.78
    ['moto-fury', 'moto-fury', 'racing'], // Moto Fury · q 0.78
    ['epic-race-game', 'epic-race-game', 'racing'], // Epic Race Game · q 0.77
    ['ercg7yyvz', 'stellar-guardian', 'shooter'], // Stellar Guardian · q 0.76
    ['car-racing', 'car-racing', 'racing'], // Car Racing · q 0.75
    ['moto-bike-highway-racing-game', 'moto-bike-highway-racing-game', 'racing'], // Moto Bike Highway Racing Game · q 0.74
    ['carmiss', 'carmiss', 'racing'], // CarMiss · q 0.74
    ['space-survivor', 'space-survivor', 'shooter'], // Space Survivor · q 0.74
    ['kart-racer-vs', 'kart-racer-vs', 'racing'], // Kart Racer Vs · q 0.73
    ['xtrem-freestyle', 'xtrem-freestyle', 'racing'], // XTrem FreeStyle · q 0.73
    ['rato-milton-extreme-ramp-stunts', 'rato-milton-extreme-ramp-stunts', 'racing'], // Rato Milton Extreme Ramp Stunts · q 0.73
    ['rocket-action', 'rocket-action', 'arcade'], // Rocket Action · q 0.73
    ['sport-car-hexagon', 'sport-car-hexagon', 'racing'], // Sport Car Hexagon · q 0.71
    ['gt-formula-championship', 'gt-formula-championship', 'racing'], // GT Formula Championship · q 0.71
    ['6jb3wxbej', 'space-mission-1', 'shooter'], // Space Mission I · q 0.71
    ['road-dash-3d', 'road-dash-3d', 'racing'], // Road Dash 3D · q 0.69
    ['tiny-crash-fighters-pro', 'tiny-crash-fighters-pro', 'shooter'], // Tiny Crash Fighters Pro · q 0.69
    ['fighting-vehicles-arena', 'fighting-vehicles-arena', 'shooter'], // Fighting Vehicles Arena · q 0.69
    ['highway-car-traffic-racer', 'super-highway-car-traffic-racer', 'racing'], // Highway Car Traffic Racer · q 0.68
    ['tiny-archer', 'tiny-archer', 'shooter'], // Tiny Archer · q 0.68
    ['dual-control-racing', 'dual-control-racing', 'racing'], // Dual Control Racing · q 0.67
    ['numberless', 'numberless', 'shooter'], // Numberless · q 0.67
    ['drifting-mania', 'drifting-mania', 'racing'], // Drifting Mania · q 0.64
    ['fight-bros', 'fight-bros', 'shooter'], // Fight Bros · q 0.63
    ['two-cars', 'two-cars', 'racing'], // Two Cars · q 0.62
    ['stickman-space-fighter', 'stickman-space-fighter', 'shooter'], // Stickman Space Fighter · q 0.60
    ['galaxy-wars', 'galaxy-wars', 'shooter'], // Galaxy Wars · q 0.59
    ['space-fighter-2099', 'space-fighter-2099', 'shooter'], // Space Fighter 2099 · q 0.59
    ['space-defender', 'space-defender', 'shooter'], // Space Defender · q 0.56
    ['panda-commander-air-combat', 'panda-commander-air-combat', 'shooter'], // Panda Commander Air Combat · q 0.53
    ['combo-galaxy', 'combo-galaxy', 'shooter'], // Combo Galaxy · q 0.53
];
