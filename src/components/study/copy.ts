/** Wording of Chip as a study guide: /search, the Game Plan and the review card (docs/nghiep-vu/100-chip-huong-dan-hoc.md). Vietnamese and English are here; the other ten languages are in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    names: {
        english: 'tiếng Anh',
        math: 'toán',
        physics: 'vật lý',
        chemistry: 'hoá học',
        biology: 'sinh học',
        health: 'cơ thể người',
        geography: 'địa lý',
        history: 'lịch sử',
        coding: 'lập trình',
        music: 'âm nhạc',
        astronomy: 'thiên văn',
        energy: 'năng lượng',
    },
    making: {
        english: 'game tìm đồ bằng tiếng Anh',
        math: 'game chia phân số',
        physics: 'game bắc cầu',
        biology: 'game đoán con vật',
        geography: 'game thả ghim bản đồ',
        history: 'game đoàn tàu thời gian',
        coding: 'game ra lệnh cho xe',
        music: 'game hoà nhạc',
        astronomy: 'game phóng tàu vào quỹ đạo',
        energy: 'game thắp sáng thành phố',
    },
    hello: 'Mình là Chip. Bạn muốn chơi hay muốn học gì hôm nay?',
    found: 'Bạn muốn học {subject}. Chip gợi ý mấy game này nhé.',
    nearest: 'Bạn muốn học {subject}. Kho chưa có game đúng môn này, đây là vài game gần nhất.',
    nothing: 'Bạn muốn học {subject}. Kho chưa có game nào hợp với các ý này.',
    soon: 'Sắp có: {game}. Chip đang làm.',
    nearWhy: 'Gần với môn này',
    tellMore: 'Muốn sát hơn thì chọn thêm, không bắt buộc:',
    ages: '{from}–{to} tuổi',
    makePlan: 'Lập lộ trình 20 phút',
    goal: 'Mục tiêu',
    goals: {
        english: 'Sau 20 phút, bạn tự nói được nghĩa của 5 từ tiếng Anh vừa gặp mà không nhìn lại.',
        math: 'Sau 20 phút, bạn tính nhẩm đúng 8 trên 10 phép tính do bạn hoặc người thân đặt ra.',
        knowledge: 'Sau 20 phút, bạn kể lại được 3 điều vừa biết bằng lời của mình mà không nhìn lại.',
        memory: 'Sau 20 phút, bạn kể lại đúng thứ tự 5 hình vừa thấy trong game.',
        logic: 'Sau 20 phút, bạn giải xong 1 màn không cần gợi ý và nói được vì sao nước đi cuối là đúng.',
        focus: 'Trong 20 phút, bạn chơi trọn 2 chặng mà không chuyển sang việc khác.',
        creativity: 'Sau 20 phút, bạn làm xong 1 món của riêng mình và nói được vì sao chọn như vậy.',
        together: 'Trong 20 phút, bạn chơi xong ít nhất 1 chặng cùng một người thân hoặc bạn bè.',
    },
    selfCheck: 'Bạn tự kiểm, không ai chấm điểm.',
    steps: {
        meet: 'Làm quen',
        practise: 'Luyện',
        recall: 'Tự nhớ lại',
    },
    stepHints: {
        meet: 'chơi thử, xem có gì mới',
        practise: 'chơi kỹ hơn, sai thì thử lại',
        recall: 'tự nói điều vừa học trước khi mở game',
    },
    chip: {
        start: 'Chia làm ba lần ngắn thôi. Mệt thì nghỉ, lúc nào quay lại cũng được.',
        going: 'Tiếp chặng {n} khi bạn sẵn sàng nhé.',
        done: 'Xong rồi! Thử tự kể lại một điều bạn vừa học xem.',
    },
    review: {
        title: 'Ôn cùng Chip',
        why: 'Nhìn lại một chút sau vài ngày thì nhớ lâu hơn học dồn một lần.',
        plan: 'Chơi lại lộ trình này vào khoảng:',
        ask: 'Tự kể bằng lời của bạn trước, rồi mở ra xem.',
        open: 'Mở ra xem',
        yes: 'Nhớ rồi',
        again: 'Cần xem thêm',
        saved: 'Chip sẽ đưa lại vào ngày {date}.',
        none: 'Hôm nay chưa có gì cần ôn. Lần tới: {date}.',
        empty: 'Sổ tay còn trống. Chơi game giáo dục, điều bạn học được sẽ vào đây để ôn.',
        book: 'Mở Sổ tay học tập',
        tip: 'Chip mách',
    },
};

const en: typeof vi = {
    names: {
        english: 'English',
        math: 'maths',
        physics: 'physics',
        chemistry: 'chemistry',
        biology: 'biology',
        health: 'the human body',
        geography: 'geography',
        history: 'history',
        coding: 'coding',
        music: 'music',
        astronomy: 'astronomy',
        energy: 'energy',
    },
    making: {
        english: 'a find-it-in-English game',
        math: 'a fractions game',
        physics: 'a bridge-building game',
        biology: 'a guess-the-animal game',
        geography: 'a pin-the-map game',
        history: 'a time-train game',
        coding: 'a give-the-car-commands game',
        music: 'a concert game',
        astronomy: 'a launch-to-orbit game',
        energy: 'a light-up-the-city game',
    },
    hello: 'I’m Chip. What would you like to play or learn today?',
    found: 'You want to learn {subject}. Chip suggests these games.',
    nearest: 'You want to learn {subject}. There is no game for it here yet; these come nearest.',
    nothing: 'You want to learn {subject}. No game here fits all of this yet.',
    soon: 'Coming soon: {game}. Chip is making it.',
    nearWhy: 'Close to this subject',
    tellMore: 'Pick more for a closer match, only if you like:',
    ages: '{from}–{to} yrs',
    makePlan: 'Make a 20-minute plan',
    goal: 'Goal',
    goals: {
        english: 'After 20 minutes, you can say what 5 English words you just met mean, without looking back.',
        math: 'After 20 minutes, you get 8 out of 10 sums right in your head, set by you or someone close.',
        knowledge: 'After 20 minutes, you can tell 3 things you just learnt in your own words, without looking back.',
        memory: 'After 20 minutes, you can name 5 pictures from the game in the right order.',
        logic: 'After 20 minutes, you solve 1 level without a hint and can say why your last move was right.',
        focus: 'In 20 minutes, you play 2 whole stages without switching to something else.',
        creativity: 'After 20 minutes, you have made 1 thing of your own and can say why you chose it that way.',
        together: 'In 20 minutes, you finish at least 1 stage together with family or a friend.',
    },
    selfCheck: 'You check it yourself. Nobody grades you.',
    steps: {
        meet: 'Meet it',
        practise: 'Practise',
        recall: 'Recall it',
    },
    stepHints: {
        meet: 'try it and see what is new',
        practise: 'go deeper; if you slip, try again',
        recall: 'say what you learnt before you open the game',
    },
    chip: {
        start: 'Three short goes. Tired? Rest, and come back any time.',
        going: 'Stage {n} is ready when you are.',
        done: 'All done! Try telling one thing you just learnt.',
    },
    review: {
        title: 'Look back with Chip',
        why: 'A short look back after a few days lasts longer than one long session.',
        plan: 'Good days to play this plan again:',
        ask: 'Say it in your own words first, then open it.',
        open: 'Open it',
        yes: 'I remember',
        again: 'See it again soon',
        saved: 'Chip will bring it back on {date}.',
        none: 'Nothing to look back at today. Next: {date}.',
        empty: 'The notebook is empty. Play a learning game and what you learn comes here to look back at.',
        book: 'Open the study notebook',
        tip: 'Chip’s tip',
    },
};

export type StudyCopy = typeof vi;

const loaders: CopyLoaders<StudyCopy> = {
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

export function useStudyCopy(): StudyCopy {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** "{from}–{to} tuổi" with its values. */
export const fill = (text: string, values: Record<string, string | number>): string => text.replace(/\{(\w+)\}/g, (all, k: string) => String(values[k] ?? all));
