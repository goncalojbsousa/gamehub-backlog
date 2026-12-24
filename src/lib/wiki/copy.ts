/**
 * The wiki's own words, in the two languages its pages are written in (doc 117); the ten other languages read the
 * English ones with the English pages. Server only: the search box gets its few strings in props.
 */
import type { WikiQuizCopy } from '@/src/components/wiki/wiki-quiz';
import type { WikiCategory, WikiLang } from './types';

export interface WikiCopy {
    name: string;
    description: string;
    hello: string;
    librarian: string;
    categories: Record<WikiCategory, { name: string; section: string; line: string }>;
    pages: (count: number) => string;
    all: string;
    allCategories: string;
    empty: string;
    word: string;
    random: string;
    recent: string;
    picks: string;
    minutes: (count: number) => string;
    term: { by: string; more: string; close: string };
    news: string;
    search: { label: string; placeholder: string; none: string; failed: string; found: string };
    info: string;
    contents: string;
    quiz: WikiQuizCopy;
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
        hello: 'Chào bạn! Mình là Chip, thủ thư ở đây. Bạn muốn mở cuốn nào trước?',
        librarian: 'Chip, thủ thư của Wiki',
        categories: {
            games: { name: 'Game', section: 'Khoa Trò chơi', line: 'Cách chơi, mẹo và chuyện thật phía sau từng game trên Game9K.' },
            studios: { name: 'Studio', section: 'Studio', line: 'Những người làm ra game bạn chơi trên Game9K.' },
            space: { name: 'Vũ trụ', section: 'Khoa Vũ trụ', line: 'Hành tinh, mặt trăng, ngôi sao và những chuyến bay có thật.' },
            life: { name: 'Sự sống', section: 'Khoa Sự sống', line: 'Tế bào, cây cối, động vật và cơ thể người.' },
            chemistry: { name: 'Hoá học', section: 'Khoa Hoá học', line: 'Nguyên tử, phân tử và những chất quanh ta.' },
            world: { name: 'Thế giới Game9K', section: 'Thế giới Game9K', line: 'Chip, 9KShip và những nơi Chip đi qua.' },
            glossary: { name: 'Từ điển', section: 'Từ điển', line: 'Từ khó trong game và khoa học, giải thích bằng câu ngắn.' },
            events: { name: 'Sự kiện', section: 'Sự kiện', line: 'Các mùa chơi chung trên Game9K, từng năm một.' },
        },
        pages: (n) => `${n} trang`,
        all: 'Xem cả tủ sách',
        allCategories: 'Các danh mục',
        empty: 'Danh mục này chưa có trang nào. Bạn xem thử danh mục khác nhé.',
        word: 'Từ trong ngày',
        random: 'Trang ngẫu nhiên',
        recent: 'Mới lên kệ',
        picks: 'Chip chọn hôm nay',
        minutes: (n) => `${n} phút đọc`,
        term: { by: 'Chip giải thích', more: 'Đọc thêm trong Từ điển', close: 'Đóng' },
        news: 'Đọc Bài Viết từ Chip',
        search: { label: 'Tìm trong Wiki', placeholder: 'Tìm: Mặt Trăng, quang hợp, Chip…', none: 'Chưa có trang nào khớp. Bạn thử từ ngắn hơn, hoặc xem các tủ sách bên dưới.', failed: 'Chưa tải được danh sách. Bạn gõ lại để thử lần nữa.', found: 'Kết quả tìm kiếm' },
        info: 'Thông tin nhanh',
        contents: 'Trong trang này',
        quiz: {
            title: 'Chip đố bạn',
            invite: 'Đọc xong rồi thì thử nhớ lại nhé. Không chấm điểm, chọn lại bao nhiêu lần cũng được.',
            start: 'Bắt đầu',
            step: 'Câu {n} trên {total}',
            right: 'Đúng rồi!',
            wrong: 'Chưa phải "{option}". Bạn thử đáp án khác nhé.',
            next: 'Câu tiếp theo',
            finish: 'Xong',
            done: 'Bạn đã đi hết các câu!',
            review: 'Những câu bạn nên xem lại:',
            clean: 'Câu nào bạn cũng chọn đúng ngay.',
            again: 'Chơi lại',
        },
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
        hello: 'Hi! I am Chip, the librarian here. Which book shall we open first?',
        librarian: 'Chip, the Wiki librarian',
        categories: {
            games: { name: 'Games', section: 'Games section', line: 'How to play, tips and the true story behind each game on Game9K.' },
            studios: { name: 'Studios', section: 'Studios', line: 'The people who make the games you play on Game9K.' },
            space: { name: 'Space', section: 'Space section', line: 'Planets, moons, stars and real spaceflights.' },
            life: { name: 'Life', section: 'Life section', line: 'Cells, plants, animals and the human body.' },
            chemistry: { name: 'Chemistry', section: 'Chemistry section', line: 'Atoms, molecules and the stuff around us.' },
            world: { name: 'World of Game9K', section: 'World of Game9K', line: 'Chip, the 9KShip and the places Chip visits.' },
            glossary: { name: 'Glossary', section: 'Glossary', line: 'Tricky words from games and science, in short, plain sentences.' },
            events: { name: 'Events', section: 'Events', line: 'The seasons we play together on Game9K, year by year.' },
        },
        pages: (n) => (n === 1 ? '1 page' : `${n} pages`),
        all: 'See the whole bookcase',
        allCategories: 'Categories',
        empty: 'No pages here yet. Try another category.',
        word: 'Word of the day',
        random: 'Random page',
        recent: 'New on the shelf',
        picks: 'Chip’s picks today',
        minutes: (n) => `${n} min read`,
        term: { by: 'Chip explains', more: 'Read more in the Glossary', close: 'Close' },
        news: 'Read News from Chip',
        search: { label: 'Search the Wiki', placeholder: 'Try: Moon, photosynthesis, Chip…', none: 'No page matches yet. Try a shorter word, or look through the bookcases below.', failed: 'The list did not load. Type again to retry.', found: 'Search results' },
        info: 'Quick facts',
        contents: 'On this page',
        quiz: {
            title: 'Chip asks you',
            invite: 'Done reading? See what you remember. No grades, and you can try as often as you like.',
            start: 'Start',
            step: 'Question {n} of {total}',
            right: 'That is right!',
            wrong: 'Not "{option}". Try another one.',
            next: 'Next question',
            finish: 'Finish',
            done: 'You went through every question!',
            review: 'Worth another look:',
            clean: 'You got every one at the first try.',
            again: 'Play again',
        },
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
