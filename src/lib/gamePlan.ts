import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboGame, PlayComboCategoryId } from '@/src/data/playcombo';
import type { TranslationKey } from '@/src/constants/translations';

/**
 * Intent-to-Game-Plan (charter §8.1): turn a free-text goal — a learning
 * outcome, a Bible verse, a family context — into a 3-stage playable plan.
 *
 * Deliberately NOT a model call. The charter's commitment #5 says AI on
 * Game9K exists only to suggest learning paths, and the first version has to
 * work for a signed-out visitor on a phone in under a frame: this is a
 * deterministic keyword matcher over the static arcade catalogue, so the same
 * input always yields the same plan (shareable links reproduce exactly), no
 * text leaves the device, and nothing here can hallucinate a game that is
 * not in `playcombo-games.json`. The pgvector hybrid upgrade path is
 * documented in the charter; the contract this module keeps is the UI's.
 */

/** Lower-cases and strips diacritics so "bài" matches "bai" (same rule as searchArcade). */
const fold = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

/** Intent vocabulary. Keywords ≥4 chars match as substrings; shorter ones as tokens. */
const SKILL_KEYWORDS: Record<string, string[]> = {
    // 'cửu chương' folds to 'cuu chuong' (c-ư-u), not 'cua' — the horn on ư
    // strips to a plain u, so the old 'cua chuong' needle never matched.
    math: ['so hoc', 'toan hoc', 'tuong phan', 'cuu chuong', 'cua chuong', 'tinh nham', 'cong tru', 'nhan chia', 'dem so', 'number', 'math', 'multiplication', 'division', 'subtraction', 'addition', 'calculat', 'arithmetic', 'counting', '2048'],
    logic: ['giai do', 'tri tue', 'suy luan', 'logic', 'puzzle', 'brain', 'reason', 'strateg', 'riddle'],
    language: ['chu cai', 'ngon ngu', 'doc hieu', 'viet van', 'spelling', 'reading', 'writing', 'alphabet', 'vocab', 'english', 'tieng anh', 'word'],
    science: ['khoa hoc', 'vu tru', 'thi nghiem', 'thien nhien', 'science', 'space', 'experiment', 'physics', 'chemistry', 'biology', 'nature'],
    focus: ['tap trung', 'chu y', 'concentration', 'focus', 'attention'],
    patience: ['kien nhan', 'cham chi', 'patience', 'persever', 'diligence'],
    creativity: ['sang tao', 've danh', 'mau sac', 'trang tri', 'nau an', 'creative', 'creativity', 'drawing', 'paint', 'design', 'decorate', 'cooking'],
    memory: ['bo nho', 'ghi nho', 'memory', 'memo'],
};

const VIRTUE_KEYWORDS: Record<string, string[]> = {
    courage: ['can dam', 'an hung', 'courage', 'brave', 'daring', 'hero'],
    forgiveness: ['tha thu', 'nhan ai', 'tu te', 'forgive', 'mercy', 'kindness'],
    sharing: ['chia se', 'hao phong', 'sharing', 'generous'],
    friendship: ['ban be', 'tinh ban', 'hop tac', 'gia dinh', 'con cai', 'cuoi tuan', 'friend', 'teamwork', 'cooperat', 'family', 'children', 'weekend'],
    peace: ['binh an', 'thu giang', 'peace', 'calm', 'serene'],
    listening: ['lang nghe', 'nghe loi', 'listen', 'obedien'],
};

/** Verse reference → the virtue/skill axes it activates (charter §8.1, 4 pillars). */
const VERSE_MAP: Record<string, string[]> = {
    'st 1,27': ['creativity'],
    'lc 11,28': ['focus', 'listening'],
    'mt 22,37': ['sharing', 'friendship'],
    'pl 4,8': ['peace', 'listening'],
};

/** Category affinity: which arcade shelves tend to carry which intent. */
const CATEGORY_AFFINITY: Record<string, PlayComboCategoryId[]> = {
    math: ['2048', 'puzzle', 'quiz'],
    logic: ['puzzle', '2048', 'mahjong'],
    language: ['quiz', 'puzzle'],
    science: ['puzzle', 'arcade'],
    focus: ['puzzle', 'mahjong', 'cards'],
    patience: ['mahjong', 'cards', 'puzzle'],
    creativity: ['girls', 'arcade', 'match3'],
    memory: ['mahjong', 'cards', 'match3'],
    courage: ['adventure', 'platform', 'stickman'],
    forgiveness: ['girls', 'quiz'],
    sharing: ['quiz', 'girls'],
    friendship: ['quiz', 'girls', 'sports'],
    peace: ['mahjong', 'cards', 'match3'],
    listening: ['quiz', 'puzzle'],
};

/** Chặng 1 wants a light, immediately-winnable shelf; Chặng 3 a warm closer. */
const WARMUP_CATEGORIES: PlayComboCategoryId[] = ['arcade', '2048', 'match3'];
const CLOSING_CATEGORIES: PlayComboCategoryId[] = ['girls', 'adventure', 'platform', 'quiz'];

export interface VerseRef {
    /** Display form, e.g. "Lc 11,28". */
    ref: string;
    axes: string[];
}

