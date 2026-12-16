/**
 * The game finder's reading of a question: "chơi gì nhẹ nhàng 5 phút",
 * "game 2 người", "rèn trí nhớ cho bé 6 tuổi".
 *
 * Safe for client components (no catalogue here): the search box shows what it
 * has understood while the player is still typing, and the server reads the
 * same way before it picks games (`finder.ts`). Deterministic on purpose: the
 * same words always give the same answer, so a shared link reproduces it, and
 * it cannot recommend a game that is not in the selection.
 */

export type Facet = 'mood' | 'time' | 'company' | 'skill' | 'path';

export const SKILLS = ['LOGIC', 'MEMORY', 'MATH', 'LANGUAGE', 'REFLEX', 'CREATIVITY'] as const;
export type Skill = (typeof SKILLS)[number];

export interface Ask {
    mood: 'chill' | 'thrill' | null;
    time: 'short' | 'long' | null;
    company: 'two' | 'kid' | null;
    /** Age when the question names one ("bé 6 tuổi", "6 year old"). */
    age: number | null;
    skill: Skill | null;
    /** "lộ trình", "kế hoạch": a step-by-step session rather than a list. */
    path: boolean;
    /** What is left once the understood words are taken out: a topic or a title. */
    rest: string;
}

/** One understood value, as `facet.value` (e.g. `mood.chill`, `skill.MEMORY`). */
export type AskValue = `${'mood'}.${'chill' | 'thrill'}` | `${'time'}.${'short' | 'long'}` | `${'company'}.${'two' | 'kid'}` | `skill.${Skill}` | 'path.on';

/** Lower-case, no diacritics, đ → d, punctuation to spaces. */
export const foldAsk = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/đ/g, 'd')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();

/**
 * Folded Vietnamese and English phrases per value. Other languages arrive
 * as the chip phrases of `finder.say.*` (passed in as `extra`), so a chip
 * tapped in Japanese reads back in Japanese.
 */
const BASE: ReadonlyArray<readonly [AskValue, readonly string[]]> = [
    ['mood.chill', ['thu gian', 'nhe nhang', 'thu thai', 'thong tha', 'xa stress', 'giai toa', 'binh yen', 'de chiu', 'chill', 'relax', 'relaxing', 'calm', 'cozy', 'chill chill', 'em diu', 'khong can nghi']],
    ['mood.thrill', ['kich tinh', 'hoi hop', 'gay can', 'toc do', 'hanh dong', 'soi dong', 'thrill', 'action', 'intense', 'exciting', 'fast paced', 'adrenaline']],
    ['time.short', ['vai phut', 'mot chut', 'nhanh gon', 'choi nhanh', 'giai lao', 'gio nghi', 'nghi giai lao', 'luc ranh', 'cho xe', 'van ngan', 'ngan thoi', 'quick', 'short', 'a few minutes', 'coffee break']],
    ['time.long', ['ca buoi toi', 'ca buoi', 'ca toi', 'buoi toi', 'choi lau', 'nhieu man', 'cuoi tuan', 'ca ngay', 'long', 'all evening', 'weekend', 'many levels']],
    ['company.two', ['chung mot may', 'choi chung may', 'hai nguoi', '2 nguoi', 'choi doi', 'cung ban', 'voi ban', 'choi cung', 'hai dua', 'chung may', 'mot may', 'voi em', 'voi anh', 'voi chi', 'voi vo', 'voi chong', 'with a friend', 'two player', 'two players', '2 player', '2 players', 'together', 'same device']],
    ['company.kid', ['be', 'cho be', 'con toi', 'cho con', 'tre em', 'tre con', 'chau', 'thieu nhi', 'mau giao', 'tieu hoc', 'kid', 'kids', 'child', 'children', 'toddler', 'my son', 'my daughter']],
    ['skill.MEMORY', ['tri nho', 'ghi nho', 'nho lau', 'bo nho', 'memory', 'remember']],
    ['skill.LOGIC', ['logic', 'tu duy', 'suy luan', 'dong nao', 'tri tue', 'giai do', 'hack nao', 'thu thach tri nao', 'brain', 'puzzle', 'thinking', 'strategy', 'chien thuat']],
    ['skill.MATH', ['toan', 'hoc toan', 'tinh nham', 'phep tinh', 'cuu chuong', 'con so', 'math', 'maths', 'numbers', 'arithmetic']],
    ['skill.LANGUAGE', ['tieng anh', 'tu vung', 'chinh ta', 'doc chu', 'chu cai', 'ngon ngu', 'english', 'vocabulary', 'words', 'spelling', 'language']],
    ['skill.REFLEX', ['phan xa', 'nhanh tay', 'nhanh mat', 'tinh mat', 'reflex', 'reflexes', 'reaction', 'quick hands']],
    ['skill.CREATIVITY', ['sang tao', 'thiet ke', 'trang tri', 'to mau', 'phoi do', 'creative', 'creativity', 'design', 'decorate']],
    ['path.on', ['lo trinh', 'ke hoach', 'tung buoc', 'tung chang', 'tap luyen', 'ren luyen', 'mot buoi', 'path', 'plan', 'step by step', 'training', 'practice']],
];

