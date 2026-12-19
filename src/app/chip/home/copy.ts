/**
 * Wording of "Nhà của Chíp" (/chip/home, docs/nghiep-vu/45-nuoi-chip.md). Vietnamese and
 * English ship with the page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Writing rules (mục 7, tested in tests/player/nuoi-chip.test.ts):
 * - Chíp says "mình" and calls the player "bạn"; every sentence at most 20 words.
 * - Never guilt: no "Chíp misses you", "Chíp is sad you left", "Chíp is starving",
 *   no countdown, no "one more game". Chíp suggests a break, never more play.
 * - Food never runs out and is never sold. Care gives no XP.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Nhà của Chíp',
    mine: 'Chíp của bạn',
    growth: { baby: 'Chíp bé', kid: 'Chíp nhỏ', grown: 'Chíp lớn', navigator: 'Chíp hoa tiêu' },
    mood: { happy: 'Vui', excited: 'Hào hứng', curious: 'Tò mò', full: 'No bụng', craving: 'Thèm hạt dẻ', sleepy: 'Buồn ngủ', asleep: 'Đang ngủ' },
    say: {
        happy: 'Hôm nay mình chơi gì nhỉ?',
        excited: 'Hôm nay bạn phá kỷ lục! Mình nhảy cẫng lên luôn!',
        curious: 'Bạn vừa thử game mới à? Mình tò mò quá!',
        full: 'No căng rồi, cảm ơn bạn!',
        craving: 'Hạt dẻ thơm quá, bạn cho mình một hạt nhé?',
        sleepy: 'Mình hơi buồn ngủ. Mình nghỉ chút, uống nước nhé?',
        asleep: 'Chíp đang ngủ. Mai gặp nhé!',
    },
    limitAsleep: 'Hôm nay mình chơi đủ rồi. Chíp đi ngủ đây, mai gặp nhé!',
    careTitle: 'Chăm Chíp một chút',
    careHint: 'Mỗi việc vài giây. Không làm cũng không sao.',
    careResting: 'Chíp đang ngủ nên việc chăm cũng nghỉ. Mai mình chơi tiếp nhé.',
    feed: 'Cho ăn',
    pet: 'Vuốt ve',
    sleep: 'Đi ngủ',
    sleepWhen: 'khi Chíp buồn ngủ',
    doneToday: 'Hôm nay rồi',
    food: { chestnut: 'Hạt dẻ', blueberry: 'Việt quất', apple: 'Táo' },
    fed: {
        chestnut: 'Hạt dẻ nướng! Món mình thích nhất.',
        blueberry: 'Việt quất chua chua ngọt ngọt, ngon ghê!',
        apple: 'Táo giòn quá, cảm ơn bạn!',
    },
    feedHint: 'Chạm một món. Đồ ăn không bao giờ hết, không bán.',
    petHint: 'Vuốt qua đầu Chíp vài lần, hoặc bấm nút Vuốt.',
    petButton: 'Vuốt',
    petDone: 'Hihi, nhột quá! Cảm ơn bạn.',
    sleepDone: 'Chúc ngủ ngon. Mình gặp lại sau nhé!',
    close: 'Đóng',
    play: 'Chơi game cùng Chíp',
    playHint: 'Mỗi lượt chơi giúp Chíp đóng tàu 9KShip.',
    growTitle: 'Chíp lớn lên',
    growNext: '{next} ở chặng {stage}',
    growDone: 'Chíp đã thành hoa tiêu!',
    stageLine: 'Chặng {n}/10 · đóng tàu {percent}%',
    seasonDone: 'Đã đi hết 10 chặng',
    noJourney: 'Chơi một lượt game để Chíp bắt đầu đóng tàu.',
    tricksTitle: 'Trò Chíp đã học',
    tricksHint: 'Mỗi cấp bậc, Chíp học thêm một trò.',
    tricks: ['Vẫy tay', 'Nhảy tại chỗ', 'Lộn một vòng', 'Cầm bản đồ', 'Tưới cây', 'Thắp đèn lồng', 'Chỉ đường bằng sao', 'Vẽ chòm sao', 'Thả đèn trời'],
    welcomeTitle: 'A, bạn đây rồi!',
    welcomeLine: 'Mình vừa ngủ một giấc thật đã. Đi chơi tiếp nhé?',
    welcomeGift: 'Lúc bạn đi vắng, Chíp làm xong {gift}.',
    welcomeOk: 'Cảm ơn Chíp!',
    gifts: {
        scarf: 'một chiếc khăn mới',
        drawing: 'một bức vẽ tàu 9KShip',
        pinecone: 'một quả thông xinh',
        lantern: 'một chiếc đèn lồng',
        'snow-globe': 'một quả cầu tuyết',
        'star-map': 'một tấm bản đồ sao',
    },
    giftsTitle: 'Quà Chíp làm',
    giftsEmpty: 'Chưa có quà. Khi bạn đi vắng vài ngày, Chíp sẽ làm quà chờ bạn.',
    friend: 'Bạn thân của Chíp: {n}/7 ngày chăm',
    friendHint: 'Không cần liền nhau.',
    friendDone: 'Bạn là bạn thân của Chíp!',
    homeTitle: 'Trên trang chủ',
    showOnHome: 'Hiện Chíp trên trang chủ',
    hideOnHome: 'Ẩn Chíp trên trang chủ',
    promise: 'Chíp không bao giờ đói lả, ốm hay bỏ đi. Vắng vài ngày thì Chíp chỉ ngủ.',
    loading: 'Chíp đang dậy…',
};

export type ChipHomeCopy = typeof vi;

const en: typeof vi = {
    title: 'Chip’s home',
    mine: 'Your Chip',
    growth: { baby: 'Baby Chip', kid: 'Little Chip', grown: 'Big Chip', navigator: 'Navigator Chip' },
    mood: { happy: 'Happy', excited: 'Excited', curious: 'Curious', full: 'Full', craving: 'Fancies a chestnut', sleepy: 'Sleepy', asleep: 'Asleep' },
    say: {
        happy: 'What shall we play today?',
        excited: 'You beat your record today! I’m jumping for joy!',
        curious: 'Did you just try a new game? I’m so curious!',
        full: 'I’m full, thank you!',
        craving: 'Chestnuts smell so good. Could I have one?',
        sleepy: 'I’m a bit sleepy. Shall we rest and drink some water?',
        asleep: 'Chip is asleep. See you tomorrow!',
    },
    limitAsleep: 'We’ve played enough today. Chip is off to bed. See you tomorrow!',
    careTitle: 'Look after Chip',
    careHint: 'Each takes a few seconds. Skipping is fine too.',
    careResting: 'Chip is asleep, so care rests too. See you tomorrow.',
    feed: 'Feed',
    pet: 'Pet',
    sleep: 'Bedtime',
    sleepWhen: 'when Chip is sleepy',
    doneToday: 'Done today',
    food: { chestnut: 'Chestnut', blueberry: 'Blueberry', apple: 'Apple' },
    fed: {
        chestnut: 'Roasted chestnut! My favourite.',
        blueberry: 'Sweet and a little sour. Yum!',
        apple: 'So crunchy, thank you!',
    },
    feedHint: 'Tap a food. Food never runs out and is never sold.',
    petHint: 'Stroke Chip’s head a few times, or press Pet.',
    petButton: 'Pet',
    petDone: 'Hehe, that tickles! Thank you.',
    sleepDone: 'Good night. See you later!',
    close: 'Close',
    play: 'Play a game with Chip',
    playHint: 'Every round helps Chip build 9KShip.',
    growTitle: 'Chip grows up',
    growNext: '{next} at stage {stage}',
    growDone: 'Chip is a navigator now!',
    stageLine: 'Stage {n}/10 · ship {percent}% built',
    seasonDone: 'All 10 stages done',
    noJourney: 'Play one round and Chip starts building the ship.',
    tricksTitle: 'Tricks Chip knows',
    tricksHint: 'Chip learns one more trick with each rank.',
    tricks: ['Wave', 'Hop', 'Somersault', 'Hold a map', 'Water the plants', 'Light a lantern', 'Point the way by the stars', 'Draw a constellation', 'Release a sky lantern'],
    welcomeTitle: 'Oh, there you are!',
    welcomeLine: 'I just had a lovely long sleep. Shall we play?',
    welcomeGift: 'While you were away, Chip finished {gift}.',
    welcomeOk: 'Thanks, Chip!',
    gifts: {
        scarf: 'a new scarf',
        drawing: 'a drawing of 9KShip',
        pinecone: 'a pretty pinecone',
        lantern: 'a lantern',
        'snow-globe': 'a snow globe',
        'star-map': 'a star map',
    },
    giftsTitle: 'Gifts from Chip',
    giftsEmpty: 'No gifts yet. When you are away a few days, Chip makes one for you.',
    friend: 'Chip’s best friend: {n}/7 days of care',
    friendHint: 'They don’t need to be in a row.',
    friendDone: 'You are Chip’s best friend!',
    homeTitle: 'On the home page',
    showOnHome: 'Show Chip on the home page',
    hideOnHome: 'Hide Chip on the home page',
    promise: 'Chip never starves, falls ill or runs away. After a few days away, Chip has just slept.',
    loading: 'Chip is waking up…',
};

const loaders: CopyLoaders<ChipHomeCopy> = {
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

export function useChipHomeCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));

/** For tests and tools: the two languages that ship with the page. */
export const CHIP_HOME_VI = vi;
export const CHIP_HOME_EN = en;
