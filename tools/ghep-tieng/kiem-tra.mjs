/**
 * Kiểm tra danh sách từ của "Ghép tiếng cùng Chip" (docs/nghiep-vu/64-danh-sach-tu-ghep-tieng.md).
 *
 * Danh sách từ do Game9K tự soạn, CC0 1.0. Không đối chiếu, không lọc từ danh sách hay từ điển nào khác.
 *
 *   node tools/ghep-tieng/kiem-tra.mjs          kiểm, in thống kê và thử tạo 1.000 bàn
 *   node tools/ghep-tieng/kiem-tra.mjs --mau 30 in thêm 30 từ ngẫu nhiên kèm nghĩa
 *
 * Bàn 4×4, mỗi ô một tiếng. Một từ là một đường 2–3 ô kề nhau (ngang, dọc, chéo), mỗi ô dùng một lần,
 * đọc theo thứ tự đi qua. Người chơi có thể đi theo cả hai chiều, nên mục chặn được kiểm cả hai chiều.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const WORDS_FILE = path.join(ROOT, 'public/g/word-link/words.tsv');
export const BLOCK_FILE = path.join(ROOT, 'tools/ghep-tieng/chan.txt');
export const LICENSE_LINE = '# Danh sách từ do Game9K tự soạn, CC0 1.0';
export const COLUMNS = ['tu', 'chu_de', 'do_kho', 'nghia'];

/** Chủ đề cố định, theo thứ tự sắp xếp của file. */
export const TOPICS = {
    'gia-dinh': 'Gia đình',
    'truong-hoc': 'Trường học',
    'con-vat': 'Con vật',
    'cay-hoa': 'Cây cối và hoa',
    'mon-an': 'Món ăn Việt',
    'do-uong': 'Đồ uống không cồn',
    'trai-cay': 'Trái cây',
    'thoi-tiet': 'Thời tiết và mùa',
    'thien-nhien': 'Thiên nhiên',
    'do-dung': 'Đồ dùng trong nhà',
    'quan-ao': 'Quần áo',
    'nghe-nghiep': 'Nghề nghiệp',
    'phuong-tien': 'Phương tiện',
    'the-thao': 'Thể thao',
    'nghe-thuat': 'Âm nhạc và nghệ thuật',
    'co-the': 'Cơ thể',
    'cam-xuc': 'Cảm xúc tốt',
    'tinh-cach': 'Tính cách tốt',
    'mau-hinh': 'Màu sắc và hình dạng',
    'tet-le-hoi': 'Tết và lễ hội dân gian',
    'que-huong': 'Quê hương',
    'khoa-hoc': 'Vũ trụ và khoa học',
    'do-choi': 'Đồ chơi và trò chơi dân gian',
};
export const TOPIC_ORDER = Object.keys(TOPICS);

/**
 * Chủ đề của bàn (gợi ý "Hôm nay: …"): mã bàn → tên và các mã `chu_de` lấy từ. Giống TOPICS, trừ
 * "Tính cách tốt" gộp chung với "Cảm xúc tốt" vì riêng nó không đủ từ đan nhau (tài liệu 64 §6).
 * @type {Record<string, { name: string, topics: string[] }>}
 */
export const BOARD_TOPICS = Object.fromEntries(
    TOPIC_ORDER.filter((t) => t !== 'tinh-cach').map((t) => [
        t,
        t === 'cam-xuc' ? { name: 'Cảm xúc và tính cách tốt', topics: ['cam-xuc', 'tinh-cach'] } : { name: TOPICS[t], topics: [t] },
    ]),
);
export const MIN_WORDS_PER_BOARD = 12;

const collator = new Intl.Collator('vi', { sensitivity: 'variant' });
export const compareVi = (a, b) => collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------- âm tiết