/** Words that say nothing about the game: "tìm cho mình game gì đó để chơi". */
const FILLER = new Set(
    'toi minh em anh chi ban muon can tim kiem cho mot vai game games tro choi choi gi do nao de hay vui hom nay bay gio luc nay voi va hoac thi la co duoc nhe nha a oi di i want find me an some something to play the for with and or please good fun today now any phut tuoi minutes min ren hoc luyen tap ca my our nhung loai kieu the loai that su qua lam chung'.split(' '),
);

const UNIT_MIN = /^(phut|p|min|mins|minute|minutes)$/;
const UNIT_HOUR = /^(tieng|gio|hour|hours|h)$/;
const UNIT_AGE = /^(tuoi|yo|yr|yrs)$/;

/** Who took a word of the question: a value, a number, a filler word, or nobody (the topic). */
type Owner = AskValue | 'number' | null;

/**
 * Reads a question. `extra` adds phrases for values, usually the chip phrases
 * in every language of the site. Word by word, so that `without()` can give
 * the question back, accents and all, minus one understood value.
 */
export function readAsk(question: string, extra: ReadonlyArray<readonly [AskValue, string]> = []): Ask & { words: string[]; owners: Owner[] } {
    const words = question
        .slice(0, 200)
        .split(/\s+/)
        .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
        .filter(Boolean);
    const folded = words.map(foldAsk);
    const owners: Owner[] = words.map(() => null);
    const ask: Ask = { mood: null, time: null, company: null, age: null, skill: null, path: false, rest: '' };

    const table: Array<[AskValue, string[]]> = [];
    for (const [value, phrases] of BASE) for (const p of phrases) table.push([value, p.split(' ')]);
    for (const [value, p] of extra) {
        const f = foldAsk(p);
        if (f) table.push([value, f.split(' ')]);
    }
    // Longest first: "thu thach tri nao" before "tri", "cho be" before "be".
    table.sort((a, b) => b[1].length - a[1].length || b[1].join(' ').length - a[1].join(' ').length);

    // Numbers first: "5 phút", "5p", "6 tuổi", "2 tiếng".
    for (let i = 0; i < folded.length; i++) {
        const glued = /^(\d{1,3})([a-z]+)$/.exec(folded[i]);
        const n = glued ? Number(glued[1]) : /^\d{1,3}$/.test(folded[i]) ? Number(folded[i]) : NaN;
        if (Number.isNaN(n)) continue;
        const unit = glued ? glued[2] : (folded[i + 1] ?? '');
        const span = glued ? [i] : [i, i + 1];
        const yearOld = !glued && unit === 'year' && folded[i + 2] === 'old';
        if (UNIT_MIN.test(unit)) {
            if (!ask.time && n <= 10) ask.time = 'short';
            else if (!ask.time && n >= 20) ask.time = 'long';
            for (const j of span) owners[j] = ask.time ? `time.${ask.time}` : 'number';
        } else if (UNIT_HOUR.test(unit)) {
            if (!ask.time) ask.time = 'long';
            for (const j of span) owners[j] = `time.${ask.time}`;
        } else if (UNIT_AGE.test(unit) || yearOld) {
            const ownSpan = yearOld ? [i, i + 1, i + 2] : span;
            if (n >= 2 && n <= 17) {
                ask.age = n;
                if (n < 13 && !ask.company) ask.company = 'kid';
            }
            for (const j of ownSpan) owners[j] = ask.company === 'kid' ? 'company.kid' : 'number';
        }
    }

    for (const [value, phrase] of table) {
        for (let i = 0; i + phrase.length <= folded.length; i++) {
            if (!phrase.every((w, k) => owners[i + k] === null && folded[i + k] === w)) continue;
            const [facet, v] = value.split('.') as [Facet, string];
            // One value per facet: a second mood stays in the topic.
            if (facet === 'mood') { if (ask.mood && ask.mood !== v) continue; ask.mood = v as Ask['mood']; }
            else if (facet === 'time') { if (ask.time && ask.time !== v) continue; ask.time = v as Ask['time']; }
            else if (facet === 'company') { if (ask.company && ask.company !== v) continue; ask.company = v as Ask['company']; }
            else if (facet === 'skill') { if (ask.skill && ask.skill !== v) continue; ask.skill = v as Skill; }
            else ask.path = true;
            for (let k = 0; k < phrase.length; k++) owners[i + k] = value;
        }
    }
    ask.rest = words.filter((_, i) => owners[i] === null && !FILLER.has(folded[i]) && !/^\d+$/.test(folded[i])).join(' ');
    return { ...ask, words, owners };
}

