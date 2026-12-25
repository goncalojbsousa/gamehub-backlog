import type { Subject } from '@/src/lib/learn/subjects';
import type { PlayComboGame, PlayComboCategoryId } from '@/src/data/playcombo';

/**
 * Intent half of the Game Plan: parsing and hashing a goal, safe for client
 * components. `gamePlan.ts` (server only) builds the plan over the catalogue.
 *
 * Intent-to-Game-Plan (charter §8.1): turn a free-text goal — a learning
 * outcome, a way of caring for the world, a family or friends context — into
 * a 3-stage playable plan. Mission (docs/quy-tac/01-san-pham.md): "Chung tay
 * chăm sóc thế giới con người được trao tặng, và thương yêu nhau", so two axes
 * carry it directly: `care` (nature, the planet, animals, health) and
 * `friendship`/`sharing`/`forgiveness` (playing together, helping, kindness).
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
export const fold = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

/** Intent vocabulary. Keywords ≥4 chars match as substrings; shorter ones as tokens. */
export const SKILL_KEYWORDS: Record<string, string[]> = {
    // 'cửu chương' folds to 'cuu chuong' (c-ư-u), not 'cua' — the horn on ư
    // strips to a plain u, so the old 'cua chuong' needle never matched.
    math: ['so hoc', 'toan hoc', 'tuong phan', 'cuu chuong', 'cua chuong', 'tinh nham', 'cong tru', 'nhan chia', 'dem so', 'number', 'math', 'multiplication', 'division', 'subtraction', 'addition', 'calculat', 'arithmetic', 'counting', '2048'],
    logic: ['giai do', 'tri tue', 'suy luan', 'logic', 'puzzle', 'brain', 'reason', 'strateg', 'riddle'],
    language: ['chu cai', 'ngon ngu', 'doc hieu', 'viet van', 'spelling', 'reading', 'writing', 'alphabet', 'vocab', 'english', 'tieng anh', 'word'],
    science: ['khoa hoc', 'vu tru', 'thi nghiem', 'thien nhien', 'thien van', 'he mat troi', 'science', 'space', 'experiment', 'physics', 'chemistry', 'biology', 'nature', 'astronom', 'solar'],
    // Citizen science (Foldit, Eterna, Phylo): the only games where "góp sức
    // cho khoa học" is true. The plan links to them, it never claims our own
    // learning games contribute to research.
    citizenScience: ['khoa hoc cong dan', 'gop suc cho khoa hoc', 'protein', 'gap chuoi', 'foldit', 'eterna', 'phylo', 'citizen science', 'folding'],
    focus: ['tap trung', 'chu y', 'concentration', 'focus', 'attention'],
    patience: ['kien nhan', 'cham chi', 'patience', 'persever', 'diligence'],
    creativity: ['sang tao', 've danh', 'mau sac', 'trang tri', 'nau an', 'creative', 'creativity', 'drawing', 'paint', 'design', 'decorate', 'cooking'],
    memory: ['bo nho', 'ghi nho', 'memory', 'memo'],
};

export const VIRTUE_KEYWORDS: Record<string, string[]> = {
    // Mission, first half: caring for the world we were given.
    care: ['cham soc', 'moi truong', 'trong cay', 'cay xanh', 'rac thai', 'tai che', 'dong vat', 'thu cung', 'dai duong', 'bien ca', 'khi hau', 'trai dat', 'hanh tinh', 'suc khoe', 'bao ve', 'environment', 'recycl', 'ecolog', 'planet', 'earth', 'animal', 'ocean', 'garden', 'farm', 'plant', 'climate', 'health', 'doctor', 'nurse', 'clean'],
    courage: ['can dam', 'an hung', 'courage', 'brave', 'daring', 'hero'],
    // Mission, second half: loving one another, shown by what people do.
    forgiveness: ['tha thu', 'nhan ai', 'tu te', 'tot bung', 'forgive', 'mercy', 'kindness', 'kind'],
    sharing: ['chia se', 'hao phong', 'giup ban', 'giup do', 'tang qua', 'sharing', 'generous', 'help'],
    friendship: ['ban be', 'tinh ban', 'hop tac', 'gia dinh', 'con cai', 'cuoi tuan', 'thuong yeu', 'yeu thuong', 'thuong nhau', 'choi cung', 'nguoi than', 'ong ba', 'bo me', 'anh chi em', 'friend', 'teamwork', 'cooperat', 'family', 'children', 'weekend', 'together'],
    peace: ['binh an', 'thu gian', 'thu giang', 'peace', 'calm', 'serene', 'relax'],
    listening: ['lang nghe', 'listen'],
};

