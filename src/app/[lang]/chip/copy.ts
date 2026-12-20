/**
 * Wording of "Điện thoại của Chip" (/chip): Chip's messages for the 7 days of
 * the Earth stage, and the page around them. Vietnamese and English ship with
 * the page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Writing rules (docs/nghiep-vu/31-dien-thoai-cua-chip.md):
 * - Chip says "mình" and calls the player "cậu". One idea per message, every
 *   sentence at most 20 words (checked by tests/player/chip-phone.test.ts).
 * - Every fact is a real one, checked against NASA, NOAA or USGS pages listed in
 *   the doc. A day's small puzzle always has a scientific answer the next day:
 *   no aliens, no unexplained mysteries (docs/quy-tac/02 A8).
 * - Choices are tastes or wishes, never right or wrong answers (no quiz, P8).
 * - Chip never blames the player for a day away, never counts down, never asks
 *   for money (P6, A2).
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

export interface ChipDayCopy {
    /** Shown in the side list once the day is read. */
    title: string;
    /** Chip's messages before the question; the last one asks it. */
    intro: string[];
    /** Two answers: the button's words, Chip's reply, and (day 7) the label of a link. */
    choices: Array<{ label: string; reply: string[]; link?: string }>;
    /** Lines leading to today's game; the game's card follows them. */
    mission: string[];
    /** The small puzzle for tomorrow, or the goodbye on the last day. */
    outro: string[];
}

