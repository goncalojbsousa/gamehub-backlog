/**
 * Wording of the jam pages (/jams/<slug>), docs/nghiep-vu/70-game-jam-tet-2027.md (shared rules) and
 * 73-hoi-lam-game-giang-sinh-2026.md. What every jam shares is at the top; what is a jam's own (name,
 * theme, its season's don'ts) is under `jams`, by slug. Schedule dates are never typed in: the page fills
 * {date}, {days} and {fix} from src/lib/jams/rules.ts.
 *
 * The page is drawn on the server: Vietnamese and English are here, the other ten languages in
 * copy-locales/, loaded by the server for that language only (nothing is sent to the browser).
 *
 * Rules: no prize money, no paid entry, no virtual currency (docs/quy-tac/02). The mascot is always "Chip".
 * An empty `note` is not drawn. {badge} is the badge's name, kept only in the catalogue (badge.jamMarket….name).
 */
import type { LocaleCode } from '@/src/constants/locales';

const vi = {
    kicker: 'Game Jam cho studio',
    themeLabel: 'Chủ đề',
    phase: {
        soon: 'Mở nhận bài {date}',
        open: 'Đang nhận bài · hạn chót 23:59 ngày {date}',
        review: 'Đang QA · kệ mở {date}',
        play: 'Đang chơi · tới hết {date}',
        judging: 'Đang chấm điểm · công bố {date}',
        results: 'Đã có kết quả',
    },
    full: 'Hội đã đủ {max} bài. Cảm ơn các studio!',
    places: 'Còn {left}/{max} chỗ',
    submit: 'Gửi game dự hội',
    submitHint: 'Cần tài khoản studio, người gửi từ 18 tuổi. Mỗi studio một bài.',
    starter: {
        title: 'Chưa biết bắt đầu từ đâu?',
        text: 'Bộ mẫu khởi đầu có sẵn một game nhỏ đã nối g9k.js, sửa lại là thành game của bạn.',
        link: 'Mở bộ mẫu khởi đầu',
    },
    scheduleTitle: 'Lịch',
    schedule: [
        'Công bố chủ đề, mở nhận bài',
        'Studio làm game ({days} ngày); gửi bản mới không mất suất',
        'Hạn chót gửi bài',
        'QA 4 cam kết; bài bị trả về được sửa một lần, tới hết {fix}',
        'Bài đạt lên kệ; mọi người chơi miễn phí và bình chọn "Người chơi chọn"',
        'Tính điểm số liệu, ban giám khảo chấm',
        'Công bố kết quả',
    ],
    whoTitle: 'Ai được dự',
    who: [
        'Studio có tài khoản Game9K; người gửi từ 18 tuổi.',
        'Mỗi studio 1 bài: game mới làm trong hội, hoặc game đã lên kệ Game9K có thêm màn, chế độ hay sự kiện mới đáng kể theo chủ đề. Chỉ thay vỏ, đổi ảnh bìa hay màn hình tiêu đề thì không tính. Hai loại chấm chung một bảng.',
        'Cập nhật không mất suất: studio gửi bản mới được tới hạn chót, bài dự thi luôn là bản đang chạy.',
        'Studio dự được cả hai hội ({jams}), mỗi hội một bài. Một game không dự hai hội.',
        'Game chạy được trên điện thoại, có tiếng Việt. Nên gọi g9k.js (round_start, round_end); game không gọi vẫn dự được.',
        'Tối đa 40 bài. Đủ 40 thì đóng nhận bài sớm và báo ngay trên trang này.',
        'Được dùng công cụ AI, nhưng phải có quyền với mọi hình, tiếng, mã, và khai trong tờ khai quyền như bài gửi thường.',
        'Bài có kiến thức khoa học, lịch sử hay địa lý được kiểm chứng trong đợt QA. Sai thì được sửa một lần; sửa không đạt thì không lên kệ của hội.',
        'Trang hội ghi tên người dùng của các thành viên studio, không ghi tên thật.',
        'Game có link chơi thử riêng ở trang Studio: chỉ thành viên studio mở được.',
        'Game tự làm của Game9K không dự, vì Game9K là ban tổ chức.',
    ],
    bannedTitle: 'Không nhận',
    banned: [
        'Ma quỷ, người ngoài hành tinh, chuyện kỳ bí. Không bắt làm nghi lễ tôn giáo để thắng.',
        'Quảng cáo, gọi mạng tới máy lạ, thu dữ liệu người chơi.',
        'Nhái game thương hiệu, dùng nhân vật của người khác.',
    ],
    rulesNote: 'Cùng với 14 quy tắc G9K và QA 4 cam kết như mọi game gửi Game9K.',
    rulesLink: 'Đọc 14 quy tắc G9K',
    prizesTitle: 'Giải',
    prizesLead: 'Không có giải tiền. Giải là quyền lợi trên trang:',
    prizes: [
        {
            name: 'Giải Nhất',
            what: 'Thẻ nổi bật đầu trang chủ 14 ngày, một ngày thử thách ngày, huy hiệu studio, ưu tiên QA khi lên Launchpad.',
        },
        {
            name: 'Người chơi thương nhất',
            what: 'Điểm số liệu cao nhất: như trên, 7 ngày trang chủ.',
        },
        {
            name: 'Người chơi chọn',
            what: 'Nhiều phiếu hợp lệ nhất: thẻ nổi bật trang chủ 7 ngày, huy hiệu studio. Mỗi tài khoản một phiếu mỗi ngày, chỉ cho game đã chơi hết một lượt; số phiếu không hiện tới ngày công bố.',
        },
        {
            name: 'Giám khảo chọn (2 giải)',
            what: 'Đẹp nhất và đúng tinh thần "thương nhau" nhất: ở lại trên kệ của hội thêm 30 ngày, huy hiệu studio.',
        },
        {
            name: 'Mọi bài đạt QA',
            what: 'Lên kho Game9K như game studio thường, có hồ sơ ra mắt với số liệu những ngày chơi của hội.',
        },
    ],
    scoreTitle: 'Chấm điểm',
    score: [
        'Số liệu 60%: thời gian chơi trung bình, người chơi quay lại sau 1 ngày và sau 7 ngày, tỉ lệ mở game rồi chơi thật. So trong các bài của hội.',
        'Ban giám khảo có 3 người: Game9K, một giáo sư hoặc tiến sĩ, và một người làm game.',
        'Ban giám khảo Game9K 25%: đẹp, phút đầu dễ hiểu, tinh thần thương nhau.',
        'Chủ đề 15%: chủ đề là một phần của cách chơi, không chỉ là hình trang trí.',
        'Từ 100 người chơi khác nhau mới vào xếp hạng số liệu. Không tính lượt của chính studio, tài khoản mới tạo dưới 24 giờ, lượt bất thường; mỗi người tính tối đa 60 phút một game.',
        'Điểm chỉ hiện từ ngày công bố, để studio làm game hay chứ không chạy theo con số.',
    ],
    judges: 'Ban giám khảo Game9K',
    vote: {
        title: 'Bầu "Người chơi chọn"',
        lead: 'Mỗi ngày một phiếu cho cả hội, dành cho game bạn đã chơi hết một lượt. Số phiếu chỉ hiện ngày công bố.',
        signIn: 'Đăng nhập để bầu. Chơi thì không cần tài khoản.',
        none: 'Chơi hết một lượt một game bên dưới, rồi quay lại đây để bầu.',
        send: 'Bầu cho game này',
        done: 'Hôm nay bạn đã bầu cho {game}. Cảm ơn bạn! Ngày mai bạn bầu tiếp được.',
        tooNew: 'Tài khoản cần có từ 7 ngày mới bầu được. Bạn cứ chơi trước nhé.',
        error: 'Chưa gửi được phiếu. Bạn thử lại nhé.',
    },
    gridTitle: 'Bài dự hội',
    gridLead: 'Sắp ngẫu nhiên, đổi mỗi ngày, để bài nào cũng có lượt đứng đầu.',
    filterLabel: 'Lọc theo thể loại',
    filterAll: 'Tất cả',
    by: 'của {studio}',
    players: '{n} người chơi',
    avgTime: 'TB {n} phút',
    voteCount: '{n} phiếu',
    empty: 'Các game đang qua QA. Kệ mở từ {date}.',
    scoresHidden: 'Điểm của hội công bố ngày {date}.',
    finalScore: 'Điểm {score}',
    badge: 'Chơi xong một lượt ở 5 game khác nhau của hội để nhận huy hiệu "{badge}".',
    rulesFold: 'Lịch và luật của hội',
    jams: {
        'christmas-2026': {
            title: 'Hội làm game Giáng Sinh 2026',
            alias: 'Game Jam Giáng Sinh 2026',
            lead: 'Studio làm game về một món quà cho người khác. Mọi bài qua QA của Game9K rồi mới lên kệ, người chơi chơi miễn phí từ 08/01 đến 18/01/2027.',
            theme: 'Món quà trao tay',
            themeIdeas: 'Một món quà cho người khác, một việc tốt bất ngờ, mang ấm áp tới ai đó trong đêm đông. Studio diễn giải tự do.',
            update: 'Gửi bản Giáng Sinh của game đã lên kệ',
            banned: [
                'Cờ bạc, đánh bài hay bất cứ trò nào đặt cược.',
                'Quà ngẫu nhiên kiểu "mở quà trúng thưởng". Quà trong game phải cố định và biết trước.',
                'Câu hỏi hay chấm điểm về đức tin, game đố Kinh Thánh, trích nguyên văn Kinh Thánh.',
                'Thưởng cho việc đạo (đi lễ, cầu nguyện), chê đạo khác.',
            ],
            note: 'Mùa lễ mời mọi người: ai cũng chơi được, không cần theo đạo nào. Ông già Noel, tuần lộc, cây thông, tuyết, quà, đèn đều dùng được.',
            backEvent: 'Sự kiện Giáng Sinh 2026',
        },
        'lunar-new-year-2027': {
            title: 'Hội làm game Tết 2027',
            alias: 'Game Jam Tết 2027',
            lead: 'Studio Việt làm game chủ đề "Sum họp" cho Tết Đinh Mùi. Mọi bài qua QA của Game9K rồi mới lên kệ, người chơi chơi miễn phí trong 14 ngày Tết.',
            theme: 'Sum họp',
            themeIdeas: 'Về nhà, gói bánh, dọn nhà đón Tết, chợ hoa, chúc Tết ông bà, trồng cây đầu xuân. Studio diễn giải tự do.',
            update: 'Gửi bản Tết của game đã lên kệ',
            banned: [
                'Bầu cua, lô tô, xóc đĩa, đánh bài Tết hay bất cứ trò nào đặt cược.',
                'Lì xì ngẫu nhiên kiểu hộp quà (mở ra trúng nhiều, trúng ít). Lì xì cố định khi làm xong việc thì được.',
            ],
            note: '',
            backEvent: 'Sự kiện Tết Đinh Mùi 2027',
        },
    },
};