const TONE_MARKS = new Set(['\u0300', '\u0301', '\u0309', '\u0303', '\u0323']); // huyền, sắc, hỏi, ngã, nặng
const INITIALS = ['ngh', 'ng', 'nh', 'ch', 'gh', 'gi', 'kh', 'ph', 'qu', 'th', 'tr', 'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x', ''];
const RHYMES = new Set(
    `a ac ach ai am an ang anh ao ap at au ay ăc ăm ăn ăng ăp ăt âc âm ân âng âp ât âu ây
    e ec em en eng eo ep et ê êch êm ên ênh êp êt êu
    i ia ich im in inh ip it iu iêc iêm iên iêng iêp iêt iêu
    o oc oi om on ong op ot oong ooc oa oac oach oai oam oan oang oanh oao oap oat oay oăc oăm oăn oăng oăt oe oen oeo oet
    ô ôc ôi ôm ôn ông ôp ôt ơ ơi ơm ơn ơp ơt
    u uc ui um un ung up ut ua uân uâng uât uây uê uêch uênh uôc uôi uôm uôn uông uôt uy uya uych uyên uyêt uynh uyp uyt uyu uơ
    ư ưa ưc ưi ưm ưn ưng ưt ưu ươc ươi ươm ươn ương ươp ươt ươu
    y yêm yên yêng yêt yêu`.split(/\s+/).filter(Boolean),
);
const VOWELS = new Set([...'aăâeêioôơuưy']);
const HATTED = new Set([...'ăâêôơư']);
const STOP_FINAL = /(c|ch|p|t)$/;

/** Tách một tiếng thành các chữ cái gốc (không dấu thanh) và vị trí chữ mang dấu thanh. */
function splitTone(syllable) {
    const letters = [];
    let tone = null;
    let toneAt = -1;
    for (const ch of syllable.normalize('NFD')) {
        if (TONE_MARKS.has(ch)) {
            if (tone !== null || letters.length === 0) return null; // hai dấu thanh, hoặc dấu đứng đầu
            tone = ch;
            toneAt = letters.length - 1;
        } else if (/\p{M}/u.test(ch)) {
            if (letters.length === 0) return null;
            letters[letters.length - 1] += ch;
        } else letters.push(ch);
    }
    return { letters: letters.map((l) => l.normalize('NFC')), tone, toneAt };
}

/** Vị trí chữ phải mang dấu thanh, theo kiểu bỏ dấu mới (hoà, khoẻ, thuỷ). */
function expectedTonePosition(letters, rhymeStart) {
    const idx = [];
    for (let i = rhymeStart; i < letters.length; i++) if (VOWELS.has(letters[i])) idx.push(i);
    if (idx.length === 0) return rhymeStart - 1; // "gì": dấu nằm trên i của gi
    const hatted = idx.filter((i) => HATTED.has(letters[i]));
    if (hatted.length) return hatted[hatted.length - 1];
    if (idx.length === 1) return idx[0];
    if (idx.length >= 3) return idx[1];
    const hasFinal = idx[1] < letters.length - 1;
    if (hasFinal) return idx[1];
    const pair = letters[idx[0]] + letters[idx[1]];
    return pair === 'oa' || pair === 'oe' || pair === 'uy' ? idx[1] : idx[0];
}

/**
 * Trả về null nếu tiếng hợp lệ, hoặc chuỗi mô tả lỗi.
 * Kiểm: phụ âm đầu, vần, luật chính tả c/k/q, g/gh, ng/ngh, dấu thanh với vần tắc, vị trí dấu thanh.
 */
export function syllableError(s) {
    if (s !== s.normalize('NFC')) return 'không phải NFC';
    if (s !== s.toLowerCase()) return 'có chữ hoa';
    if (!/^[\p{L}]+$/u.test(s)) return 'có ký tự không phải chữ';
    const parts = splitTone(s);
    if (!parts) return 'dấu thanh sai';
    const { letters, tone, toneAt } = parts;
    const base = letters.join('');
    let parse = null;
    for (const ini of INITIALS) {
        if (!base.startsWith(ini)) continue;
        const rest = base.slice(ini.length);
        if (ini === 'gi') {
            if (rest && RHYMES.has(rest)) { parse = { ini, rhyme: rest, start: 2 }; break; }
            if (rest === '' || RHYMES.has('i' + rest)) { parse = { ini: 'gi', rhyme: 'i' + rest, start: 1, merged: true }; break; }
            continue;
        }
        // "quýt", "quỳnh": chữ u của qu cũng là âm đệm của vần (uyt, uynh).
        const ok = RHYMES.has(rest) || (ini === 'qu' && RHYMES.has('u' + rest));
        if (!ok) continue;
        const first = rest[0];
        const front = 'ieêy'.includes(first);
        if ((ini === 'c' || ini === 'g' || ini === 'ng') && front) continue;
        if ((ini === 'k' || ini === 'gh' || ini === 'ngh') && !front) continue;
        if (ini === 'gh' || ini === 'ngh') { if (first === 'y') continue; }
        if (ini === 'qu' && (first === 'u' || first === 'ư')) continue;
        parse = { ini, rhyme: rest, start: ini.length };
        break;
    }
    if (!parse) return `"${base}" không ghép được phụ âm đầu + vần`;
    if (STOP_FINAL.test(parse.rhyme) && tone !== null && tone !== '\u0301' && tone !== '\u0323') return 'vần tắc (c, ch, p, t) chỉ đi với dấu sắc hoặc nặng';
    if (STOP_FINAL.test(parse.rhyme) && tone === null) return 'vần tắc (c, ch, p, t) phải có dấu sắc hoặc nặng';
    if (tone !== null) {
        const want = expectedTonePosition(letters, parse.start);
        if (toneAt !== want) return `dấu thanh đặt sai chữ (cần trên "${letters[want]}", kiểu bỏ dấu mới)`;
    }
    return null;
}