/** The question with one understood value taken out, in the player's own words. */
export function without(read: { words: string[]; owners: Owner[] }, value: AskValue): string {
    return read.words.filter((_, i) => read.owners[i] !== value).join(' ');
}

/** The values a question carries, in display order. */
export function askValues(ask: Ask): AskValue[] {
    const out: AskValue[] = [];
    if (ask.company) out.push(`company.${ask.company}`);
    if (ask.mood) out.push(`mood.${ask.mood}`);
    if (ask.time) out.push(`time.${ask.time}`);
    if (ask.skill) out.push(`skill.${ask.skill}`);
    if (ask.path) out.push('path.on');
    return out;
}

/** True when the question says something a plain title search would miss. */
export function understood(ask: Ask): boolean {
    return askValues(ask).length > 0;
}

/** Every value a chip can stand for, in the order the starter chips are shown. */
export const ASK_VALUES: readonly AskValue[] = [
    'mood.chill', 'mood.thrill', 'time.short', 'time.long', 'company.two', 'company.kid',
    'skill.MEMORY', 'skill.LOGIC', 'skill.MATH', 'skill.LANGUAGE', 'skill.REFLEX', 'skill.CREATIVITY', 'path.on',
];

/** What to offer next, in this order, for facets the question did not set. */
const NEXT: readonly AskValue[] = ['company.two', 'time.short', 'mood.chill', 'mood.thrill', 'company.kid', 'time.long', 'skill.LOGIC', 'skill.MEMORY'];

/** Up to `count` ways to narrow a question down; a plan first once a skill is set. */
export function nextValues(values: readonly AskValue[], count = 4): AskValue[] {
    const facet = (v: AskValue) => v.split('.')[0];
    const taken = new Set(values.map(facet));
    const out: AskValue[] = [];
    if (values.some((v) => v.startsWith('skill.')) && !values.includes('path.on')) out.push('path.on');
    for (const v of NEXT) {
        if (out.length >= count) break;
        if (taken.has(facet(v)) || out.some((o) => facet(o) === facet(v))) continue;
        out.push(v);
    }
    return out;
}