const en: typeof vi = {
    kicker: 'Game Jam for studios',
    themeLabel: 'Theme',
    phase: {
        soon: 'Entries open {date}',
        open: 'Taking entries · deadline 23:59 on {date}',
        review: 'In QA · shelf opens {date}',
        play: 'Play now · until {date}',
        judging: 'Scoring · results on {date}',
        results: 'Results are out',
    },
    full: 'The jam is full with {max} games. Thank you, studios!',
    places: '{left}/{max} places left',
    submit: 'Enter a game',
    submitHint: 'You need a studio account and must be 18 or over. One game per studio.',
    starter: {
        title: 'Not sure where to start?',
        text: 'The starter kit holds a small game already connected to g9k.js; change it into your own.',
        link: 'Open the starter kit',
    },
    scheduleTitle: 'Schedule',
    schedule: [
        'Theme announced, entries open',
        'Studios make their games ({days} days); sending a new build keeps your place',
        'Entry deadline',
        'QA on the 4 commitments; a game sent back may be fixed once, until {fix}',
        'Games that pass go on the shelf; everyone plays free and votes for the players’ choice',
        'Data scores worked out, judges mark the games',
        'Results announced',
    ],
    whoTitle: 'Who can enter',
    who: [
        'Studios with a Game9K account; the person sending must be 18 or over.',
        'One game per studio: a new game made during the jam, or a game already on Game9K with a substantial new level, mode or event on the theme. A new skin, cover or title screen alone does not count. Both are ranked on the same board.',
        'Updating keeps your place: send new builds until the deadline, and your entry is always the build that is live.',
        'A studio can enter both jams ({jams}) with one game each. The same game cannot enter both.',
        'The game runs on phones and has Vietnamese. Calling g9k.js (round_start, round_end) is recommended; games without it can still enter.',
        'At most 40 games. Once there are 40, entries close early and this page says so.',
        'AI tools are allowed, but you must hold the rights to every image, sound and line of code, and declare them in the rights form as for any game.',
        'Games with science, history or geography facts are fact-checked during QA. Mistakes may be fixed once; a game that still fails does not go on the jam’s shelf.',
        'The jam page lists the usernames of the studio’s members, never their real names.',
        'Each game has a private trial link on the Studio page: only the studio’s members can open it.',
        'Game9K’s own games do not enter, because Game9K is the organiser.',
    ],
    bannedTitle: 'Not accepted',
    banned: [
        'Ghosts and demons, aliens, the occult. No religious ritual as a way to win.',
        'Ads, calls to unknown servers, collecting player data.',
        'Copies of branded games, other people’s characters.',
    ],
    rulesNote: 'On top of the 14 G9K rules and the 4-commitment QA every game on Game9K goes through.',
    rulesLink: 'Read the 14 G9K rules',
    prizesTitle: 'Prizes',
    prizesLead: 'No prize money. Prizes are places on the site:',
    prizes: [
        {
            name: 'First prize',
            what: 'Featured card at the top of the home page for 14 days, one daily challenge day, a studio badge, priority QA on Launchpad.',
        },
        {
            name: 'Players’ favourite',
            what: 'Highest data score: as above, 7 days on the home page.',
        },
        {
            name: 'Players’ choice',
            what: 'Most valid votes: featured card on the home page for 7 days, a studio badge. One vote per account per day, only for a game you have finished a round of; vote counts stay hidden until results day.',
        },
        {
            name: 'Judges’ picks (2)',
            what: 'Most beautiful and most in the spirit of kindness: 30 more days on the jam’s shelf, a studio badge.',
        },
        {
            name: 'Every game that passes QA',
            what: 'Joins the Game9K library like any studio game, with a launch dossier holding its numbers from the play days.',
        },
    ],
    scoreTitle: 'Scoring',
    score: [
        'Data 60%: average play time, players coming back after 1 day and after 7 days, the share who open the game and really play. Compared among jam games.',
        'There are 3 judges: Game9K, a professor or PhD, and a game maker.',
        'Game9K judges 25%: looks, a clear first minute, the spirit of kindness.',
        'Theme 15%: the theme is part of how the game plays, not only decoration.',
        'A game needs 100 different players to enter the data ranking. Plays by the studio itself, accounts under 24 hours old and unusual plays do not count; each player counts for at most 60 minutes per game.',
        'Jam scores only show from results day, so studios make good games instead of chasing numbers.',
    ],
    judges: 'Game9K judges',
    vote: {
        title: 'Vote for the players’ choice',
        lead: 'One vote a day for the whole jam, for a game you have finished a round of. Counts show on results day only.',
        signIn: 'Sign in to vote. Playing needs no account.',
        none: 'Finish a round of any game below, then come back here to vote.',
        send: 'Vote for this game',
        done: 'You voted for {game} today. Thank you! You can vote again tomorrow.',
        tooNew: 'Accounts can vote once they are 7 days old. Enjoy the games in the meantime.',
        error: 'Your vote was not sent. Please try again.',
    },
    gridTitle: 'Jam games',
    gridLead: 'Shuffled, with a new order every day, so every game gets its turn at the top.',
    filterLabel: 'Filter by genre',
    filterAll: 'All',
    by: 'by {studio}',
    players: '{n} players',
    avgTime: 'avg {n} min',
    voteCount: '{n} votes',
    empty: 'The games are in QA. The shelf opens on {date}.',
    scoresHidden: 'Jam scores are announced on {date}.',
    finalScore: 'Jam score {score}',
    badge: 'Finish one round in 5 different jam games to earn the "{badge}" badge.',
    rulesFold: 'Jam schedule and rules',
    jams: {
        'christmas-2026': {
            title: 'Christmas 2026 Game Jam',
            alias: 'Christmas Game Jam 2026',
            lead: 'Studios make games about a gift for someone else. Every game passes Game9K QA before it reaches the shelf, and everyone plays free from 8 to 18 January 2027.',
            theme: 'A gift for someone',
            themeIdeas: 'A present for another person, an unexpected good deed, bringing warmth to someone on a winter night. Studios interpret it freely.',
            update: 'Enter a Christmas edition of a game on the shelf',
            banned: [
                'Gambling, card games, or any game with betting.',
                'Random gifts, like a present that may or may not hold a prize. Gifts in the game must be fixed and known in advance.',
                'Questions or scores about faith, Bible quizzes, word-for-word Bible quotes.',
                'Rewards for religious acts (going to church, praying), speaking ill of any religion.',
            ],
            note: 'The season welcomes everyone: anyone can play, whatever they believe. Santa, reindeer, fir trees, snow, presents and lights are all fine.',
            backEvent: 'Christmas 2026 event',
        },
        'lunar-new-year-2027': {
            title: 'Lunar New Year 2027 Game Jam',
            alias: 'Tết Game Jam 2027',
            lead: 'Vietnamese studios make games on the theme "Together" for Tết 2027 (Year of the Goat). Every game passes Game9K QA before it reaches the shelf, and everyone plays free for the 14 days of Tết.',
            theme: 'Together',
            themeIdeas: 'Coming home, wrapping rice cakes, cleaning the house for Tết, the flower market, New Year wishes to grandparents, planting a tree in spring. Studios interpret it freely.',
            update: 'Enter a Tết edition of a game on the shelf',
            banned: [
                'Bầu cua, lô tô, xóc đĩa, Tết card games, or any game with betting.',
                'Random lucky money like a loot box (open it and win a lot or a little). Fixed lucky money for finishing a task is fine.',
            ],
            note: '',
            backEvent: 'Tết 2027 event',
        },
    },
};

export type JamCopy = typeof vi;
/** One jam's own words. */
export type JamOwnCopy = { [K in keyof JamCopy['jams']['christmas-2026']]: JamCopy['jams']['christmas-2026'][K] };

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