const vi = {
    title: 'Điện thoại của Chip',
    status: 'Hoa tiêu tàu của cậu',
    stage: 'Chặng Trái Đất',
    dayOf: 'Ngày {n}/{total}',
    typing: 'Chip đang nhập…',
    you: 'Cậu',
    missionLabel: 'Nhiệm vụ hôm nay',
    play: 'Chơi',
    played: 'Cậu đã chơi',
    missionDone: 'Cậu chơi {game} rồi! Bộ não hoa tiêu của tàu mình được luyện thêm một chút. Cảm ơn cậu!',
    same: '{p}% phi hành gia chọn giống cậu.',
    tomorrow: 'Tin nhắn tiếp theo tới vào ngày mai.',
    noRush: 'Không cần vội: hôm nào cậu ghé, tin nhắn vẫn chờ ở đây.',
    finished: 'Hết 7 ngày ở Trái Đất rồi. Khi tàu cậu tới Mặt Trăng, Chip sẽ nhắn tiếp.',
    toJourney: 'Mở Hành trình',
    sideTitle: '7 ngày ở Trái Đất',
    sideLocked: 'Chưa tới',
    sideToday: 'Hôm nay',
    sideNote: 'Mỗi ngày một tin nhắn. Bỏ lỡ hôm nào cũng không mất gì, ngày sau đọc tiếp từ chỗ cũ.',
    restart: 'Đọc lại từ đầu',
    restartConfirm: 'Đọc lại từ ngày 1? Những lựa chọn cũ sẽ được xoá trên máy này.',
    days: [
        {
            title: 'Chip thức dậy',
            intro: [
                'Ơ… có ai ở đó không? 👋',
                'Mình là Chip, chú cáo hoa tiêu của con tàu cậu. Mình vừa ngủ dậy xong.',
                'Tàu mình đang đậu ở một bờ biển Việt Nam. Nhưng đồng hồ trong tàu chạy sai hết rồi.',
                'Ở chỗ cậu đang là ban ngày hay ban đêm?',
            ],
            choices: [
                {
                    label: 'Ban ngày',
                    reply: ['Vậy nửa Trái Đất chỗ cậu đang hướng về Mặt Trời.', 'Trái Đất tự quay một vòng mất khoảng 24 giờ. Nửa nào hướng về Mặt Trời là ban ngày.'],
                },
                {
                    label: 'Ban đêm',
                    reply: ['Vậy nửa Trái Đất chỗ cậu đang quay lưng lại Mặt Trời.', 'Trái Đất tự quay một vòng mất khoảng 24 giờ. Nửa nào quay đi là ban đêm.'],
                },
            ],
            mission: ['Còn một chuyện: máy tính của tàu bị lỗi phép nhẩm.', 'Cậu giúp mình luyện lại trong 60 giây nhé?'],
            outro: [
                'À, camera của tàu ghi được một chuyện lạ.',
                'Ban ngày, gió thổi từ biển vào bờ. Tối đến, gió lại thổi ngược ra biển!',
                'Không ai bật quạt cả. Mai mình kể cậu nghe vì sao nhé.',
            ],
        },
        {
            title: 'Bí mật của cơn gió',
            intro: [
                'Chào cậu! Mình tìm ra bí mật của cơn gió rồi.',
                'Ban ngày, nắng làm đất nóng lên nhanh hơn biển.',
                'Không khí trên đất nóng thì nhẹ và bay lên. Không khí mát từ biển tràn vào thế chỗ. Đó là gió biển.',
                'Ban đêm thì ngược lại: đất nguội nhanh hơn biển, nên gió thổi từ đất ra biển.',
                'Còn cậu, cậu thích gió kiểu nào?',
            ],
            choices: [
                {
                    label: 'Gió biển mát rượi',
                    reply: ['Mình cũng thích! Gió biển mang theo hơi nước, nên thường mát và ẩm.'],
                },
                {
                    label: 'Gió núi trong lành',
                    reply: ['Hay đấy! Ban đêm, không khí trên sườn núi lạnh đi, nặng hơn và trôi xuống thung lũng.', 'Người ta gọi đó là gió núi.'],
                },
            ],
            mission: ['Hôm nay mình muốn xem gió đẩy đồ vật bay lệch thế nào.', 'Cậu thử chơi Đấu pháo tuyết nhé: canh góc, canh lực, và nhớ tính cả gió!'],
            outro: ['Ơ, radar báo mai có mây kéo tới.', 'Mình thắc mắc mãi: nước trong mây ở đâu ra? Mai mình với cậu cùng tìm nhé.'],
        },
        {
            title: 'Giọt nước đi đâu',
            intro: [
                'Mây tới thật rồi! Mình đếm được cả trăm đám.',
                'Mình tìm ra rồi: nước trong mây phần lớn bốc hơi từ biển, sông và hồ.',
                'Hơi nước bay lên cao, gặp lạnh thì gom lại thành giọt nhỏ. Hàng tỉ giọt nhỏ thành một đám mây.',
                'Giọt nào to và nặng dần thì rơi xuống thành mưa, chảy về sông, rồi lại ra biển.',
                'Nước cứ đi một vòng như thế mãi. Nếu cậu là một giọt nước, cậu muốn rơi xuống đâu?',
            ],
            choices: [
                {
                    label: 'Xuống một khu rừng',
                    reply: ['Cây sẽ uống cậu qua rễ, rồi nhả hơi nước ra qua lá.', 'Thế là cậu lại bay lên trời lần nữa!'],
                },
                {
                    label: 'Xuống một dòng sông',
                    reply: ['Cậu sẽ trôi qua làng, qua phố, rồi ra biển.', 'Có khi hành trình ấy kéo dài cả tuần.'],
                },
            ],
            mission: [
                'Khoảng 97% nước trên Trái Đất là nước mặn ngoài biển. Nước ngọt quý lắm đó.',
                'Mỗi giọt nước phải về đúng chỗ của nó. Cậu luyện xếp cho gọn với Sudoku nhé?',
            ],
            outro: ['Ủa, có người bảo mình: mùa đông lạnh vì Trái Đất đi xa Mặt Trời.', 'Nghe hợp lý ghê. Nhưng mình muốn kiểm tra cho chắc. Mai mình báo kết quả!'],
        },
        {
            title: 'Vì sao có mùa',
            intro: [
                'Mình kiểm tra xong rồi, và… câu đó sai!',
                'Đầu tháng 1, Trái Đất lại ở gần Mặt Trời nhất trong năm. Đúng lúc miền Bắc nước mình đang rét.',
                'Bí mật nằm ở trục quay. Trục Trái Đất nghiêng khoảng 23,44 độ.',
                'Nửa nào nghiêng về phía Mặt Trời thì nắng chiếu thẳng hơn, ngày dài hơn. Nửa đó đang là mùa hè.',
                'Còn cậu, cậu thích mùa nào nhất?',
            ],
            choices: [
                {
                    label: 'Mùa hè, được đi biển',
                    reply: ['Mùa hè, nửa bắc Trái Đất nghiêng về Mặt Trời.', 'Nắng gắt hơn, nên cậu nhớ đội mũ nha!'],
                },
                {
                    label: 'Mùa đông, mặc áo ấm',
                    reply: ['Mùa đông, nửa bắc nghiêng ra xa Mặt Trời.', 'Nắng chiếu xiên, ngày ngắn lại, đêm dài hơn.'],
                },
            ],
            mission: ['Hôm nay mình muốn hiểu chuyện nghiêng và thăng bằng.', 'Cậu thử chơi Xây tháp xem, thả lệch một chút là tháp nghiêng ngay!'],
            outro: ['Mai mình định nín thở để xem không khí có gì.', 'À khoan, nín thở lâu mệt lắm… Thôi mai cậu giúp mình nhé!'],
        },
        {
            title: 'Không khí có gì',
            intro: [
                'Mình đã đo không khí bằng cảm biến của tàu.',
                'Khoảng 78% là khí nitơ. Khoảng 21% là khí ôxy, thứ cậu đang hít vào.',
                'Phần còn lại rất ít, trong đó có khí CO₂.',
                'Cây lấy CO₂ và ánh nắng để lớn lên, rồi nhả ôxy ra cho mọi người thở.',
                'Nếu được trồng một cây, cậu sẽ trồng cây gì?',
            ],
            choices: [
                {
                    label: 'Cây ăn quả',
                    reply: ['Tuyệt! Vừa có ôxy, vừa có quả ngọt.', 'Nhiều khu vườn ở Việt Nam trồng xoài, mít, nhãn đấy.'],
                },
                {
                    label: 'Cây bóng mát',
                    reply: ['Hay quá! Cây to che nắng, làm khu phố mát hơn vào mùa hè.'],
                },
            ],
            mission: ['Ngày xưa, trẻ em hay chơi Ô ăn quan dưới bóng cây.', 'Cậu chơi một ván với mình nhé? Nhớ tính trước vài nước!'],
            outro: ['Ơ, mình vừa tìm thấy một tấm ảnh rất cũ trong bộ nhớ tàu.', 'Ảnh đen thẫm, chỉ có một chấm sáng nhỏ xíu. Mai mình kể cậu nghe chấm đó là gì.'],
        },
        {
            title: 'Chấm sáng nhỏ xíu',
            intro: [
                'Mình tra ra rồi! Tấm ảnh do tàu vũ trụ Voyager 1 chụp năm 1990.',
                'Lúc đó Voyager 1 cách nhà khoảng 6 tỉ km. Nó quay camera nhìn lại phía sau.',
                'Cái chấm sáng nhỏ xíu ấy… chính là Trái Đất.',
                'Mọi người cậu từng biết, mọi khu rừng, mọi dòng sông đều ở trong cái chấm ấy.',
                'Nhìn tấm ảnh, cậu thấy thế nào?',
            ],
            choices: [
                {
                    label: 'Trái Đất nhỏ quá',
                    reply: ['Đúng vậy. Nhỏ như thế, nên mình càng phải chăm sóc nó thật kỹ.'],
                },
                {
                    label: 'Mình muốn bảo vệ nó',
                    reply: ['Mình cũng vậy! Chăm sóc thế giới và thương nhau, đó là việc của cả tàu mình.'],
                },
            ],
            mission: ['Hôm nay ta luyện mắt tinh như camera của Voyager.', 'Cậu chơi Bắn sao trong vòng tròn nhé!'],
            outro: ['Mai là ngày quan trọng nhất tuần.', 'Tàu sắp sẵn sàng rời Trái Đất. Mình cần cậu chọn một việc!'],
        },
        {
            title: 'Sẵn sàng rời Trái Đất',
            intro: [
                'Chặng tiếp theo là Mặt Trăng, cách Trái Đất trung bình khoảng 384.400 km.',
                'Ánh sáng đi quãng đó chỉ mất hơn 1 giây. Tàu mình thì cần nhiều sức hơn thế!',
                'Tàu bay bằng XP. Mỗi ván game cậu chơi là góp thêm sức.',
                'Đi một mình cũng được, nhưng có bạn đồng hành thì vui hơn nhiều. Cậu muốn rủ ai?',
            ],
            choices: [
                {
                    label: 'Rủ bạn bè',
                    reply: ['Tuyệt! Lập nhóm bạn xong, cả nhóm đi chung một con tàu.'],
                    link: 'Lập nhóm bạn',
                },
                {
                    label: 'Rủ người nhà',
                    reply: ['Hay quá! Cả nhà đi chung một con tàu, chơi cùng nhau mỗi tối.'],
                    link: 'Lập nhóm gia đình',
                },
            ],
            mission: ['Trước khi bay, hoa tiêu phải bình tĩnh và cẩn thận.', 'Ván cuối tuần này là Dò mìn. Cậu thử nhé!'],
            outro: [
                'Cảm ơn cậu đã ở bên mình 7 ngày qua. Trái Đất đẹp hơn mình tưởng nhiều.',
                'Hẹn gặp cậu ở Mặt Trăng nhé. Khi tàu tới nơi, mình sẽ nhắn ngay!',
            ],
        },
    ] as ChipDayCopy[],
};

