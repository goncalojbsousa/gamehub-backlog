/** Wording for family groups (parents, play time, games sent), Vietnamese and English in the page; the other ten in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    peopleTitle: 'Ba mẹ và con',
    parent: 'ba mẹ',
    child: 'dưới 18 tuổi',
    you: 'bạn',
    makeParent: 'Đặt làm ba mẹ',
    unmakeParent: 'Bỏ vai ba mẹ',
    parentRule: 'Chủ nhóm chọn ai là ba mẹ. Người đó phải từ 18 tuổi theo năm sinh trong tài khoản.',
    noParent: 'Nhóm chưa có ba mẹ. Chủ nhóm bấm “Đặt làm ba mẹ” cạnh tên người lớn.',
    guideTitle: 'Cho ba mẹ đồng hành',
    guideText: 'Khi bật, ba mẹ trong nhóm này thấy hôm nay bạn chơi game nào, bao nhiêu phút, và đặt được số phút mỗi ngày. Bạn tắt lúc nào cũng được; ba mẹ sẽ thấy là bạn đã tắt.',
    guideParents: 'Ba mẹ trong nhóm: {n}.',
    today: 'Hôm nay {n} phút',
    limit: 'Tối đa mỗi ngày',
    minutes: '{n} phút',
    weekTitle: '7 ngày qua',
    noPlay: 'Hôm nay chưa chơi.',
    notGuided: 'Chưa bật “Cho ba mẹ đồng hành”. Hãy cùng con mở nhóm này trên máy của con và bật lên.',
    giftsTitle: 'Game gửi cho nhau',
    giftsEmpty: 'Chưa có game nào. Mở một game, bấm “Chia sẻ”, rồi chọn người nhà.',
    pickGame: 'Chọn game để gửi',
    giftTo: 'Bạn gửi {n}',
    giftFrom: '{n} gửi bạn',
    played: 'Đã chơi',
    waiting: 'Chưa chơi',
    away: 'Đã cất',
    play: 'Chơi',
    putAway: 'Cất',
    notes: { TRY: 'Thử game này nhé!', TOGETHER: 'Mình cùng chơi game này nhé!', BEAT: 'Đố vượt qua kỷ lục này!', RELAX: 'Chơi nhẹ nhàng cho vui nhé.' },
    inboxTitle: 'Người nhà gửi cho bạn',
    sendTitle: 'Gửi thẳng cho người nhà',
    sendNote: 'Lời nhắn',
    sent: 'Đã gửi cho {n}. Game sẽ hiện ở trang chủ của người nhận.',
    errors: {
        'family.only_adult': 'Người này chưa khai năm sinh, hoặc dưới 18 tuổi.',
        'family.only_child': 'Chỉ tài khoản dưới 18 tuổi mới cần bật mục này.',
        'family.no_game': 'Game này không còn chơi được.',
        'family.too_old': 'Người nhận chưa đủ tuổi chơi game này.',
        'friends.slow_down': 'Hôm nay bạn đã gửi đủ 20 game. Mai gửi tiếp nhé.',
    } as Record<string, string>,
    failed: 'Chưa được. Bạn thử lại nhé.',
};

const en: typeof vi = {
    peopleTitle: 'Parents and children',
    parent: 'parent',
    child: 'under 18',
    you: 'you',
    makeParent: 'Make a parent',
    unmakeParent: 'Remove as parent',
    parentRule: 'The group’s owner chooses the parents. A parent must be 18 or older by the birth year on their account.',
    noParent: 'This group has no parent yet. The owner can press “Make a parent” next to an adult’s name.',
    guideTitle: 'Let my parents follow along',
    guideText: 'When this is on, the parents in this group see which games you played today and for how long, and can set your minutes per day. You can turn it off at any time; they will see that it is off.',
    guideParents: 'Parents in this group: {n}.',
    today: '{n} minutes today',
    limit: 'Most per day',
    minutes: '{n} minutes',
    weekTitle: 'Last 7 days',
    noPlay: 'No play today.',
    notGuided: '“Let my parents follow along” is off. Open this group together on your child’s device and turn it on.',
    giftsTitle: 'Games sent to each other',
    giftsEmpty: 'No games yet. Open a game, press “Share”, then choose a family member.',
    pickGame: 'Choose a game to send',
    giftTo: 'You sent {n}',
    giftFrom: '{n} sent you',
    played: 'Played',
    waiting: 'Not played yet',
    away: 'Put away',
    play: 'Play',
    putAway: 'Put away',
    notes: { TRY: 'Try this one!', TOGETHER: 'Let’s play this together!', BEAT: 'Can you beat this record?', RELAX: 'Something gentle to play.' },
    inboxTitle: 'From your family',
    sendTitle: 'Send straight to family',
    sendNote: 'Message',
    sent: 'Sent to {n}. The game will show on their home page.',
    errors: {
        'family.only_adult': 'This person has not given a birth year, or is under 18.',
        'family.only_child': 'Only accounts under 18 need this.',
        'family.no_game': 'This game can no longer be played.',
        'family.too_old': 'This person is too young for this game.',
        'friends.slow_down': 'You have sent 20 games today. Send more tomorrow.',
    },
    failed: 'That did not work. Please try again.',
};

export type FamilyCopy = typeof vi;

const loaders: CopyLoaders<FamilyCopy> = {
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

export function useFamilyCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

export const put = (text: string, n: string | number) => text.replace('{n}', () => String(n));
