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

export type Facet = 'mood' | 'time' | 'company' | 'skill' | 'path' | 'genre';

export const SKILLS = ['LOGIC', 'MEMORY', 'MATH', 'LANGUAGE', 'REFLEX', 'CREATIVITY'] as const;
export type Skill = (typeof SKILLS)[number];

/**
 * S13 · Kinds of game a player names ("đua xe", "bắn nhau", "đá bóng").
 * Unlike the other facets a question can name several: "thích đua xe với
 * bắn nhau" asks for racing *and* shooting, and the answer mixes both.
 */
export const GENRES = ['racing', 'shooter', 'action', 'sports', 'adventure'] as const;
export type Genre = (typeof GENRES)[number];

export interface Ask {
    mood: 'chill' | 'thrill' | null;
    time: 'short' | 'long' | null;
    /** `solo`: playing alone, said outright or picked on a clarifying card (Doc 38). */
    company: 'solo' | 'two' | 'kid' | null;
    /** Age when the question names one ("bé 6 tuổi", "6 year old"). */
    age: number | null;
    skill: Skill | null;
    /** "lộ trình", "kế hoạch": a step-by-step session rather than a list. */
    path: boolean;
    /** Kinds of game asked for, in the order the question names them. */
    genres: Genre[];
    /** Kinds of game the question rules out ("không bắn nhau", "ko đua xe"). */
    notGenres: Genre[];
    /** What is left once the understood words are taken out: a topic or a title. */
    rest: string;
}

/** One understood value, as `facet.value` (e.g. `mood.chill`, `skill.MEMORY`). */
export type AskValue =
    | `${'mood'}.${'chill' | 'thrill'}`
    | `${'time'}.${'short' | 'long'}`
    | `${'company'}.${'solo' | 'two' | 'kid'}`
    | `skill.${Skill}`
    | 'path.on'
    | `genre.${Genre}`;

/** An empty reading, for readers that build one value by value. */
export const emptyAsk = (): Ask => ({ mood: null, time: null, company: null, age: null, skill: null, path: false, genres: [], notGenres: [], rest: '' });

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
 * Vietnamese and English phrases per value, lower case. Other languages arrive
 * as the chip phrases of `finder.say.*` (passed in as `extra`), so a chip
 * tapped in Japanese reads back in Japanese.
 *
 * A phrase is compared without accents, so "dua xe" reads like "đua xe". Where
 * dropping the accents makes two words meet ("bắn" shoot, "bạn" friend, "bán"
 * sell), the phrase is written with its accents: a word typed *with* accents
 * must then carry the same ones, a word typed without any still matches. A
 * one-word phrase marked `=` matches only with its accents ("=bắn" is not "ban").
 */
