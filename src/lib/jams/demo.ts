/**
 * Sample jam grid for screenshots and phone tests of /jams/<slug> without a database.
 * Read only when the server was built and started with G9K_JAM_DEMO=play, which is never set on
 * Vercel: the page then draws itself as on 02/02/2027 with made-up entries (titles, studios and
 * numbers are invented; the covers are Game9K's own game covers).
 */
import type { JamCard } from './server';

export const jamDemoOn = (): boolean => process.env.G9K_JAM_DEMO === 'play' && process.env.VERCEL !== '1';

/** The instant the demo pretends it is: day 4 of the play window, Vietnam noon. */
export const JAM_DEMO_NOW = new Date('2027-02-02T12:00:00+07:00');

const SAMPLE: Array<[string, string, string, string]> = [
    ['Gói bánh chưng', 'Lá Dong Studio', 'puzzle', '/g/covers/tower-stack.png'],
    ['Chợ hoa ngày Tết', 'Mai Vàng Games', 'memory', '/g/covers/memory-match.png'],
    ['Về quê ăn Tết', 'Xe Khách Team', 'racing', '/g/covers/snow-plow.png'],
    ['Dọn nhà đón xuân', 'Nhà Sạch', 'puzzle', '/g/covers/chip-taxi-puzzle.png'],
    ['Thả diều đầu năm', 'Gió Nam', 'arcade', '/g/covers/star-raid.png'],
    ['Câu đối đỏ', 'Bút Lông', 'quiz', '/g/covers/chain-fold.png'],
    ['Trồng cây mùa xuân', 'Mầm Xanh', 'arcade', '/g/covers/forest-reveal.png'],
    ['Mâm ngũ quả', 'Quả Ngọt', 'puzzle', '/g/covers/grid-reveal.png'],
];

export function demoCards(): JamCard[] {
    return SAMPLE.map(([title, studio, category, image], i) => ({
        id: `demo-${i + 1}`,
        gameSlug: `st-demo000${i + 1}`,
        title,
        studio,
        image,
        category,
        players: [412, 268, 191, 150, 97, 64, 233, 120][i],
        avgPlayMs: [540, 380, 720, 300, 240, 420, 660, 280][i] * 1000,
        finalScore: null,
        ranked: false,
    }));
}
