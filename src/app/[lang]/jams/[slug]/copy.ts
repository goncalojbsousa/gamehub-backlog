/**
 * Wording of the jam page (/jams/lunar-new-year-2027), docs/nghiep-vu/70-game-jam-tet-2027.md.
 * The page is drawn on the server: Vietnamese and English are here, the other ten languages in
 * copy-locales/, loaded by the server for that language only (nothing is sent to the browser).
 *
 * Rules: no prize money, no paid entry, no virtual currency, no public vote (docs/quy-tac/02).
 * The mascot is always "Chip". Dates are Vietnam time.
 */
import type { LocaleCode } from '@/src/constants/locales';

const vi = {
    kicker: 'Game Jam cho studio',
    title: 'Game Jam Tết 2027',
    lead: 'Studio Việt làm game chủ đề "Sum họp" cho Tết Đinh Mùi. Mọi bài qua QA của Game9K rồi mới lên kệ, người chơi chơi miễn phí trong 14 ngày Tết.',
    themeLabel: 'Chủ đề',
    theme: 'Sum họp',
    themeIdeas: 'Về nhà, gói bánh, dọn nhà đón Tết, chợ hoa, chúc Tết ông bà, trồng cây đầu xuân. Studio diễn giải tự do.',
    phase: {
        soon: 'Mở nhận bài 05/01/2027',
        open: 'Đang nhận bài · hạn chót 23:59 ngày 24/01',
        review: 'Đang QA · kệ mở 30/01',
        play: 'Đang chơi · tới hết 12/02',
        judging: 'Đang chấm điểm · công bố 20/02',
        results: 'Đã có kết quả',
    },
    full: 'Jam đã đủ {max} bài. Cảm ơn các studio!',
    places: 'Còn {left}/{max} chỗ',
    submit: 'Gửi game dự jam',
    submitHint: 'Cần tài khoản studio, người gửi từ 18 tuổi. Mỗi studio một bài.',
    update: 'Gửi bản Tết của game đã lên kệ',
    scheduleTitle: 'Lịch',
    schedule: [
        { when: '05/01/2027', what: 'Công bố, mở nhận bài' },
        { when: '05/01 – 24/01', what: 'Studio làm game (20 ngày)' },
        { when: '24/01, 23:59', what: 'Hạn chót gửi bài' },
        { when: '25/01 – 29/01', what: 'QA 4 cam kết; bài bị trả về được sửa một lần, tới 28/01' },
        { when: '30/01 – 12/02', what: 'Bài đạt lên kệ "Jam Tết", mọi người chơi miễn phí' },
        { when: '13/02 – 19/02', what: 'Tính điểm số liệu, ban giám khảo chấm' },
        { when: '20/02/2027', what: 'Công bố kết quả (Rằm tháng Giêng)' },
    ],
    whoTitle: 'Ai được dự',
    who: [
        'Studio có tài khoản Game9K; người gửi từ 18 tuổi.',
        'Mỗi studio 1 bài: game mới làm trong jam, hoặc bản Tết (chương, màn, chế độ mới) của game đã lên kệ Game9K. Hai loại chấm chung một bảng.',
        'Game chạy được trên điện thoại, có tiếng Việt. Nên gọi g9k.js (round_start, round_end); game không gọi vẫn dự được.',
        'Tối đa 40 bài. Đủ 40 thì đóng nhận bài sớm và báo ngay trên trang này.',
        'Được dùng công cụ AI, nhưng phải có quyền với mọi hình, tiếng, mã, và khai trong tờ khai quyền như bài gửi thường.',
    ],
    bannedTitle: 'Không nhận, nhất là ngày Tết',
    banned: [
        'Bầu cua, lô tô, xóc đĩa, đánh bài Tết hay bất cứ trò nào đặt cược.',
        'Lì xì ngẫu nhiên kiểu hộp quà (mở ra trúng nhiều, trúng ít). Lì xì cố định khi làm xong việc thì được.',
        'Ma quỷ, người ngoài hành tinh, chuyện kỳ bí. Không bắt làm nghi lễ tôn giáo để thắng.',
        'Quảng cáo, gọi mạng tới máy lạ, thu dữ liệu người chơi.',
        'Nhái game thương hiệu, dùng nhân vật của người khác.',
    ],
    rulesNote: 'Cùng với 14 quy tắc G9K và QA 4 cam kết như mọi game gửi Game9K.',
    rulesLink: 'Đọc 14 quy tắc G9K',
    prizesTitle: 'Giải',
    prizesLead: 'Không có giải tiền, không bình chọn công khai. Giải là quyền lợi trên trang:',
    prizes: [
        { name: 'Nhất Jam Tết', what: 'Thẻ nổi bật đầu trang chủ 14 ngày, một ngày thử thách ngày, huy hiệu studio, ưu tiên QA khi lên Launchpad.' },
        { name: 'Người chơi thương nhất', what: 'Điểm số liệu cao nhất: như trên, 7 ngày trang chủ.' },
        { name: 'Giám khảo chọn (2 giải)', what: 'Đẹp nhất và đúng tinh thần "thương nhau" nhất: kệ "Jam Tết" giữ thêm 30 ngày, huy hiệu studio.' },
        { name: 'Mọi bài đạt QA', what: 'Lên kho Game9K như game studio thường, có hồ sơ ra mắt với số liệu 14 ngày Tết.' },
    ],
    scoreTitle: 'Chấm điểm',
    score: [
        'Ban giám khảo Game9K chấm 30%: đẹp, phút đầu dễ hiểu, đúng chủ đề, tinh thần thương nhau.',
        'Số liệu chấm 70%: thời gian chơi trung bình, người chơi quay lại sau 1 ngày và sau 7 ngày, tỉ lệ mở game rồi chơi thật. So trong các bài jam.',
        'Từ 100 người chơi khác nhau mới vào xếp hạng số liệu. Không tính lượt của chính studio, tài khoản mới tạo dưới 24 giờ, lượt bất thường; mỗi người tính tối đa 60 phút một game.',
        'Điểm jam chỉ hiện từ ngày công bố, để studio làm game hay chứ không chạy theo con số.',
    ],
    judges: 'Ban giám khảo Game9K',
    gridTitle: 'Bài dự jam',
    gridLead: 'Sắp ngẫu nhiên, đổi mỗi ngày, để bài nào cũng có lượt đứng đầu.',
    filterLabel: 'Lọc theo thể loại',
    filterAll: 'Tất cả',
    by: 'của {studio}',
    players: '{n} người chơi',
    avgTime: 'TB {n} phút',
    play: 'Chơi',
    empty: 'Các game đang qua QA. Kệ mở từ 30/01/2027.',
    scoresHidden: 'Điểm jam công bố ngày 20/02/2027.',
    finalScore: 'Điểm jam {score}',
    badge: 'Chơi xong một lượt ở 5 game jam khác nhau để nhận huy hiệu "Đi chợ Jam Tết".',
    rulesFold: 'Lịch và luật jam',
    backEvent: 'Sự kiện Tết Đinh Mùi 2027',
};