const BASE: ReadonlyArray<readonly [AskValue, readonly string[]]> = [
    ['mood.chill', ['thu gian', 'nhe nhang', 'thu thai', 'thong tha', 'xa stress', 'giai toa', 'binh yen', 'de chiu', 'chill', 'relax', 'relaxing', 'calm', 'cozy', 'chill chill', 'em diu', 'khong can nghi']],
    ['mood.thrill', ['kich tinh', 'hoi hop', 'gay can', 'toc do', 'soi dong', 'thrill', 'intense', 'exciting', 'fast paced', 'adrenaline', 'cang thang']],
    ['time.short', ['vai phut', 'mot chut', 'nhanh gon', 'choi nhanh', 'giai lao', 'gio nghi', 'nghi giai lao', 'luc ranh', 'cho xe', 'van ngan', 'ngan thoi', 'quick', 'short', 'a few minutes', 'coffee break', 'nghi trua']],
    ['time.long', ['ca buoi toi', 'ca buoi', 'ca toi', 'buoi toi', 'choi lau', 'nhieu man', 'cuoi tuan', 'ca ngay', 'long', 'all evening', 'weekend', 'many levels']],
    ['company.two', ['chung mot may', 'choi chung may', 'hai nguoi', '2 nguoi', '2ng', '2 ng', 'choi doi', 'cùng bạn', 'với bạn', 'choi cung', 'hai dua', 'chung may', 'mot may', 'cùng chơi', 'bạn bè', 'voi em', 'voi anh', 'voi chi', 'voi vo', 'voi chong', 'with a friend', 'two player', 'two players', '2 player', '2 players', 'together', 'same device']],
    ['company.solo', ['một mình', 'choi mot minh', 'mot nguoi', '1 nguoi', 'choi don', 'solo', 'alone', 'by myself', 'single player', '1 player', 'one player']],
    ['company.kid', ['bé', 'cho bé', 'con toi', 'cho con', 'tre em', 'tre con', 'chau', 'thieu nhi', 'mau giao', 'tieu hoc', 'kid', 'kids', 'child', 'children', 'toddler', 'my son', 'my daughter']],
    ['skill.MEMORY', ['tri nho', 'ghi nho', 'nho lau', 'bo nho', 'memory', 'remember']],
    ['skill.LOGIC', ['logic', 'tu duy', 'suy luan', 'dong nao', 'tri tue', 'giai do', 'hack nao', 'thu thach tri nao', 'brain', 'puzzle', 'thinking', 'strategy', 'chien thuat']],
    ['skill.MATH', ['toan', 'hoc toan', 'tinh nham', 'phep tinh', 'cuu chuong', 'con so', 'math', 'maths', 'numbers', 'arithmetic']],
    ['skill.LANGUAGE', ['tieng anh', 'tu vung', 'chinh ta', 'doc chu', 'chu cai', 'ngon ngu', 'english', 'vocabulary', 'words', 'spelling', 'language']],
    ['skill.REFLEX', ['phan xa', 'nhanh tay', 'nhanh mat', 'tinh mat', 'reflex', 'reflexes', 'reaction', 'quick hands']],
    ['skill.CREATIVITY', ['sang tao', 'thiet ke', 'trang tri', 'to mau', 'phoi do', 'creative', 'creativity', 'design', 'decorate']],
    ['path.on', ['lo trinh', 'ke hoach', 'tung buoc', 'tung chang', 'tap luyen', 'ren luyen', 'mot buoi', 'path', 'plan', 'step by step', 'training', 'practice']],
    ['genre.racing', ['đua xe', 'xe đua', '=đua', 'dua oto', 'dua o to', 'đua mô tô', 'lái xe', 'oto', 'o to', 'xe hoi', 'xe máy', 'mô tô', 'moto', 'drift', 'racing', 'race', 'car', 'cars', 'driving', 'xe tải']],
    ['genre.shooter', ['bắn nhau', 'bắn súng', 'bắn tăng', 'bắn máy bay', 'bắn bóng', 'bắn bi', 'bắn cung', 'súng', '=bắn', 'shooter', 'shooting', 'shoot', 'gun', 'guns', 'fps', 'sniper']],
    ['genre.action', ['hanh dong', 'đánh nhau', 'chiến đấu', 'đối kháng', 'võ thuật', 'siêu anh hùng', 'ninja', 'action', 'fighting', 'fight', 'battle']],
    ['genre.sports', ['the thao', 'bóng đá', 'đá bóng', 'đá banh', 'bóng rổ', 'bóng chuyền', 'cầu lông', 'tennis', 'golf', 'sport', 'sports', 'soccer', 'football', 'basketball']],
    ['genre.adventure', ['phiêu lưu', 'khám phá', 'vượt chướng ngại', 'chạy nhảy', 'leo trèo', 'adventure', 'platform', 'platformer', 'explore']],
];

/**
 * Chat spellings, folded: "ko" is "không", "vs" is "với". Replaced word for
 * word before reading (the player's own words stay for `without()`).
 */
const SHORT: Record<string, string> = {
    ko: 'khong', k: 'khong', kh: 'khong', khg: 'khong', hok: 'khong', hong: 'khong', hem: 'khong', hk: 'khong',
    vs: 'voi', vois: 'voi', dc: 'duoc', dk: 'duoc', j: 'gi', ji: 'gi', mk: 'minh', mik: 'minh', mjk: 'minh',
    bn: 'ban', b: 'ban', e: 'em', ng: 'nguoi', thik: 'thich', thjk: 'thich', nhiu: 'nhieu', wa: 'qua', z: 'vay', v: 'vay',
};

