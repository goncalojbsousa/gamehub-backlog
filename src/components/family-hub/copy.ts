/** Wording of /family · Gia đình & Kids (owner 20/12/2026): the hero, the game rows and the parents' zone. Vietnamese and English here; the other ten in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Gia đình & Kids',
    lead: 'Game đúng tuổi cho bé, game cả nhà chơi cùng nhau, và một khu riêng cho ba mẹ.',
    play: 'Chơi ngay',
    parents: 'Khu phụ huynh',
    promises: ['Chỉ game mọi lứa tuổi', 'Không game bài, may rủi', 'Ba mẹ đặt giờ chơi cho con'],
    sceneAlt: 'Họ nhà Cún của Chip vui chơi ngoài trời trên Trái Đất: dã ngoại, đá bóng, thả diều.',
    gamesTitle: 'Chọn game cho cả nhà',
    rows: {
        little: { title: 'Cho bé', sub: 'Game làm riêng cho trẻ nhỏ' },
        together: { title: 'Chơi cùng nhau', sub: 'Hai người trên một máy: ba mẹ với con, anh với em' },
        learn: { title: 'Học mà chơi', sub: 'Trí nhớ, con số, chữ và tư duy' },
        calm: { title: 'Nhẹ nhàng', sub: 'Giải đố thong thả cho lúc nghỉ' },
        move: { title: 'Vận động', sub: 'Thể thao và đua xe cho mọi tuổi' },
    },
    parentsLead: 'Lập nhóm gia đình, đồng hành giờ chơi của con và xem trước mọi câu Chip trả lời con.',
    jump: { group: 'Nhóm gia đình', room: 'Phòng phụ huynh', chip: 'Hỏi Chip' },
    roomTitle: 'Phòng phụ huynh',
    roomText: 'Nằm trong mỗi nhóm gia đình. Ba mẹ thấy hôm nay con chơi game nào, bao lâu, và đặt số phút mỗi ngày. Con tự bật “Cho ba mẹ đồng hành” nên người lạ không giả làm gia đình được.',
    roomGuide: 'Hướng dẫn cho ba mẹ',
};

const en: typeof vi = {
    title: 'Family & Kids',
    lead: 'Games right for children, games the whole family plays together, and a corner just for parents.',
    play: 'Play now',
    parents: 'For parents',
    promises: ['Only games for all ages', 'No card games or games of chance', 'Parents set the play time'],
    sceneAlt: 'Chip’s family playing outdoors on Earth: a picnic, a ball game and a kite.',
    gamesTitle: 'Games for the whole family',
    rows: {
        little: { title: 'For little ones', sub: 'Games made for young children' },
        together: { title: 'Play together', sub: 'Two on one device: a parent and a child, two siblings' },
        learn: { title: 'Learn through play', sub: 'Memory, numbers, words and thinking' },
        calm: { title: 'Calm', sub: 'Unhurried puzzles for a quiet moment' },
        move: { title: 'On the move', sub: 'Sports and racing for every age' },
    },
    parentsLead: 'Start a family group, follow your child’s play time and preview every answer Chip gives your child.',
    jump: { group: 'Family groups', room: 'Parents’ room', chip: 'Ask Chip' },
    roomTitle: 'Parents’ room',
    roomText: 'It is inside each family group. Parents see which games their child played today and for how long, and set the minutes per day. Your child turns on “Let my parents follow along” themselves, so a stranger cannot pose as family.',
    roomGuide: 'Guide for parents',
};

export type FamilyHubCopy = typeof vi;

const loaders: CopyLoaders<FamilyHubCopy> = {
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

export function useFamilyHubCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