/**
 * Reference typed by the player → the axes it activates.
 *
 * Kept on the understanding side only (decision 18/12/2026, rule "Làm theo,
 * không chỉ nói" in docs/quy-tac/01): someone who types "St 2,15" gets a plan
 * about caring for the world instead of an empty one, but no reference, verse
 * text or book name is ever written back on the page, the share card or the
 * badges. The only text shown is what the player typed themself.
 */
const VERSE_MAP: Record<string, string[]> = {
    'st 1,27': ['creativity'],
    'st 2,15': ['care'],
    'lc 11,28': ['focus', 'listening'],
    'mt 22,37': ['sharing', 'friendship'],
    'ga 13,34': ['friendship', 'sharing'],
    'ga 15,12': ['friendship', 'sharing'],
    'lc 10,37': ['sharing', 'forgiveness'],
    'pl 4,8': ['peace', 'listening'],
};

/** Category affinity: which arcade shelves tend to carry which intent. */
export const CATEGORY_AFFINITY: Record<string, PlayComboCategoryId[]> = {
    math: ['2048', 'puzzle', 'quiz'],
    logic: ['puzzle', '2048', 'memory'],
    language: ['quiz', 'puzzle'],
    science: ['puzzle', 'arcade'],
    citizenScience: ['puzzle'],
    care: ['girls', 'puzzle'],
    focus: ['puzzle', 'memory', 'match3'],
    patience: ['puzzle', 'memory', 'match3'],
    creativity: ['girls', 'arcade', 'match3'],
    memory: ['memory', 'match3', 'puzzle'],
    courage: ['adventure', 'platform', 'stickman'],
    forgiveness: ['girls', 'quiz'],
    sharing: ['quiz', 'girls'],
    friendship: ['quiz', 'girls', 'sports'],
    peace: ['match3', 'memory', 'puzzle'],
    listening: ['quiz', 'puzzle'],
};

/** Chặng 1 wants a light, immediately-winnable shelf; Chặng 3 a warm closer. */
export const WARMUP_CATEGORIES: PlayComboCategoryId[] = ['arcade', '2048', 'match3'];
export const CLOSING_CATEGORIES: PlayComboCategoryId[] = ['girls', 'adventure', 'platform', 'quiz'];

export interface VerseRef {
    /** Normalised form, e.g. "Lc 11,28". Internal only: never rendered (rule "Làm theo, không chỉ nói"). */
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
    reasonKey: 'search.plan.pick1' | 'search.plan.pick2' | 'search.plan.pick3' | 'search.plan.pick3Together';
}

export interface GamePlanStage {
    stage: 1 | 2 | 3;
    /**
     * i18n keys; the panel composes name + description. Spelled out here, in a module the panel
     * imports, so the build ships these strings with the panel (tools/i18n/vi-split.cjs): the plan
     * itself is built on the server (src/lib/gamePlan.ts).
     */
    nameKey: 'search.plan.stage1' | 'search.plan.stage2' | 'search.plan.stage3';
    descKey: 'search.plan.stage1Desc' | 'search.plan.stage2Desc' | 'search.plan.stage3Desc';
    minutes: number;
    picks: PlanPick[];
}

/** A real citizen-science game, linked (never hosted) when the plan is about science or care. */
export interface ScienceLink {
    name: string;
    url: string;
}

/** What the player can check by themself at the end; the words are in src/components/study/copy.ts. */
export type PlanGoal = 'english' | 'math' | 'knowledge' | 'memory' | 'logic' | 'focus' | 'creativity' | 'together';

export interface GamePlan {
    intent: GameIntent;
    /** Set when the goal is a school subject the selection has games for: the stages are then meet, practise, recall. */
    subject: Subject | null;
    /** Null only for a goal nothing was understood of. */
    goal: PlanGoal | null;
    stages: GamePlanStage[];
    /**
     * Foldit / Eterna / Phylo when the goal is about science or caring for the
     * world: the only games where "góp sức cho khoa học" may be said.
     */
    scienceLinks: ScienceLink[];
    /** Stage 3 was picked from the play-together shelf (goal about family or friends). */
    together: boolean;
    /** Deterministic fallback used only when no keyword matched at all. */
    isEmpty: boolean;
}

/** Token-aware keyword probe: short keywords need a whole token, long ones a substring. */
export function hasKeyword(haystack: string, keyword: string): boolean {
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

/**
 * Deterministic seed from the folded text: the same goal always opens the
 * same plan, so a shared link reproduces it byte for byte without storing
 * anything server-side.
 */
export function seedFrom(text: string): number {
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