// ---------------------------------------------------------------- đọc file

export function readWords(file = WORDS_FILE) {
    const text = readFileSync(file, 'utf8');
    const lines = text.split('\n');
    if (lines[lines.length - 1] === '') lines.pop();
    const rows = [];
    let header = null;
    lines.forEach((line, i) => {
        if (line.startsWith('#')) return;
        const cols = line.split('\t');
        if (!header) { header = cols; return; }
        rows.push({ line: i + 1, cols, tu: cols[0], chu_de: cols[1], do_kho: cols[2], nghia: cols[3] });
    });
    return { text, lines, header, rows };
}

export function readBlocklist(file = BLOCK_FILE) {
    const syllables = new Set();
    const sequences = new Set();
    for (const raw of readFileSync(file, 'utf8').split('\n')) {
        const line = raw.replace(/#.*/, '').trim();
        if (!line) continue;
        const parts = line.normalize('NFC').toLowerCase().split(/\s+/);
        if (parts.length === 1) syllables.add(parts[0]);
        else sequences.add(parts.join(' '));
    }
    return { syllables, sequences };
}

/** @typedef {{ syllables: Set<string>, sequences: Set<string> }} Blocklist */
/** @typedef {{ topic?: string | null, block?: Blocklist | null, maxTries?: number }} BoardOptions */

const syllablesOf = (w) => w.split(' ');

/** Có tiếng chặn, hoặc có đoạn liền nhau (theo một trong hai chiều) trùng một cặp/cụm chặn không. */
export function blockedPart(tieng, block) {
    for (const s of tieng) if (block.syllables.has(s)) return s;
    for (const seq of [tieng, [...tieng].reverse()])
        for (let i = 0; i < seq.length; i++)
            for (let j = i + 2; j <= seq.length; j++) {
                const part = seq.slice(i, j).join(' ');
                if (block.sequences.has(part)) return part;
            }
    return null;
}

// ---------------------------------------------------------------- kiểm danh sách

export function checkWords(data, block) {
    const errors = [];
    const err = (row, msg) => errors.push(`dòng ${row ? row.line : 1}: ${msg}${row ? ` (${row.tu})` : ''}`);
    if (!data.lines[0].startsWith(LICENSE_LINE)) err(null, `dòng đầu phải là "${LICENSE_LINE}"`);
    if (!data.text.endsWith('\n')) err(null, 'file phải kết thúc bằng xuống dòng');
    if (data.text !== data.text.normalize('NFC')) err(null, 'file không ở dạng NFC');
    if (/\r/.test(data.text)) err(null, 'file có ký tự \\r');
    if (!data.header || data.header.join('\t') !== COLUMNS.join('\t')) err(null, `dòng tiêu đề phải là ${COLUMNS.join(', ')}`);
    const seen = new Map();
    let prev = null;
    for (const row of data.rows) {
        if (row.cols.length !== 4) { err(row, `cần đúng 4 cột, có ${row.cols.length}`); continue; }
        if (row.cols.some((c) => c !== c.trim() || c === '')) err(row, 'cột trống hoặc thừa dấu cách');
        const { tu, chu_de, do_kho, nghia } = row;
        if (tu !== tu.normalize('NFC')) err(row, 'từ không phải NFC');
        if (tu !== tu.toLowerCase()) err(row, 'từ phải viết thường');
        if (!/^\S+( \S+){1,2}$/.test(tu)) err(row, 'từ phải có 2 hoặc 3 tiếng, cách nhau một dấu cách');
        for (const s of syllablesOf(tu)) {
            const e = syllableError(s);
            if (e) err(row, `tiếng "${s}": ${e}`);
        }
        if (seen.has(tu)) err(row, `trùng với dòng ${seen.get(tu)}`);
        seen.set(tu, row.line);
        if (!TOPICS[chu_de]) err(row, `chủ đề "${chu_de}" không có trong danh sách`);
        if (!/^[123]$/.test(do_kho)) err(row, 'độ khó phải là 1, 2 hoặc 3');
        const n = nghia.trim().split(/\s+/).length;
        if (n < 3 || n > 12) err(row, `nghĩa có ${n} tiếng, cần 3 đến 12`);
        if (nghia !== nghia.normalize('NFC')) err(row, 'nghĩa không phải NFC');
        if (/[\t"]/.test(nghia)) err(row, 'nghĩa có tab hoặc dấu nháy kép');
        const hit = blockedPart(syllablesOf(tu), block);
        if (hit) err(row, `chứa mục chặn "${hit}"`);
        if (prev && TOPICS[prev.chu_de] && TOPICS[chu_de]) {
            const t = TOPIC_ORDER.indexOf(prev.chu_de) - TOPIC_ORDER.indexOf(chu_de);
            if (t > 0 || (t === 0 && compareVi(prev.tu, tu) > 0)) err(row, 'chưa sắp theo chủ đề rồi theo bảng chữ cái');
        }
        prev = row;
    }
    for (const s of block.syllables) if (syllableError(s)) errors.push(`chan.txt: "${s}" không phải một tiếng hợp lệ`);
    return errors;
}

// ---------------------------------------------------------------- thống kê

export function stats(rows) {
    const byTopic = Object.fromEntries(TOPIC_ORDER.map((t) => [t, 0]));
    /** @type {Record<string, number>} */
    const byLevel = { 1: 0, 2: 0, 3: 0 };
    /** @type {Record<string, number>} */
    const byLength = { 2: 0, 3: 0 };
    const uses = new Map();
    for (const r of rows) {
        byTopic[r.chu_de] = (byTopic[r.chu_de] ?? 0) + 1;
        byLevel[r.do_kho] = (byLevel[r.do_kho] ?? 0) + 1;
        const t = syllablesOf(r.tu);
        byLength[t.length] = (byLength[t.length] ?? 0) + 1;
        for (const s of new Set(t)) uses.set(s, (uses.get(s) ?? 0) + 1);
    }
    let sum = 0;
    let once = 0;
    for (const n of uses.values()) { sum += n; if (n === 1) once++; }
    const top = [...uses.entries()].sort((a, b) => b[1] - a[1] || compareVi(a[0], b[0])).slice(0, 20);
    return { words: rows.length, byTopic, byLevel, byLength, syllables: uses.size, avgWordsPerSyllable: sum / uses.size, singleUse: once, top };
}

// ---------------------------------------------------------------- tạo bàn

/** Số ngẫu nhiên có hạt giống: cùng hạt giống (ví dụ ngày YYYY-MM-DD) cho cùng bàn. */
export function rng(seed) {
    let h = 2166136261 >>> 0;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
    return () => {
        h = (h + 0x6d2b79f5) >>> 0;
        let t = h;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const SIZE = 4;
const NEIGHBORS = Array.from({ length: SIZE * SIZE }, (_, i) => {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const out = [];
    for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const rr = r + dr;
            const cc = c + dc;
            if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) out.push(rr * SIZE + cc);
        }
    return out;
});

/** Mọi đường 1–3 ô kề nhau, mỗi ô một lần. */
const PATHS = (() => {
    const out = [];
    for (let a = 0; a < 16; a++) {
        out.push([a]);
        for (const b of NEIGHBORS[a]) {
            out.push([a, b]);
            for (const c of NEIGHBORS[b]) if (c !== a) out.push([a, b, c]);
        }
    }
    return out;
})();

/** Các từ trong danh sách tìm được trên bàn. */
export function findWords(cells, dict) {
    const found = new Set();
    for (const p of PATHS) {
        if (p.length < 2) continue;
        const w = p.map((i) => cells[i]).join(' ');
        if (dict.has(w)) found.add(w);
    }
    return [...found];
}

/** Đường nào trên bàn (theo bất kỳ chiều nào) trùng tiếng hay cặp/cụm chặn. */
export function findBlocked(cells, block) {
    const hits = new Set();
    for (const p of PATHS) {
        const w = p.map((i) => cells[i]).join(' ');
        if (p.length === 1 ? block.syllables.has(w) : block.sequences.has(w)) hits.add(w);
    }
    return [...hits];
}

const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
function shuffle(r, arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** Đặt từ theo một đường ô; ô đã có chữ phải trùng tiếng. Cần ít nhất `share` ô dùng chung. */
function place(cells, tieng, r, share) {
    const starts = shuffle(r, [...cells.keys()]);
    const walk = (i, at, used, shared) => {
        if (cells[at] !== null && cells[at] !== tieng[i]) return null;
        const s = shared + (cells[at] !== null ? 1 : 0);
        const path = [...used, at];
        if (i === tieng.length - 1) return s >= share ? path : null;
        for (const n of shuffle(r, NEIGHBORS[at])) {
            if (path.includes(n)) continue;
            const got = walk(i + 1, n, path, s);
            if (got) return got;
        }
        return null;
    };
    for (const a of starts) {
        const path = walk(0, a, [], 0);
        if (path) {
            path.forEach((c, i) => { cells[c] = tieng[i]; });
            return true;
        }
    }
    return false;
}

/**
 * Tối ưu cục bộ: đổi một ô sang một tiếng ghép được với tiếng ở ô kề, giữ nếu số từ không giảm và
 * không sinh mục chặn. Có chủ đề bàn (`topics`, các mã chu_de) thì chỉ lấy tiếng từ các từ của chủ đề đó.
 */
function improve(cells, r, dict, bySyllable, block, topics, steps = 250) {
    let best = findWords(cells, dict).length;
    for (let k = 0; k < steps; k++) {
        const i = Math.floor(r() * 16);
        const n = pick(r, NEIGHBORS[i]);
        let cands = bySyllable.get(cells[n]) ?? [];
        if (topics) cands = cands.filter((x) => topics.includes(x.chu_de));
        const w = pick(r, cands);
        if (!w) continue;
        const s = pick(r, syllablesOf(w.tu).filter((x) => x !== cells[n]));
        if (!s || s === cells[i]) continue;
        const old = cells[i];
        cells[i] = s;
        const score = findWords(cells, dict).length;
        if (score >= best && !(block && findBlocked(cells, block).length)) best = score;
        else cells[i] = old;
    }
}

/**
 * Tạo một bàn 4×4 từ hạt giống. `topic` (tuỳ chọn) là một mã trong BOARD_TOPICS, ưu tiên từ của
 * chủ đề bàn đó cho gợi ý "Hôm nay: ...". Mã khác, kể cả `tinh-cach`, báo lỗi.
 * Trả về { cells, words, blocked, tries }. Bàn có mục chặn thì thử lại với hạt giống kế tiếp.
 * @param {BoardOptions} [options]
 */
export function makeBoard(rows, seed, options = {}) {
    const { topic = null, block = null, maxTries = 20 } = options;
    if (topic && !Object.hasOwn(BOARD_TOPICS, topic)) throw new Error(`"${topic}" không phải chủ đề bàn (xem BOARD_TOPICS)`);
    const topics = topic ? BOARD_TOPICS[topic].topics : null;
    const dict = new Set(rows.map((x) => x.tu));
    const bySyllable = new Map();
    for (const row of rows)
        for (const s of new Set(syllablesOf(row.tu))) {
            if (!bySyllable.has(s)) bySyllable.set(s, []);
            bySyllable.get(s).push(row);
        }
    const pool = topics ? rows.filter((x) => topics.includes(x.chu_de)) : rows;
    let best = null;
    for (let t = 0; t < maxTries; t++) {
        const r = rng(`${seed}#${t}`);
        const cells = Array(16).fill(null);
        place(cells, syllablesOf(pick(r, pool).tu), r, 0);
        for (let step = 0; step < 400 && cells.includes(null); step++) {
            const filled = cells.map((c, i) => (c === null ? -1 : i)).filter((i) => i >= 0);
            const s = cells[pick(r, filled)];
            let cands = bySyllable.get(s) ?? [];
            if (topics && r() < 0.6) {
                const onTopic = cands.filter((x) => topics.includes(x.chu_de));
                if (onTopic.length) cands = onTopic;
            }
            const w = pick(r, cands);
            if (w) place(cells, syllablesOf(w.tu), r, 1);
            if (step > 300) place(cells, syllablesOf(pick(r, pool).tu), r, 0);
        }
        for (let i = 0; i < 16; i++) if (cells[i] === null) cells[i] = pick(r, [...bySyllable.keys()]);
        improve(cells, r, dict, bySyllable, block, topics);
        const words = findWords(cells, dict);
        const blocked = block ? findBlocked(cells, block) : [];
        const board = { cells, words, blocked, tries: t + 1 };
        if (blocked.length) continue;
        if (!best || words.length > best.words.length) best = board;
        if (words.length >= MIN_WORDS_PER_BOARD) return board;
    }
    return best ?? { cells: [], words: [], blocked: ['không tạo được bàn sạch'] };
}

/**
 * Thử tạo n bàn theo hạt giống, báo tỉ lệ bàn đạt ≥ 12 từ.
 * @param {{ n?: number, topic?: string | null, maxTries?: number }} [options]
 */
export function trialBoards(rows, block, options = {}) {
    const { n = 1000, topic = null, maxTries = 20 } = options;
    let ok = 0;
    let firstTry = 0;
    let blocked = 0;
    let total = 0;
    let min = Infinity;
    for (let i = 0; i < n; i++) {
        const b = makeBoard(rows, `thu-${topic ?? 'chung'}-${i}`, { topic, block, maxTries });
        if (b.blocked.length) blocked++;
        if (b.words.length >= MIN_WORDS_PER_BOARD && !b.blocked.length) {
            ok++;
            if (b.tries === 1) firstTry++;
        }
        total += b.words.length;
        min = Math.min(min, b.words.length);
    }
    return { n, ok, rate: ok / n, firstTry, firstTryRate: firstTry / n, avgWords: total / n, minWords: min, blocked };
}

// ---------------------------------------------------------------- chạy trực tiếp

function main() {
    const data = readWords();
    const block = readBlocklist();
    const errors = checkWords(data, block);
    if (errors.length) {
        console.error(`${errors.length} lỗi:`);
        for (const e of errors.slice(0, 200)) console.error('  ' + e);
        process.exitCode = 1;
    } else console.log('Không có lỗi.');
    const s = stats(data.rows);
    const pct = (x) => `${((100 * x) / s.words).toFixed(1)}%`;
    console.log(`\nSố từ: ${s.words} (hai tiếng ${s.byLength[2]}, ba tiếng ${s.byLength[3]} = ${pct(s.byLength[3])})`);
    console.log(`Độ khó: 1 dễ ${s.byLevel[1]}, 2 vừa ${s.byLevel[2]}, 3 khó ${s.byLevel[3]}`);
    console.log('Theo chủ đề:');
    for (const t of TOPIC_ORDER) console.log(`  ${t.padEnd(12)} ${String(s.byTopic[t]).padStart(4)}  ${TOPICS[t]}`);
    console.log(`Số tiếng khác nhau: ${s.syllables}`);
    console.log(`Trung bình mỗi tiếng có mặt trong ${s.avgWordsPerSyllable.toFixed(2)} từ`);
    console.log(`Tiếng chỉ xuất hiện trong một từ: ${s.singleUse} (${((100 * s.singleUse) / s.syllables).toFixed(1)}% số tiếng)`);
    console.log(`Tiếng dùng nhiều nhất: ${s.top.map(([k, v]) => `${k} ${v}`).join(', ')}`);
    const t = trialBoards(data.rows, block);
    console.log(`\nThử tạo ${t.n} bàn (hạt giống thu-chung-0…${t.n - 1}): ${t.ok} bàn đạt ≥ ${MIN_WORDS_PER_BOARD} từ = ${(100 * t.rate).toFixed(1)}%; trung bình ${t.avgWords.toFixed(1)} từ/bàn, ít nhất ${t.minWords}; bàn còn mục chặn: ${t.blocked}`);
    console.log(`  Đạt ngay ở lần đặt đầu tiên: ${(100 * t.firstTryRate).toFixed(1)}%; còn lại đạt sau khi thử lại với hạt giống phụ "<hạt giống>#1", "#2"… (tối đa 20 lần, vẫn tất định).`);
    const i = process.argv.indexOf('--chu-de');
    if (i > 0) {
        for (const topic of Object.keys(BOARD_TOPICS)) {
            const tt = trialBoards(data.rows, block, { n: 200, topic });
            console.log(`  bàn theo chủ đề ${topic.padEnd(12)}: ${(100 * tt.rate).toFixed(1)}% đạt, trung bình ${tt.avgWords.toFixed(1)} từ`);
        }
    }
    const m = process.argv.indexOf('--mau');
    if (m > 0) {
        const r = rng(process.argv[m + 2] ?? 'mau');
        const sample = shuffle(r, data.rows).slice(0, Number(process.argv[m + 1]) || 30);
        console.log('\nTừ mẫu ngẫu nhiên:');
        for (const x of sample) console.log(`  ${x.tu} (${x.chu_de}, độ khó ${x.do_kho}): ${x.nghia}`);
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
