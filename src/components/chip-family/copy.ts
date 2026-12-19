/**
 * Wording of Họ nhà Cún (end of /chip and /chip/family). Vietnamese and English ship with the
 * page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Names: the given name (Sồi, Mây, Ốc…) stays the same in every language, like "Chip" (written in
 * the local script where the catalogue already does so for Chip: ru, ja, ko); the kinship word
 * (Ông, Bà, Bố…) is translated. No line ever guilt-trips a player ("grandma is sad
 * you did not play") or counts days away (docs/nghiep-vu/42 mục 2, luật P6).
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';
import type { FamilyId } from './data';

export interface MemberCopy {
    name: string;
    /** One sentence. */
    trait: string;
    /** What they do in Game9K. */
    role: string;
}

export interface FamilyCopy {
    title: string;
    intro: string;
    gens: [string, string, string, string];
    seeAll: string;
    back: string;
    treeLabel: string;
    members: Record<FamilyId, MemberCopy>;
}

const vi: FamilyCopy = {
    title: 'Họ nhà Cún',
    intro: 'Gia đình của Chip: bốn đời, mười thành viên, ai cũng mê khám phá và chơi cùng nhau.',
    gens: ['Ông bà', 'Bố mẹ', 'Chip và anh chị em', 'Các cháu'],
    seeAll: 'Xem gia phả Họ nhà Cún',
    back: 'Về Điện thoại của Chip',
    treeLabel: 'Gia phả Họ nhà Cún, bốn đời',
    members: {
        grandpa: { name: 'Ông Sồi', trait: 'Chậm rãi, biết tên mọi loài cây, thích kể chuyện ngày xưa.', role: 'Kể chuyện rừng, gió, mưa ở chặng Trái Đất.' },
        grandma: { name: 'Bà Mây', trait: 'Hiền hậu, hay đoán thời tiết qua hình mây.', role: 'Kể chuyện mây, mưa và các mùa; ra câu đố thời tiết.' },
        dad: { name: 'Bố Ốc', trait: 'Kỹ sư cẩn thận, siết từng con ốc.', role: 'Kỹ sư 9KShip: giải thích món lắp thêm ở mỗi chặng.' },
        mom: { name: 'Mẹ Gió', trait: 'Nhanh nhẹn, thích lái xe và đi xa.', role: 'Lái 9KCar, dẫn phần đáp xuống hành tinh.' },
        brotherInLaw: { name: 'Anh Khoai', trait: 'Vui tính, nấu ăn ngon.', role: 'Nhắc cả nhà nghỉ giải lao, uống nước.' },
        sister: { name: 'Chị Na', trait: 'Chị cả, mê bản đồ và các hành tinh đá.', role: 'Dẫn chặng Mặt Trăng, Sao Hỏa, Sao Kim, Sao Thủy.' },
        chip: { name: 'Chip', trait: 'Tò mò, ấm áp, mê lái xe.', role: 'Hoa tiêu, người dẫn chuyện chính và trợ lý Hỏi Chip.' },
        brother: { name: 'Em Đậu', trait: 'Em út, mê các hành tinh khí khổng lồ.', role: 'Dẫn chặng Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương.' },
        niece: { name: 'Bé Tiêu', trait: 'Lanh lợi, hỏi "vì sao" liên tục.', role: 'Chơi trong giờ cho phép và đi ngủ đúng giờ.' },
        nephew: { name: 'Bé Mít', trait: 'Nhút nhát, thích vẽ và xếp hình.', role: 'Rủ ông bà chơi cùng trong nhóm Gia đình.' },
    },
};

const en: FamilyCopy = {
    title: 'The Cún family',
    intro: 'Chip’s family: four generations, ten members, all of them love to explore and play together.',
    gens: ['Grandparents', 'Parents', 'Chip and siblings', 'The little ones'],
    seeAll: 'See the Cún family tree',
    back: 'Back to Chip’s phone',
    treeLabel: 'The Cún family tree, four generations',
    members: {
        grandpa: { name: 'Grandpa Sồi', trait: 'Calm, knows the name of every tree, loves telling old stories.', role: 'Tells about forests, wind and rain on the Earth stage.' },
        grandma: { name: 'Grandma Mây', trait: 'Gentle, guesses the weather from the shape of clouds.', role: 'Tells about clouds, rain and seasons; sets weather riddles.' },
        dad: { name: 'Dad Ốc', trait: 'A careful engineer who tightens every bolt.', role: '9KShip engineer: explains the part added at each stage.' },
        mom: { name: 'Mom Gió', trait: 'Quick, loves driving and going far.', role: 'Drives 9KCar and leads every landing.' },
        brotherInLaw: { name: 'Khoai', trait: 'Cheerful and a great cook.', role: 'Reminds everyone to take a break and drink water.' },
        sister: { name: 'Sister Na', trait: 'The eldest, loves maps and rocky planets.', role: 'Leads the Moon, Mars, Venus and Mercury stages.' },
        chip: { name: 'Chip', trait: 'Curious, warm, loves driving.', role: 'Navigator, main storyteller and the Ask Chip helper.' },
        brother: { name: 'Little brother Đậu', trait: 'The youngest, loves the giant gas planets.', role: 'Leads the Jupiter, Saturn, Uranus and Neptune stages.' },
        niece: { name: 'Little Tiêu', trait: 'Bright, always asking “why?”.', role: 'Plays within the allowed time and goes to bed on time.' },
        nephew: { name: 'Little Mít', trait: 'Shy, loves drawing and puzzles.', role: 'Invites the grandparents to play in the Family group.' },
    },
};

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

/** For tests: the two languages that ship with the page. */
export const FAMILY_COPY_VI = vi;
export const FAMILY_COPY_EN = en;