export interface GameIntent {
    /** Folded skill tags found in the text (math, focus, …). */
    skills: string[];
    /** Folded virtue tags found in the text (courage, sharing, …). */
    virtues: string[];
    verse: VerseRef | null;
    /** The original text, whitespace-normalised (for the "For: {term}" line). */
    text: string;
}

export interface PlanPick {
    game: PlayComboGame;
    /** i18n key for the one-line reason shown under the title. */
    reasonKey: 'search.plan.pick1' | 'search.plan.pick2' | 'search.plan.pick3';
}

export interface GamePlanStage {
    stage: 1 | 2 | 3;
    /** i18n keys; the panel composes name + description. */
    nameKey: TranslationKey;
    descKey: TranslationKey;
    minutes: number;
    picks: PlanPick[];
}

export interface GamePlan {
    intent: GameIntent;
    stages: GamePlanStage[];
    /** Deterministic fallback used only when no keyword matched at all. */
    isEmpty: boolean;
}

/** Token-aware keyword probe: short keywords need a whole token, long ones a substring. */
function hasKeyword(haystack: string, keyword: string): boolean {
    if (keyword.length <= 3) {
        return haystack.split(/[^a-z0-9]+/).includes(keyword);
    }
    return haystack.includes(keyword);
}

function matchTags(haystack: string, table: Record<string, string[]>): string[] {
    const hits: string[] = [];
    for (const [tag, keywords] of Object.entries(table)) {
        if (keywords.some((keyword) => hasKeyword(haystack, keyword))) hits.push(tag);
    }
    return hits;
}

/**
 * A verse looks like "St 1,27" / "lc 11,28" / "Pl 4,8" — book code, chapter,
 * comma, verse. Book codes are the Catholic VI/EN abbreviations the charter
 * quotes; the map only assigns axes to the four pillar verses, any other
 * reference still yields a verse chip with no forced axes.
 */
const VERSE_BOOK_CODES = '1\\s?cr|2\\s?cr|1\\s?ga|2\\s?ga|1\\s?tx|2\\s?tx|st|mt|lc|ga|pl|gc|rm|dt|tv|ys|cn|kn|ed|hs|am|gd|pt|phl|gl|cl|gn|xh|lv|ds|nm|đn';

function findVerse(text: string): VerseRef | null {
    // Fresh regex per call: a shared /g regex keeps lastIndex between calls
    // and would alternate between matching and silently missing.
    const pattern = new RegExp(`\\b(${VERSE_BOOK_CODES})\\s+(\\d{1,3}),(\\d{1,3})\\b`, 'gi');
    const match = pattern.exec(text);
    if (!match) return null;
    // Display form: "lc" → "Lc", "1 cr" → "1 Cr" (book part only).
    const book = match[1].replace(/\s+/g, ' ').toLowerCase();
    const displayBook = book.replace(/^(\d?\s?[a-zđ])/, (part) =>
        part.toUpperCase(),
    );
    const ref = `${displayBook} ${match[2]},${match[3]}`;
    const key = `${book} ${match[2]},${match[3]}`;
    const mapped = VERSE_MAP[key];
    return { ref, axes: mapped ? [...mapped] : [] };
}

/** Normalise whitespace; callers pass an already-sanitised string. */
export function parseIntent(rawText: string): GameIntent {
    const text = rawText.replace(/\s+/g, ' ').trim();
    const haystack = fold(text);
    const verse = findVerse(text);

    const skills = matchTags(haystack, SKILL_KEYWORDS);
    const virtues = matchTags(haystack, VIRTUE_KEYWORDS);
    if (verse) {
        for (const axis of verse.axes) {
            if (SKILL_KEYWORDS[axis] && !skills.includes(axis)) skills.push(axis);
            if (VIRTUE_KEYWORDS[axis] && !virtues.includes(axis)) virtues.push(axis);
        }
    }
    return { skills, virtues, verse, text };
}

/**
 * True when the text should be read as a goal rather than a game name.
 *
 * A verse reference always is; otherwise the text must be sentence-shaped
 * (several words) AND carry at least one intent tag — "candy crush" stays a
 * title search, "bé7 tuổi hay sợ bảng cửu chương" becomes a plan.
 *
 * The bar is ≥3 words (was ≥4): "học tiếng anh" carries the `language` tag
 * but is exactly three words, and the stricter gate turned a real goal into
 * a dead-end zero-results page (design S11). Two-word queries like
 * "game 2048" still stay searches — the tag alone is not enough.
 */
export function looksLikeIntent(rawText: string): boolean {
    const intent = parseIntent(rawText);
    const wordCount = intent.text.split(' ').length;
    const hasTags = intent.skills.length > 0 || intent.virtues.length > 0;
    if (intent.verse) return true;
    return hasTags && wordCount >= 3;
}

interface ScoredGame {
    game: PlayComboGame;
    score: number;
}

