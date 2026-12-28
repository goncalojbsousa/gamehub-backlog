import type { LocaleCode } from '@/src/constants/locales';
import type { PlayComboGame } from './playcombo';

/**
 * The English description of every own game: the English version of `description` in own-games.ts,
 * shown on `/en/play/…` (summary, metadata, JSON-LD). `description` itself is Vietnamese only.
 *
 * A file of its own, for the server only: own-games.ts is in the browser's code, and these texts
 * would ride along on every page (tests/player/client-bundle.test.ts).
 */
export const OWN_GAME_DESCRIPTIONS_EN: Readonly<Record<string, string>> = {
    'g9k-lat-the': 'Flip two matching cards to score, over 3 boards. The fewer wrong flips and the faster you are, the higher your score.',
    'g9k-tinh-nham': 'Answer as many sums as you can in 60 seconds. A run of right answers multiplies your points; a wrong one costs 3 seconds. Two people can also play on one device, each at their own level.',
    'g9k-2048': 'Swipe to slide the tiles; two equal tiles merge into one. Think a few moves ahead to go beyond 2048.',
    'g9k-cham-nhanh': 'Tap the green circles fast and avoid the red squares for 45 seconds. The quicker your reactions, the more points you get.',
    'g9k-xe-ui-tuyet': 'Drive a plow on a 3D snow planet: clear as much snow as you can in 3 minutes, throw snowballs to beat the boss and upgrade your plow. Play alone or with up to 4 friends.',
    'g9k-dau-phao-tuyet': 'Two snowmen take turns throwing snowballs over a hill: judge the angle, power and wind, and pick from six throws, from a puff of snowflakes to a rolling snowball. Play the computer at three levels, or two players on one device.',
    'g9k-me-cung-giang-sinh': 'Swipe to guide a penguin through a snowy maze, collect the letters of a Christmas word on the way, then reach the tree. 6 levels, a new maze every round, and snowflakes for bonus points.',
    'g9k-xay-thap': 'Time the swinging crane to drop each floor of the tower straight. A perfect fit earns a bonus, and three drops off the tower end the round. Your score is the number of floors.',
    'g9k-ban-sao': 'Fly a spaceship, shoot down the stars and round shapes coming from every side, and pick up items that make you stronger level by level.',
    'g9k-sudoku': 'Fill in 1 to 9 so that every row, column and 3×3 box holds all nine numbers. Four levels from Easy to Very hard; the faster you solve it, the better.',
    'g9k-o-an-quan': 'A Vietnamese folk game: sow your stones around a board of ten small squares and two mandarin squares, and capture as many as you can. Each mandarin is worth 10 points. Play the computer, or two players on one device.',
    'g9k-co-caro': 'Get 5 stones in a row, across, down or diagonally, before your opponent does. Play the computer at three levels, or two players on one device. The fewer moves you need to beat the computer, the higher your score.',
    'g9k-co-vua-3d': '3D chess with stone pieces under a starry sky: play the computer at three levels, or two players on one device. Drag to turn the board, and see captured pieces break into shards. The fewer moves you need to beat the computer, the higher your score.',
    'g9k-co-vua-thang-dau': 'Climb a ladder of 8 chess opponents, from Bé Su at 600 Elo to Ông Đức at 2000 Elo, each with their own style. Win to unlock the next one, with a move list, take-backs and your record against each opponent.',
    'g9k-xep-bi': 'Move balls to empty squares to line up 5 of the same colour and clear them. Every move that clears nothing brings 3 new balls, and a full board ends the round.',
    'g9k-ran-san-moi': 'Swipe to steer the snake: eat to grow longer, and do not hit a wall or bite yourself. The longer the snake, the faster it goes. Your score is its length.',
    'g9k-do-min': 'Open every square without a mine, using the numbers that tell how many mines are around. Three levels; press and hold to plant a flag. The faster you finish, the better.',
    'g9k-noi-so': 'Tap from 1 to 25 in order on a shuffled grid, as fast as you can. A wrong tap adds 2 seconds. Good practice for sharp eyes and focus.',
    'g9k-gap-chuoi': 'Drag and turn a chain of beads on a grid to tuck the orange, water-shy beads inside where they touch each other. 11 levels, from 8 beads to the standard chains scientists use.',
    'g9k-chip-courier': 'Drive with Chip through a 3D canal town, deliver the parcels in the right order before time runs out, and hit the bullseye to double your points.',
    'g9k-chip-taxi-puzzle': 'Slide the cars in a 6x6 car park to clear the way out for Chip’s taxi. 40 levels from easy to very hard, each with a minimum number of moves: the fewer you use, the more stars you get. Undo, redo and hints are free, in 2D or 3D.',
    'g9k-forest-reveal': 'Tap or drag to colour every area with a dot and leave the others white: an animal appears among leaves, waves and mountains. Then find the 2 hearts hidden in the picture. 24 pictures of forests, meadows, rivers, mountains and seas, plus a picture of the day.',
    'g9k-grid-reveal': 'Colour squares by the number clues of each row and column to reveal an animal picture. 31 levels from 5x5 to 15x15, each with exactly one solution found by logic, never by guessing. With hints, a cross-out mode and a picture of the day.',
    'g9k-pond-drop': 'Raise nine groups of real tiny creatures and one kind of virus in a drop of water: keep enough prey for the hunters, choose the conditions that let helpful mutations spread, then carry the cysts to a new drop.',
    'g9k-animal-cell': 'Slice open a 3D animal cell, visit 14 parts with Chip, then hunt down organelles from clues: find them first time and fast to score high.',
    'g9k-robot-workshop': 'Study the blueprint, remember every part and build the same robot: 5 orders, each harder. Or build freely, swap heads, arms, feet and colours, and keep your robots on the shelf.',
    'g9k-leaf-cell': 'Build a real leaf cell from the inside: chloroplasts make sugar by day, mitochondria make ATP, ribosomes build proteins. Find and widen the bottleneck, store starch for the night, then divide the cell yourself.',
    'g9k-molecule-lab': 'Drag atoms together to build molecules with the right valence, balance 13 real chemical reactions on a two-pan scale, then let one flask make the ingredients for another. With pH and metal experiments and a lab notebook.',
    'g9k-nerve-path': 'Connect the signal path from the eyes, ears and skin to the brain and spinal cord, then to the muscles, in 30 everyday situations: touching a hot cup, catching a ball, stopping at a red light. Choose short paths and put myelin in the right places so the signal arrives in time.',
    'g9k-heart-beat': 'Help the heart, the lungs and some friendly red blood cells bring O₂ to six organs: set the heart rate and breathing for resting, brisk walking or playing football, and find the bottleneck to grow the network of capillaries.',
    'g9k-rice-field': 'Raise a rice plant for 120 days, from a sprouting seed to ripe grain: keep roots, stem and leaves in balance, set the water level, read the leaf colour to tell whether it lacks nitrogen, phosphorus or potassium, then harvest seeds for the next season.',
    'g9k-pea-garden': 'Grow and cross peas like Mendel: predict the ratios of the next generation, count 160 plants, read the Punnett square, then find the true-breeding line. Five seasons, from a single trait to linked genes and population genetics.',
    'g9k-meal-journey': 'Pick each food and follow it from the mouth to the large intestine: drop the right enzyme in the right place, wake ten helpers, keep all five food groups in balance and cook a new meal.',
    'g9k-carbon-chain': 'Join carbons and functional groups into 30 real organic compounds, link them into 10 polymers such as PE, nylon and silk, then choose the right material to make everyday things. Organic chemistry for grades 11 and 12.',
    'g9k-immune-team': 'Steer a macrophage to protect the lungs, stomach, kidneys, liver, heart and brain: antibodies tag the bacteria, and you eat them in quick chains. Play alone, as a team of two, or against each other on one device.',
    'g9k-organ-tank': 'Drive an imaginary tank with Chip in the lungs, stomach, kidneys, liver, heart and brain: shoot bacteria, set up shields to block their way and call on each organ’s real defences. Play alone, as a team of two, or against each other on one device.',
    'g9k-chip-spine-disc': 'Look after a low-back disc for a day of school, typing, lifting and sleep. Pick a position, watch the disc get squeezed or soak up water, and score when the back has it easy. Four characters, a long day that changes daily, a place to learn first and a notebook.',
    'g9k-chip-tallest-tower': 'Build a tower 828 m tall with Chip and the engineers in six stages: drill piles, balance three wings, test shapes in a wind tunnel, pump concrete up high, cool it with ice and raise the spire. Better work means less sway and more points.',
    'g9k-light-city': 'Place solar panels, wind turbines, a hydro dam and batteries, then draw lines to homes, a school and a hospital. The chart shows which hours run short; run the day and watch the city light up. Twelve cities, plus one that grows every day.',
    'g9k-cell-patrol': 'Eat viruses to call the white blood cells, then send T cells or NK cells to clear five clumps of abnormal cells that hide their tags and pull the brakes. Dodge the sleep bubbles, attach antibodies, and play alone or as two on one device.',
    'g9k-river-detective': 'Solve 28 river-crossing cases with Chip, the young detective: who boards first so the boat is not too heavy, where the wolf and the goat sit, and how one lamp crosses the bridge at night. A new puzzle every day, and codes to challenge your friends.',
    'g9k-chip-runner': 'A tiny Chip runs and double-jumps through the lungs, stomach, kidneys, liver, heart and brain, fires antibodies at real bacteria and viruses, blocks bubbles with a shield and calls white blood cells to run along. A big swarm ends each organ. Play alone or as a team of two on one device.',
    'g9k-command-car': 'Snap command blocks together so that Chip’s rover collects rock samples and stops at the station: forward, turn, repeat, if and functions. 28 levels from the practice yard to the Moon and Mars. Fewer blocks, more stars, and a new road every day.',
    'g9k-fair-slice': 'Swipe once to cut off exactly a half, a third or 30% of the food, then share it fairly with the family. Ten foods a round, measured to a tenth of a percent. A new table every day, and two players on one device.',
    'g9k-animal-guess': 'Chip is thinking of one of 24 real animals, from the saola to the octopus. Ask clever yes or no questions, rule animals out and name the right one. With an animal notebook and two players on one device.',
    'g9k-music-hall': 'Tap in time and play seven Vietnamese folk songs with Chip on the rice drum, bamboo xylophone, bamboo flute, zither, moon lute and one-string gourd. Three levels, playable without sound, an instrument notebook and two players on one song.',
    'g9k-winter-bells': 'Ring a set of handbells on the beat and light up the windows of a snowy town. Six well-known tunes, three levels. Play alone, or two on one device with half of the bells each: the tune only comes out when both ring.',
    'g9k-english-hunt': 'Listen to Chip say an English word, then tap the right thing in the picture: a kitchen, a classroom, a park, a market, a bedroom and a beach. Start with single words, move on to phrases, then short sentences. With a word book and a new picture every day.',
    'g9k-earth-pin': 'Chip gives clues about a real place: the landscape, the climate, an animal that lives there. Drop your pin on the world map; the closer it is, the more points you get. 10 journeys, 50 places and one shared set of five every day. Play alone or as two on one device.',
    'g9k-tide-maze': 'Guide Chip through a mangrove forest, pick up plastic litter and plant trees, then reach a hut before the tide. Rising water hides the paths, falling water opens the maze again. Three tides a round, one shared map a day.',
    'g9k-bridge-builder': 'Join wood, steel and cables within a budget so Chip can drive across the river. Pulled bars turn blue and pressed bars turn orange, so you see what to strengthen. 15 levels and a notebook of real bridges.',
    'g9k-orbit-launch': 'Turn the ship, set the power and launch with Chip. Swing past planets to borrow their gravity, as Voyager and Cassini did, and arrive on the least fuel. 24 missions, a new map every day, and a duel for two on one device.',
    'g9k-time-train': 'Chip drives the train and you put its wagons in order of time: 54 real dates from inventions, world history and the history of Viet Nam. One shared trip every day to compare scores, a long haul that gets harder as you go, or two players taking turns on one device.',
    'g9k-chip-family-tree-18': 'Hang the Vietnamese name of each generation on its lantern and light up the family tree with Chip, nine steps up and nine steps down. Learn how the North and the South say it. Six stages, then one long climb for a record.',
    'g9k-rice-breeder': 'Cross real rice varieties to get through floods, salt and drought in the Mekong Delta. Choose the parents, read the DNA of eight young plants, sow three fields and count the baskets over eight seasons. One shared set of fields every day.',
    'g9k-chip-spot-the-mistake': 'Turn 3D models of ten real species and tap what is wrong: a spider with six legs, a whale with gills, a rooster with teeth. The model fixes itself and Chip tells you why, with a source. New mistakes every round.',
    'g9k-chip-garden-design': 'Place 19 plant species that grow in Vietnam on five plots, see the garden as a plan and in 3D, then let the rainy, dry and hot seasons pass. Plants in the right spot stay green, give shade and bring bees. A shared plot every day.',
    'g9k-chip-zoo': 'Chip hides in the crowd in five zoo areas, from the East African savanna to Antarctica. Find him as fast as you can; every find opens a card about a real animal, with its source. One shared zoo a day, and codes to challenge a friend to the same scenes.',
    'g9k-color-lab': 'Mix three lamps, then three inks, to match a target color in as few mixes as you can. See why adding lamps makes it brighter and adding ink makes it darker. A color set every day, codes for friends, and a mode that reads colors in words.',
    'g9k-green-village': 'Place homes, roads, trees, shops, workshops and bus stops on a map with a river and hills, then let 30 days go by. Plant trees to cool the homes, keep workshops away so the air stays clean, and add bus stops to thin the traffic. Twelve villages, plus one shared village every day.',
    'g9k-hex-gems': 'Set gem blocks on a honeycomb board and fill a line in any of three directions to clear it. Ten stages from gentle to hard, streaks multiply your score. Drag or tap, no timer, in 12 languages.',
    'g9k-chip-drill': 'Drive Chip’s drill 120 metres down through six layers of rock, collect real minerals, plan your route so the battery lasts to the next station, then sell and upgrade. Three fixed mine shafts, nothing left to luck.',
};

/** The game as a page in `locale` tells about it: an own game in English on `/en`, every other case as it is. */
export function inLocale<T extends Pick<PlayComboGame, 'id' | 'description'>>(game: T, locale: LocaleCode): T {
    const description = locale === 'en' ? OWN_GAME_DESCRIPTIONS_EN[game.id] : undefined;
    return description ? { ...game, description } : game;
}
