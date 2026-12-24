/**
 * The wiki's own words, in the two languages its pages are written in (doc 117); the ten other languages read the
 * English ones with the English pages. Server only: the search box gets its few strings in props.
 */
import type { WikiGroup } from './pages';
import type { WikiCategory, WikiLang } from './types';

export interface WikiCopy {
    name: string;
    description: string;
    intro: string;
    groups: Record<WikiGroup, { name: string; line: string }>;
    categories: Record<WikiCategory, { name: string; line: string }>;
    pages: (count: number) => string;
    all: string;
    allCategories: string;
    empty: string;
    word: string;
    random: string;
    recent: string;
    news: string;
    search: { label: string; placeholder: string; none: string; failed: string; found: string };
    info: string;
    contents: string;
    sources: string;
    accessed: (day: string) => string;
    updated: (day: string) => string;
    related: string;
    chipNews: string;
    games: string;
    play: string;
    playGame: (title: string) => string;
    onlyVietnamese: string;
    facts: { genre: string; age: string; skills: string; maker: string; credits: string; allAges: string; fromAge: (age: number) => string };
}

export const WIKI_COPY: Record<WikiLang, WikiCopy> = {
    vi: {
        name: 'Wiki Game9K',
        description: 'Tra cứu game, vũ trụ, sự sống, hoá học và thế giới của Chip. Trang ngắn, dễ đọc, trang khoa học nào cũng ghi nguồn.',
        intro: 'Tò mò điều gì, tra ở đây. Trang ngắn, dễ đọc, trang khoa học nào cũng ghi nguồn.',
        groups: {
            games: { name: 'Game', line: 'Cách chơi, mẹo và chuyện thật phía sau từng game.' },
            studios: { name: 'Studio', line: 'Những người làm ra game bạn chơi.' },
            science: { name: 'Khoa học', line: 'Vũ trụ, sự sống và những chất quanh ta.' },
            world: { name: 'Thế giới Game9K', line: 'Chip, 9KShip và những nơi Chip đi qua.' },
            glossary: { name: 'Từ điển', line: 'Từ khó, giải thích bằng câu ngắn.' },
            events: { name: 'Sự kiện', line: 'Các mùa chơi chung trên Game9K.' },
        },
        categories: {
            games: { name: 'Game', line: 'Cách chơi, mẹo và chuyện thật phía sau từng game trên Game9K.' },
            studios: { name: 'Studio', line: 'Những người làm ra game bạn chơi trên Game9K.' },
            space: { name: 'Vũ trụ', line: 'Hành tinh, mặt trăng, ngôi sao và những chuyến bay có thật.' },
            life: { name: 'Sự sống', line: 'Tế bào, cây cối, động vật và cơ thể người.' },
            chemistry: { name: 'Hoá học', line: 'Nguyên tử, phân tử và những chất quanh ta.' },
            world: { name: 'Thế giới Game9K', line: 'Chip, 9KShip và những nơi Chip đi qua.' },
            glossary: { name: 'Từ điển', line: 'Từ khó trong game và khoa học, giải thích bằng câu ngắn.' },
            events: { name: 'Sự kiện', line: 'Các mùa chơi chung trên Game9K, từng năm một.' },
        },
        pages: (n) => `${n} trang`,
        all: 'Xem tất cả',
        allCategories: 'Các danh mục',
        empty: 'Danh mục này chưa có trang nào. Bạn xem thử danh mục khác nhé.',
        word: 'Từ trong ngày',
        random: 'Trang ngẫu nhiên',
        recent: 'Mới cập nhật',
        news: 'Đọc Bài Viết từ Chip',
        search: { label: 'Tìm trong Wiki', placeholder: 'Tìm: Mặt Trăng, quang hợp, Chip…', none: 'Chưa có trang nào khớp. Bạn thử từ ngắn hơn, hoặc chọn một danh mục bên dưới.', failed: 'Chưa tải được danh sách. Bạn gõ lại để thử lần nữa.', found: 'Kết quả tìm kiếm' },
        info: 'Thông tin nhanh',
        contents: 'Trong trang này',
        sources: 'Nguồn',
        accessed: (d) => `xem ngày ${d}`,
        updated: (d) => `Cập nhật ngày ${d}`,
        related: 'Trang liên quan',
        chipNews: 'Bài của Chip',
        games: 'Chơi thử',
        play: 'Chơi ngay',
        playGame: (title) => `Chơi ngay ${title}`,
        onlyVietnamese: '',
        facts: { genre: 'Thể loại', age: 'Tuổi', skills: 'Kỹ năng', maker: 'Studio', credits: 'Người làm', allAges: 'Mọi lứa tuổi', fromAge: (n) => `Từ ${n} tuổi` },
    },
    en: {
        name: 'Game9K Wiki',
        description: 'Look up games, space, life, chemistry and the world of Chip. Short, easy pages, and every science page lists its sources.',
        intro: 'Curious about something? Look it up here. Short, easy pages, and every science page lists its sources.',
        groups: {
            games: { name: 'Games', line: 'How to play, tips and the true story behind each game.' },
            studios: { name: 'Studios', line: 'The people who make the games you play.' },
            science: { name: 'Science', line: 'Space, life and the stuff around us.' },
            world: { name: 'World of Game9K', line: 'Chip, the 9KShip and the places Chip visits.' },
            glossary: { name: 'Glossary', line: 'Tricky words in short, plain sentences.' },
            events: { name: 'Events', line: 'The seasons we play together on Game9K.' },
        },
        categories: {
            games: { name: 'Games', line: 'How to play, tips and the true story behind each game on Game9K.' },
            studios: { name: 'Studios', line: 'The people who make the games you play on Game9K.' },
            space: { name: 'Space', line: 'Planets, moons, stars and real spaceflights.' },
            life: { name: 'Life', line: 'Cells, plants, animals and the human body.' },
            chemistry: { name: 'Chemistry', line: 'Atoms, molecules and the stuff around us.' },
            world: { name: 'World of Game9K', line: 'Chip, the 9KShip and the places Chip visits.' },
            glossary: { name: 'Glossary', line: 'Tricky words from games and science, in short, plain sentences.' },
            events: { name: 'Events', line: 'The seasons we play together on Game9K, year by year.' },
        },
        pages: (n) => (n === 1 ? '1 page' : `${n} pages`),
        all: 'See all',
        allCategories: 'Categories',
        empty: 'No pages here yet. Try another category.',
        word: 'Word of the day',
        random: 'Random page',
        recent: 'Recently updated',
        news: 'Read News from Chip',
        search: { label: 'Search the Wiki', placeholder: 'Try: Moon, photosynthesis, Chip…', none: 'No page matches yet. Try a shorter word, or pick a category below.', failed: 'The list did not load. Type again to retry.', found: 'Search results' },
        info: 'Quick facts',
        contents: 'On this page',
        sources: 'Sources',
        accessed: (d) => `viewed ${d}`,
        updated: (d) => `Updated ${d}`,
        related: 'Related pages',
        chipNews: 'News from Chip',
        games: 'Play it',
        play: 'Play now',
        playGame: (title) => `Play ${title} now`,
        onlyVietnamese: 'This page is only in Vietnamese for now.',
        facts: { genre: 'Genre', age: 'Age', skills: 'Skills', maker: 'Studio', credits: 'Made by', allAges: 'All ages', fromAge: (n) => `${n}+` },
    },
};

/** "24/12/2026" or "24 December 2026" from YYYY-MM-DD. */
export const wikiDay = (day: string, lang: WikiLang): string =>
    new Intl.DateTimeFormat(lang === 'vi' ? 'vi' : 'en-GB', { day: 'numeric', month: lang === 'vi' ? 'numeric' : 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