/** Words that turn the phrase after them around: "không bắn nhau", "đừng đua xe". */
const NEGATION = new Set(['khong', 'chang', 'cha', 'dung', 'ghet', 'not', 'no', 'dont', 'without', 'hate']);
/** Words that may sit between a negation and its phrase: "không thích lắm bắn nhau". */
const NEG_GAP = new Set(['thich', 'muon', 'can', 'choi', 'game', 'kieu', 'loai', 'lam', 'phai', 'like', 'want', 'play', 'games', 'co']);

/** Words that say nothing about the game: "tìm cho mình game gì đó để chơi". */
const FILLER = new Set(
    (
        'toi minh em anh chi ban muon can tim kiem cho mot vai game games tro choi choi gi do nao de hay vui hom nay bay gio luc nay voi va hoac thi la co duoc nhe nha a oi di i want find me an some something to play the for with and or please good fun today now any phut tuoi minutes min ren hoc luyen tap ca my our nhung loai kieu the loai that su qua lam chung' +
        // S13 · chat words: liking, the device, "is there", "please suggest".
        ' thich ua me ghien nghien khoai khong ko nhau tren dien thoai dt mobile phone may tinh laptop pc ipad tablet nhieu it hon nua ok oke xin goi y gioi thieu chut xiu ma nhung vay day nhe ne cai con dang dua nao ha hem like love enjoy on mobile phone also too but kinda really very' +
        // Doc 38 · being bored says nothing about the game: "chán quá, chơi gì giờ".
        ' chan buon gio bored boring'
    ).split(' '),
);

const UNIT_MIN = /^(phut|p|min|mins|minute|minutes)$/;
const UNIT_HOUR = /^(tieng|gio|hour|hours|h)$/;
const UNIT_AGE = /^(tuoi|yo|yr|yrs)$/;

/** Who took a word of the question: a value, a number, a filler word, or nobody (the topic). */
type Owner = AskValue | 'number' | 'not' | null;

/**
 * Reads a question. `extra` adds phrases for values, usually the chip phrases
 * in every language of the site. Word by word, so that `without()` can give
 * the question back, accents and all, minus one understood value.
 */