/** Relevance over title (×4), description (×1) and category affinity (×2). */
function scoreGame(game: PlayComboGame, axes: string[]): number {
    const title = fold(game.title);
    const description = fold(game.description);
    let score = 0;
    for (const axis of axes) {
        const keywords = [...(SKILL_KEYWORDS[axis] ?? []), ...(VIRTUE_KEYWORDS[axis] ?? [])];
        const affinity = CATEGORY_AFFINITY[axis] ?? [];
        if (affinity.includes(game.category)) score += 2;
        for (const keyword of keywords) {
            if (hasKeyword(title, keyword)) score += 4;
            else if (hasKeyword(description, keyword)) score += 1;
        }
    }
    return score;
}

/**
 * Deterministic seed from the folded text: the same goal always opens the
 * same plan, so a shared link reproduces it byte for byte without storing
 * anything server-side.
 */
function seedFrom(text: string): number {
    let seed = 0;
    for (let i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) >>> 0;
    return seed;
}

/**
 * Stable public hash of a term's intent — the plan's URL-safe identity.
 *
 * Same function on both sides of the app: the search panel puts it in
 * `/play/{id}?plan=…` links, the play bar looks the record up by it, and the
 * share button relies on `?term=` recomputing the exact same value, so a
 * shared link and a local progress record always refer to one plan.
 */
export function planHash(term: string): string {
    return seedFrom(fold(parseIntent(term).text)).toString(36);
}

function pickStable(pool: ScoredGame[], offset: number): PlayComboGame | null {
    if (pool.length === 0) return null;
    return pool[offset % pool.length].game;
}

/**
 * Build the 3-stage plan (charter §8.1): warm-up → core skills → warm
 * closer. Every stage always yields one game — when the keywords match
 * nothing the plan degrades to a deterministic rotation over the catalogue
 * instead of rendering an empty card, and `isEmpty` tells the panel to say
 * so honestly rather than pretend the match was meaningful.
 */
export function buildGamePlan(rawText: string): GamePlan {
    const intent = parseIntent(rawText);
    const axes = [...intent.skills, ...intent.virtues];

    const used = new Set<string>();
    const take = (game: PlayComboGame | null): PlayComboGame | null => {
        if (!game || used.has(game.id)) return null;
        used.add(game.id);
        return game;
    };

    const scored: ScoredGame[] = playComboGames
        .map((game) => ({ game, score: scoreGame(game, axes) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title));

    const seed = seedFrom(fold(intent.text));
    const fallbackOffset = seed % playComboGames.length;

    // Chặng 2 — core: the two best matches (one when only one matched).
    // When nothing matched, fall back to the deterministic rotation so the
    // stage never renders empty; the panel's `isEmpty` flag still says out
    // loud that the match was weak rather than implying a real hit.
    const corePicks: PlanPick[] = [];
    for (const entry of scored) {
        if (corePicks.length >= 2) break;
        const game = take(entry.game);
        if (game) corePicks.push({ game, reasonKey: 'search.plan.pick2' });
    }
    for (let i = 0; corePicks.length < 2 && i < playComboGames.length; i++) {
        const game = playComboGames[(fallbackOffset + 13 + i) % playComboGames.length];
        if (used.has(game.id)) continue;
        used.add(game.id);
        corePicks.push({ game, reasonKey: 'search.plan.pick2' });
    }

    // Chặng 1 — warm-up: light shelf first, then any unused game.
    const warmupPool: ScoredGame[] = [];
    for (let i = 0; i < playComboGames.length; i++) {
        const game = playComboGames[(fallbackOffset + i) % playComboGames.length];
        if (used.has(game.id)) continue;
        if (WARMUP_CATEGORIES.includes(game.category)) warmupPool.push({ game, score: 0 });
    }
    const warmupGame = take(pickStable(warmupPool, 0)) ?? take(pickStable(
        playComboGames.map((game) => ({ game, score: 0 })),
        fallbackOffset,
    ));

    // Chặng 3 — warm closer: preference for the gentle shelves, any unused game.
    const closingPool: ScoredGame[] = [];
    for (let i = 0; i < playComboGames.length; i++) {
        const game = playComboGames[(fallbackOffset + 7 + i) % playComboGames.length];
        if (used.has(game.id)) continue;
        if (CLOSING_CATEGORIES.includes(game.category)) closingPool.push({ game, score: 0 });
    }
    const closingGame = take(pickStable(closingPool, 0)) ?? take(pickStable(
        playComboGames.map((game) => ({ game, score: 0 })),
        fallbackOffset + 3,
    ));

    const stages: GamePlanStage[] = [
        {
            stage: 1,
            nameKey: 'search.plan.stage1',
            descKey: 'search.plan.stage1Desc',
            minutes: 5,
            picks: warmupGame ? [{ game: warmupGame, reasonKey: 'search.plan.pick1' }] : [],
        },
        {
            stage: 2,
            nameKey: 'search.plan.stage2',
            descKey: 'search.plan.stage2Desc',
            minutes: 10,
            picks: corePicks,
        },
        {
            stage: 3,
            nameKey: 'search.plan.stage3',
            descKey: 'search.plan.stage3Desc',
            minutes: 5,
            picks: closingGame ? [{ game: closingGame, reasonKey: 'search.plan.pick3' }] : [],
        },
    ];

    return { intent, stages, isEmpty: axes.length === 0 };
}