const en: typeof vi = {
    kicker: 'Game Jam for studios',
    title: 'Tết Game Jam 2027',
    lead: 'Vietnamese studios make games on the theme "Together" for Tết 2027 (Year of the Goat). Every game passes Game9K QA before it reaches the shelf, and everyone plays free for the 14 days of Tết.',
    themeLabel: 'Theme',
    theme: 'Together',
    themeIdeas: 'Coming home, wrapping rice cakes, cleaning the house for Tết, the flower market, New Year wishes to grandparents, planting a tree in spring. Studios interpret it freely.',
    phase: {
        soon: 'Entries open 5 Jan 2027',
        open: 'Taking entries · deadline 23:59 on 24 Jan',
        review: 'In QA · shelf opens 30 Jan',
        play: 'Play now · until 12 Feb',
        judging: 'Scoring · results on 20 Feb',
        results: 'Results are out',
    },
    full: 'The jam is full with {max} games. Thank you, studios!',
    places: '{left}/{max} places left',
    submit: 'Enter a game',
    submitHint: 'You need a studio account and must be 18 or over. One game per studio.',
    update: 'Enter a Tết edition of a game on the shelf',
    scheduleTitle: 'Schedule',
    schedule: [
        { when: '5 Jan 2027', what: 'Announcement, entries open' },
        { when: '5 – 24 Jan', what: 'Studios make their games (20 days)' },
        { when: '24 Jan, 23:59', what: 'Entry deadline' },
        { when: '25 – 29 Jan', what: 'QA on the 4 commitments; a game sent back may be fixed once, until 28 Jan' },
        { when: '30 Jan – 12 Feb', what: 'Games that pass go on the "Tết Jam" shelf; everyone plays free' },
        { when: '13 – 19 Feb', what: 'Data scores worked out, judges mark the games' },
        { when: '20 Feb 2027', what: 'Results announced (first full moon of the year)' },
    ],
    whoTitle: 'Who can enter',
    who: [
        'Studios with a Game9K account; the person sending must be 18 or over.',
        'One game per studio: a new game made during the jam, or a Tết edition (new chapter, level or mode) of a game already on Game9K. Both are ranked on the same board.',
        'The game runs on phones and has Vietnamese. Calling g9k.js (round_start, round_end) is recommended; games without it can still enter.',
        'At most 40 games. Once there are 40, entries close early and this page says so.',
        'AI tools are allowed, but you must hold the rights to every image, sound and line of code, and declare them in the rights form as for any game.',
    ],
    bannedTitle: 'Not accepted, especially at Tết',
    banned: [
        'Bầu cua, lô tô, xóc đĩa, Tết card games, or any game with betting.',
        'Random lucky money like a loot box (open it and win a lot or a little). Fixed lucky money for finishing a task is fine.',
        'Ghosts and demons, aliens, the occult. No religious ritual as a way to win.',
        'Ads, calls to unknown servers, collecting player data.',
        'Copies of branded games, other people’s characters.',
    ],
    rulesNote: 'On top of the 14 G9K rules and the 4-commitment QA every game on Game9K goes through.',
    rulesLink: 'Read the 14 G9K rules',
    prizesTitle: 'Prizes',
    prizesLead: 'No prize money and no public vote. Prizes are places on the site:',
    prizes: [
        { name: 'Tết Jam winner', what: 'Featured card at the top of the home page for 14 days, one daily challenge day, a studio badge, priority QA on Launchpad.' },
        { name: 'Players’ favourite', what: 'Highest data score: as above, 7 days on the home page.' },
        { name: 'Judges’ picks (2)', what: 'Most beautiful and most in the spirit of kindness: 30 more days on the "Tết Jam" shelf, a studio badge.' },
        { name: 'Every game that passes QA', what: 'Joins the Game9K library like any studio game, with a launch dossier holding its 14 days of Tết numbers.' },
    ],
    scoreTitle: 'Scoring',
    score: [
        'The Game9K judges give 30%: looks, a clear first minute, the theme, the spirit of kindness.',
        'Data gives 70%: average play time, players coming back after 1 day and after 7 days, the share who open the game and really play. Compared among jam games.',
        'A game needs 100 different players to enter the data ranking. Plays by the studio itself, accounts under 24 hours old and unusual plays do not count; each player counts for at most 60 minutes per game.',
        'Jam scores only show from results day, so studios make good games instead of chasing numbers.',
    ],
    judges: 'Game9K judges',
    gridTitle: 'Jam games',
    gridLead: 'Shuffled, with a new order every day, so every game gets its turn at the top.',
    filterLabel: 'Filter by genre',
    filterAll: 'All',
    by: 'by {studio}',
    players: '{n} players',
    avgTime: 'avg {n} min',
    play: 'Play',
    empty: 'The games are in QA. The shelf opens on 30 Jan 2027.',
    scoresHidden: 'Jam scores are announced on 20 Feb 2027.',
    finalScore: 'Jam score {score}',
    badge: 'Finish one round in 5 different jam games to earn the "Tết Jam market stroll" badge.',
    rulesFold: 'Jam schedule and rules',
    backEvent: 'Tết 2027 event',
};

export type JamCopy = typeof vi;

const loaders: Record<Exclude<LocaleCode, 'vi' | 'en'>, () => Promise<{ default: JamCopy }>> = {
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

/** The page's wording in one language (server only: the page sends no wording to the browser). */
export async function jamCopy(locale: LocaleCode): Promise<JamCopy> {
    if (locale === 'vi') return vi;
    if (locale === 'en') return en;
    return (await loaders[locale]()).default;
}

/** For tests and tools: the two languages that ship with the page. */
export const JAM_COPY_VI = vi;
export const JAM_COPY_EN = en;