export function readAsk(question: string, extra: ReadonlyArray<readonly [AskValue, string]> = []): Ask & { words: string[]; owners: Owner[] } {
    const words = question
        .slice(0, 200)
        // Dashes split words too: "Что-то" is two words, as its chip phrase is read.
        .split(/[\s\p{Pd}]+/u)
        .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
        .filter(Boolean);
    const folded = words.map((w) => {
        const f = foldAsk(w);
        return SHORT[f] ?? f;
    });
    // The word as typed, lower case, accents kept (for "bắn" against "bạn").
    const typed = words.map((w) => w.normalize('NFC').toLowerCase());
    const owners: Owner[] = words.map(() => null);
    const ask: Ask = emptyAsk();

    const table: Array<[AskValue, Token[]]> = [];
    for (const [value, phrases] of BASE) for (const p of phrases) table.push([value, tokens(p)]);
    for (const [value, p] of extra) {
        const f = foldAsk(p);
        // Chat spellings apply to the phrase too ("Rápido e intenso": "e" reads as "em" in a question).
        if (f) table.push([value, f.split(' ').map((w) => ({ fold: SHORT[w] ?? w, raw: null, strict: false }))]);
    }
    // Longest first: "thu thach tri nao" before "tri", "cho be" before "be",
    // "bắn nhau" before "với bạn" (so "voi ban nhau" is about shooting).
    const size = (p: Token[]) => p.reduce((n, w) => n + w.fold.length, 0) + p.length - 1;
    table.sort((a, b) => b[1].length - a[1].length || size(b[1]) - size(a[1]));
    const fits = (w: Token, i: number) =>
        owners[i] === null && folded[i] === w.fold && (w.raw === null || typed[i] === w.raw || (!w.strict && !accented(typed[i])));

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
            if (!phrase.every((w, k) => fits(w, i + k))) continue;
            const [facet, v] = value.split('.') as [Facet, string];
            const neg = negationBefore(folded, owners, i);
            if (neg !== null) {
                // "không bắn nhau": rule the kind out. "không kịch tính": the other mood.
                // "ko thích giải đố": simply not asked.
                owners[neg] = 'not';
                for (let k = 0; k < phrase.length; k++) owners[i + k] = 'not';
                if (facet === 'genre') {
                    if (!ask.notGenres.includes(v as Genre)) ask.notGenres.push(v as Genre);
                } else if (facet === 'mood' && !ask.mood) ask.mood = v === 'chill' ? 'thrill' : 'chill';
                continue;
            }
            // One value per facet (genres excepted): a second mood stays in the topic.
            if (facet === 'genre') { if (!ask.genres.includes(v as Genre)) ask.genres.push(v as Genre); }
            else if (facet === 'mood') { if (ask.mood && ask.mood !== v) continue; ask.mood = v as Ask['mood']; }
            else if (facet === 'time') { if (ask.time && ask.time !== v) continue; ask.time = v as Ask['time']; }
            else if (facet === 'company') { if (ask.company && ask.company !== v) continue; ask.company = v as Ask['company']; }
            else if (facet === 'skill') { if (ask.skill && ask.skill !== v) continue; ask.skill = v as Skill; }
            else ask.path = true;
            for (let k = 0; k < phrase.length; k++) owners[i + k] = value;
        }
    }
    // Kinds in the order the question names them ("đua xe với bắn nhau": racing first).
    const firstAt = (g: Genre) => owners.indexOf(`genre.${g}`);
    ask.genres.sort((a, b) => firstAt(a) - firstAt(b));
    // A kind both asked for and ruled out ("đua xe, không đua mô tô") stays asked.
    ask.notGenres = ask.notGenres.filter((g) => !ask.genres.includes(g));
    ask.rest = words.filter((_, i) => owners[i] === null && !FILLER.has(folded[i]) && !/^\d+$/.test(folded[i])).join(' ');
    return { ...ask, words, owners };
}

/** One word of a phrase: folded, and as written when the accents matter. */
interface Token {
    fold: string;
    raw: string | null;
    strict: boolean;
}

const accented = (w: string): boolean => w.normalize('NFD') !== w || w.includes('đ');

function tokens(phrase: string): Token[] {
    const strict = phrase.startsWith('=');
    return phrase
        .replace(/^=/, '')
        .split(' ')
        .map((w) => {
            const raw = w.normalize('NFC');
            return { fold: foldAsk(raw), raw: accented(raw) ? raw : null, strict };
        });
}

/** The free negation word just before position `i` (at most two "thích/muốn" words between), or null. */
function negationBefore(folded: string[], owners: Owner[], i: number): number | null {
    for (let j = i - 1; j >= 0 && j >= i - 3; j--) {
        if (owners[j] !== null) return null;
        if (NEGATION.has(folded[j])) return j;
        if (!NEG_GAP.has(folded[j])) return null;
    }
    return null;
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
    for (const g of ask.genres ?? []) out.push(`genre.${g}`);
    return out;
}

/** True when the question says something a plain title search would miss. */
export function understood(ask: Ask): boolean {
    return askValues(ask).length > 0;
}

/** Every value a chip can stand for, in the order the starter chips are shown. */
export const ASK_VALUES: readonly AskValue[] = [
    'mood.chill', 'mood.thrill', 'time.short', 'time.long', 'company.two', 'company.kid',
    'company.solo',
    'skill.MEMORY', 'skill.LOGIC', 'skill.MATH', 'skill.LANGUAGE', 'skill.REFLEX', 'skill.CREATIVITY', 'path.on',
    'genre.racing', 'genre.shooter', 'genre.action', 'genre.sports', 'genre.adventure',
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
