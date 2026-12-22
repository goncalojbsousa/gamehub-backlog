/**
 * The jam pages at another moment, without a database, for screenshots and phone tests:
 * G9K_JAM_DEMO=<instant> (e.g. 2026-12-23T09:00:00+07:00) at build and at start. Never read on
 * Vercel. From the play window on an empty grid is filled with made-up entries (titles, studios and
 * numbers are invented; the covers are Game9K's own game covers).
 */
import type { JamCard } from './server';
import type { JamResults } from './awards';
import { jamAwards, type JamRules } from './rules';

const demoInstant = (): number => (process.env.VERCEL === '1' ? NaN : Date.parse(process.env.G9K_JAM_DEMO ?? ''));

export const jamDemoOn = (): boolean => Number.isFinite(demoInstant());

/** Now, or the moment the demo pretends it is. */
export const jamNow = (): Date => (jamDemoOn() ? new Date(demoInstant()) : new Date());

const COVERS = ['tower-stack', 'memory-match', 'snow-plow', 'chip-taxi-puzzle', 'star-raid', 'chain-fold', 'forest-reveal', 'grid-reveal'];
const GENRES = ['puzzle', 'memory', 'racing', 'puzzle', 'arcade', 'quiz', 'arcade', 'puzzle'];
const SAMPLE: Record<string, Array<[string, string]>> = {
    'christmas-2026': [
        ['Gói quà cho bà', 'Giấy Gói Studio'],
        ['Tìm đôi găng tay', 'Len Ấm Games'],
        ['Chuyến xe quà đêm đông', 'Xe Khách Team'],
        ['Sưởi ấm xóm nhỏ', 'Nhà Sạch'],
        ['Thả đèn trên tuyết', 'Gió Nam'],
        ['Thư gửi hàng xóm', 'Bút Lông'],
        ['Trồng thông tặng phố', 'Mầm Xanh'],
        ['Bánh khế trao tay', 'Quả Ngọt'],
    ],
    'lunar-new-year-2027': [
        ['Gói bánh chưng', 'Lá Dong Studio'],
        ['Chợ hoa ngày Tết', 'Mai Vàng Games'],
        ['Về quê ăn Tết', 'Xe Khách Team'],
        ['Dọn nhà đón xuân', 'Nhà Sạch'],
        ['Thả diều đầu năm', 'Gió Nam'],
        ['Câu đối đỏ', 'Bút Lông'],
        ['Trồng cây mùa xuân', 'Mầm Xanh'],
        ['Mâm ngũ quả', 'Quả Ngọt'],
    ],
};

const DEMO_SCORES = [71.5, 64.2, 88.4, 52.1, null, null, 79.3, 47.8] as const;

/** Scores are filled in; the pages show them only from the results day. */
export function demoCards(slug: string): JamCard[] {
    return (SAMPLE[slug] ?? []).map(([title, studio], i) => ({
        id: `demo-${i + 1}`,
        gameSlug: `st-demo000${i + 1}`,
        title,
        studio,
        team: i % 2 ? ['minhlam', 'anna.k'] : ['be.dev'],
        image: `/g/covers/${COVERS[i]}.png`,
        category: GENRES[i],
        players: [412, 268, 191, 150, 97, 64, 233, 120][i],
        avgPlayMs: [540, 380, 720, 300, 240, 420, 660, 280][i] * 1000,
        finalScore: DEMO_SCORES[i],
        ranked: DEMO_SCORES[i] !== null,
    }));
}

/** Made-up results over the sample games, as if published on the results day. */
export function demoWinners(jam: JamRules): JamResults {
    const cards = demoCards(jam.slug);
    const marks = cards.map((c, i) => ({
        id: c.id,
        ranked: c.players >= jam.minPlayers,
        finalScore: c.players >= jam.minPlayers ? DEMO_SCORES[i] : null,
        metricsScore: c.players >= jam.minPlayers ? [66, 58, 81, 44, 0, 0, 90, 39][i] : null,
        judgeScore: [82, 74, 88, 70, 91, 86, 77, 68][i],
        themeScore: [85, 70, 90, 65, 88, 92, 72, 80][i],
        votes: [96, 31, 74, 12, 18, 9, 40, 15][i],
    }));
    const won = jamAwards(marks);
    return {
        publishedOn: jam.resultsOn,
        votes: Object.fromEntries(marks.map((m) => [m.id, m.votes])),
        winners: cards.flatMap((c) => {
            const awards = won.get(c.id);
            return awards ? [{ entryId: c.id, gameSlug: c.gameSlug, title: c.title, image: c.image, studioId: '', studio: c.studio, awards }] : [];
        }),
    };
}