const en: typeof vi = {
    title: 'Chip’s phone',
    status: 'Your ship’s navigator',
    stage: 'Earth stage',
    dayOf: 'Day {n}/{total}',
    typing: 'Chip is typing…',
    you: 'You',
    missionLabel: 'Today’s mission',
    play: 'Play',
    played: 'You played it',
    missionDone: 'You played {game}! Our ship’s navigator brain got a bit more practice. Thank you!',
    same: '{p}% of astronauts chose the same as you.',
    tomorrow: 'The next message arrives tomorrow.',
    noRush: 'No rush: whenever you drop by, the message will be waiting here.',
    finished: 'That’s the 7 days on Earth. When your ship reaches the Moon, Chip will message you again.',
    toJourney: 'Open the Journey',
    sideTitle: '7 days on Earth',
    sideLocked: 'Not yet',
    sideToday: 'Today',
    sideNote: 'One message a day. Missing a day costs nothing: you carry on from where you left off.',
    restart: 'Read again from the start',
    restartConfirm: 'Read again from day 1? Your old choices will be cleared on this device.',
    days: [
        {
            title: 'Chip wakes up',
            intro: [
                'Uh… is anyone there? 👋',
                'I’m Chip, the navigator fox of your ship. I just woke up.',
                'Our ship is parked on a beach in Vietnam. But every clock on board is wrong.',
                'Is it daytime or night-time where you are?',
            ],
            choices: [
                {
                    label: 'Daytime',
                    reply: ['Then your half of Earth is facing the Sun.', 'Earth spins once in about 24 hours. The half facing the Sun has daytime.'],
                },
                {
                    label: 'Night-time',
                    reply: ['Then your half of Earth is turned away from the Sun.', 'Earth spins once in about 24 hours. The half turned away has night.'],
                },
            ],
            mission: ['One more thing: the ship’s computer has forgotten how to do mental maths.', 'Will you help me train it for 60 seconds?'],
            outro: [
                'Oh, the ship’s camera caught something odd.',
                'In the daytime the wind blows from the sea to the shore. In the evening it blows back out to sea!',
                'Nobody switched on a fan. I’ll tell you why tomorrow.',
            ],
        },
        {
            title: 'The secret of the wind',
            intro: [
                'Hi! I found the secret of the wind.',
                'In the daytime, sunshine warms the land faster than the sea.',
                'Warm air over the land is light and rises. Cool air from the sea flows in to take its place. That’s a sea breeze.',
                'At night it’s the other way round: land cools faster than the sea, so the wind blows from land to sea.',
                'What about you, which wind do you like?',
            ],
            choices: [
                {
                    label: 'A cool sea breeze',
                    reply: ['Me too! A sea breeze carries water vapour, so it’s usually cool and damp.'],
                },
                {
                    label: 'Fresh mountain air',
                    reply: ['Nice! At night, air on a mountainside cools, gets heavier and slides down into the valley.', 'That’s called a mountain breeze.'],
                },
            ],
            mission: ['Today I want to see how wind pushes things off course.', 'Try Snowball Duel: aim the angle, the power, and don’t forget the wind!'],
            outro: ['Oh, the radar says clouds are coming tomorrow.', 'I keep wondering: where does the water in clouds come from? Let’s find out together tomorrow.'],
        },
        {
            title: 'Where a raindrop goes',
            intro: [
                'The clouds really came! I counted about a hundred.',
                'I found it: most of the water in clouds evaporated from seas, rivers and lakes.',
                'Water vapour rises, meets cold air and gathers into tiny droplets. Billions of droplets make one cloud.',
                'When a drop grows big and heavy, it falls as rain, flows into a river, then back to the sea.',
                'Water goes round and round like this forever. If you were a raindrop, where would you like to fall?',
            ],
            choices: [
                {
                    label: 'Into a forest',
                    reply: ['A tree would drink you through its roots, then breathe you out as vapour through its leaves.', 'And up into the sky you’d go again!'],
                },
                {
                    label: 'Into a river',
                    reply: ['You’d float past villages and towns, then out to sea.', 'That trip can take a whole week.'],
                },
            ],
            mission: [
                'About 97% of Earth’s water is salty seawater. Fresh water is precious.',
                'Every drop has to end up in its right place. Will you practise with Sudoku?',
            ],
            outro: ['Hmm, someone told me winter is cold because Earth moves far from the Sun.', 'Sounds right. But I want to check. I’ll report back tomorrow!'],
        },
        {
            title: 'Why there are seasons',
            intro: [
                'I checked, and… that was wrong!',
                'In early January, Earth is actually at its closest to the Sun all year. Right when northern Vietnam is cold.',
                'The secret is Earth’s axis. It is tilted by about 23.44 degrees.',
                'The half tilted towards the Sun gets more direct sunlight and longer days. That half has summer.',
                'What about you, which season do you like best?',
            ],
            choices: [
                {
                    label: 'Summer, beach days',
                    reply: ['In summer, the northern half of Earth tilts towards the Sun.', 'The sun is stronger, so remember your hat!'],
                },
                {
                    label: 'Winter, warm coats',
                    reply: ['In winter, the northern half tilts away from the Sun.', 'Sunlight comes in at a slant, days get shorter and nights longer.'],
                },
            ],
            mission: ['Today I want to understand tilting and balance.', 'Try Tower Builder: drop a floor a little off and the tower leans right away!'],
            outro: ['Tomorrow I plan to hold my breath to see what’s in the air.', 'Wait, holding my breath that long is tiring… Will you help me tomorrow?'],
        },
        {
            title: 'What’s in the air',
            intro: [
                'I measured the air with the ship’s sensors.',
                'About 78% is nitrogen. About 21% is oxygen, the gas you’re breathing in.',
                'The rest is tiny, and carbon dioxide is part of it.',
                'Plants use carbon dioxide and sunlight to grow, then give off oxygen for everyone to breathe.',
                'If you could plant one tree, what would it be?',
            ],
            choices: [
                {
                    label: 'A fruit tree',
                    reply: ['Great! Oxygen and sweet fruit too.', 'Many gardens in Vietnam grow mango, jackfruit and longan.'],
                },
                {
                    label: 'A shade tree',
                    reply: ['Lovely! A big tree blocks the sun and keeps the street cooler in summer.'],
                },
            ],
            mission: ['Long ago, children often played O An Quan in the shade of a tree.', 'Will you play a round with me? Remember to think a few moves ahead!'],
            outro: ['Oh, I just found a very old photo in the ship’s memory.', 'It’s almost black, with one tiny bright dot. I’ll tell you what that dot is tomorrow.'],
        },
        {
            title: 'A tiny bright dot',
            intro: [
                'I looked it up! The photo was taken by the Voyager 1 spacecraft in 1990.',
                'Voyager 1 was about 6 billion km from home. It turned its camera to look back.',
                'That tiny bright dot… is Earth.',
                'Everyone you have ever known, every forest, every river, is in that dot.',
                'Looking at the photo, how do you feel?',
            ],
            choices: [
                {
                    label: 'Earth is so small',
                    reply: ['It is. Being that small, it needs all the more care.'],
                },
                {
                    label: 'I want to protect it',
                    reply: ['Me too! Caring for the world and for each other is the job of our whole ship.'],
                },
            ],
            mission: ['Today we train sharp eyes, like Voyager’s camera.', 'Play Circle Star Shooter with me!'],
            outro: ['Tomorrow is the most important day of the week.', 'The ship is almost ready to leave Earth. I need you to choose something!'],
        },
        {
            title: 'Ready to leave Earth',
            intro: [
                'Our next stop is the Moon, on average about 384,400 km from Earth.',
                'Light covers that distance in just over 1 second. Our ship needs a lot more power than that!',
                'The ship flies on XP. Every game you play adds power.',
                'You can go alone, but it’s much more fun with company. Who would you like to bring?',
            ],
            choices: [
                {
                    label: 'My friends',
                    reply: ['Great! Once you make a friends group, the whole group shares one ship.'],
                    link: 'Make a friends group',
                },
                {
                    label: 'My family',
                    reply: ['Lovely! The whole family on one ship, playing together in the evenings.'],
                    link: 'Make a family group',
                },
            ],
            mission: ['Before take-off, a navigator stays calm and careful.', 'This week’s last game is Minesweeper. Give it a try!'],
            outro: [
                'Thank you for spending these 7 days with me. Earth is far more beautiful than I thought.',
                'See you on the Moon. When the ship gets there, I’ll message you right away!',
            ],
        },
    ],
};

export type ChipCopy = typeof vi;

const loaders: CopyLoaders<ChipCopy> = {
    zh: () => import('./copy-locales/zh'),
    es: () => import('./copy-locales/es'),
    hi: () => import('./copy-locales/hi'),
    ar: () => import('./copy-locales/ar'),
    fr: () => import('./copy-locales/fr'),
    pt: () => import('./copy-locales/pt'),
    ru: () => import('./copy-locales/ru'),
    ja: () => import('./copy-locales/ja'),
    ko: () => import('./copy-locales/ko'),
    it: () => import('./copy-locales/it'),
};

export function useChipCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship with the page. */
export const CHIP_COPY_VI = vi;
export const CHIP_COPY_EN = en;

export const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
