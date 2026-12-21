/**
 * Wording of the public submit page (/studio/submit, 21/12/2026): criteria, tabs,
 * the 3 steps, the studio picker and the game's stage. Kept apart from the studio
 * copy so /studio does not carry it. Vietnamese and English ship with the page;
 * the other ten languages are in copy-locales/, loaded when chosen.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    subTitle: 'Gửi game lên Game9K',
    subLead: 'Đưa game HTML5 của bạn tới người chơi và các gia đình. Người thật xem từng game trong 5 ngày làm việc trước khi lên kệ. Không mất phí, không độc quyền.',
    tabNew: 'Gửi game mới',
    tabUpdate: 'Cập nhật game',
    welcomeTitle: 'Game9K chào đón',
    welcome: [
        'Game HTML5 của studio, nhóm hay một người, ở Việt Nam hay nơi khác, kể cả người mới làm game.',
        'Bản mẫu đã chơi được, game đang thử nghiệm, đang gọi vốn hoặc đã phát hành.',
        'Game dễ hiểu trong một phút, chơi được trên điện thoại, hợp với cả nhà.',
        'Game đã có ở nơi khác: Game9K không đòi độc quyền.',
    ],
    notFitTitle: 'Game9K không nhận',
    notFit: [
        'Game bài, cá cược, casino, vòng quay may mắn, hộp quà ngẫu nhiên, kể cả bằng tiền ảo.',
        'Crypto, NFT, token, "chơi để kiếm tiền".',
        'Máu me, nội dung người lớn, lời lẽ thô tục trong game cho mọi lứa tuổi.',
        'Người ngoài hành tinh và chuyện kỳ bí chưa kiểm chứng.',
        'Game chép tên, nhân vật, hình hay màn chơi của game khác, kể cả khi đổi tên.',
        'Ý tưởng chưa chơi được: cần ít nhất một bản mẫu có link https://.',
    ],
    techTitle: 'Yêu cầu kỹ thuật',
    startTitle: 'Gửi game trong 3 bước',
    start: [
        'Đăng nhập Game9K. Người gửi game cần từ 18 tuổi.',
        'Mở studio: nhập tên và email liên hệ. Không cần mã mời.',
        'Dán link game. Máy kiểm tra ngay, rồi bạn bấm gửi.',
    ],
    pickTitle: 'Gửi game cho studio nào?',
    noStudioTitle: 'Bạn chưa có studio',
    noStudio: 'Mở studio mất chừng một phút, không cần mã mời. Xong bạn quay lại đây để gửi game.',
    openStudio: 'Mở studio',
    updLead: 'Chọn game bạn muốn cập nhật.',
    updBuild: 'Gửi bản mới',
    updWaiting: 'Đang chờ kiểm tra',
    updNone: 'Chưa có game nào để cập nhật. Game bạn đã gửi sẽ hiện ở đây.',
    stageLabel: 'Tình trạng game',
    stagePick: 'Chọn tình trạng',
    stage: { PROTOTYPE: 'Bản mẫu chơi được', TESTING: 'Đang thử nghiệm', FUNDING: 'Đang gọi vốn', RELEASED: 'Đã phát hành' },
    stageHint: 'Bản mẫu và game đang gọi vốn đều được nhận. Khi game đã lên kệ, bạn lên kế hoạch phiên bản tiếp theo ở Launchpad.',
};

export type SubmitCopy = typeof vi;

const en: SubmitCopy = {
    subTitle: 'Submit a game to Game9K',
    subLead: 'Bring your HTML5 game to players and families. A real person checks every game within 5 working days before it goes on the shelf. Free, and never exclusive.',
    tabNew: 'New game',
    tabUpdate: 'Update a game',
    welcomeTitle: 'Game9K welcomes',
    welcome: [
        'HTML5 games from studios, teams or one person, in Vietnam or anywhere, first-time makers included.',
        'Playable prototypes, games in testing, games raising money and released games.',
        'Games you understand in a minute, playable on a phone, fine for the whole family.',
        'Games that are already elsewhere: Game9K never asks for exclusivity.',
    ],
    notFitTitle: 'Game9K does not take',
    notFit: [
        'Card games, betting, casino, lucky wheels or loot boxes, play money included.',
        'Crypto, NFTs, tokens or "play to earn".',
        'Gore, adult content or crude language in an all-ages game.',
        'Aliens and unverified mysteries.',
        'Games that copy the name, characters, art or levels of another game, even renamed.',
        'Ideas that cannot be played yet: send at least a prototype with an https:// link.',
    ],
    techTitle: 'Technical requirements',
    startTitle: 'Submit a game in 3 steps',
    start: [
        'Sign in to Game9K. You must be 18 or over to submit a game.',
        'Open a studio: enter a name and a contact email. No invite code needed.',
        'Paste the game link. It is checked at once, then you press send.',
    ],
    pickTitle: 'Which studio is this game for?',
    noStudioTitle: 'You have no studio yet',
    noStudio: 'Opening a studio takes about a minute and needs no invite code. Then come back here to submit your game.',
    openStudio: 'Open a studio',
    updLead: 'Pick the game you want to update.',
    updBuild: 'Send a new build',
    updWaiting: 'Waiting for review',
    updNone: 'No game to update yet. Games you have sent will show here.',
    stageLabel: 'Game stage',
    stagePick: 'Choose a stage',
    stage: { PROTOTYPE: 'Playable prototype', TESTING: 'In testing', FUNDING: 'Raising money', RELEASED: 'Released' },
    stageHint: 'Prototypes and games raising money are welcome. Once the game is on the shelf, plan its next version on Launchpad.',
};

const loaders: CopyLoaders<SubmitCopy> = {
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

export function useSubmitCopy(): SubmitCopy {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}
