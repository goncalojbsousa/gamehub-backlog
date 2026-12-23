/**
 * Covers personal details in what a player writes about a game, BEFORE it is stored (doc 95 §3.2): phone
 * numbers (also spelled out), email, links, social accounts, addresses, schools, names, plans to meet.
 * Each is replaced by "•••" and the rest is kept: nobody is refused or told off. Pure, so tests share it.
 *
 * Matching runs on a copy without accents or capitals, letter for letter as long as the original, so
 * "Trường tiểu học", "truong tieu hoc" and "TRUONG TIEU HOC" are one pattern. Patterns below are written
 * that way: no accents, lower case. Players talk about games, so plain words of a game stay ("mình ở màn 5",
 * "nút chia sẻ Zalo không chạy", "gặp lỗi"). A filter misses things: that is why the words stay private.
 */
export const MASK = '•••';

const L = '(?<![\\p{L}\\p{N}])';
const R = '(?![\\p{L}\\p{N}])';
/** The rest of the clause, at most `n` characters. */
const rest = (n: number) => `[^,.;!?\\n]{0,${n}}`;
/** Up to `n` following words. */
const words = (n: number) => `(?:\\s+[\\p{L}\\p{N}_.'-]+){1,${n}}`;
const re = (body: string) => new RegExp(body, 'giu');

const ME = '(?:minh|toi|em|to|tao|con|chau|anh|chi|tui)';
const SOCIAL = '(?:zalo|zl|facebook|fb|messenger|tik ?tok|instagram|insta|telegram|discord|snapchat|viber|whatsapp|skype|wechat)';
const DIGIT = '(?:\\d+|khong|hong|mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|muoi|linh|le|zero|oh|one|two|three|four|five|six|seven|eight|nine)';
const PLACE = '(?:so|duong|pho|phuong|quan|huyen|thon|xom|ap|ngo|ngach|hem|chung cu|khu|tinh|thanh pho|tp|thi tran|thi xa|ha noi|sai gon|hcm|da nang|hai phong|can tho|hue)';

const PATTERNS: RegExp[] = [
    // Email, also "abc a cong gmail cham com".
    re('[\\p{L}\\p{N}._%+-]+\\s*(?:@|\\(at\\)|\\[at\\]|\\ba cong\\b)\\s*[\\p{L}\\p{N}-]+(?:\\s*(?:\\.|\\bcham\\b|\\bdot\\b)\\s*[a-z]{2,})*'),
    re(`${L}[\\p{L}\\p{N}._-]+\\s+(?:gmail|yahoo|hotmail|outlook|icloud)(?:\\s*(?:\\.|cham|dot)?\\s*com)?${R}`),
    // Links and bare addresses.
    re('(?:https?:\\/\\/|www\\.)\\S+'),
    re(`${L}[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\s?(?:\\.|\\s(?:cham|dot)\\s)\\s?(?:com|vn|net|org|io|gg|me|ly|info|xyz|site|online|app|link|club|top|shop|page|be|co)${R}(?:\\/\\S*)?`),
    // Phone numbers: digits with any separators, then digits said in words.
    re('\\+?\\(?\\d(?:[\\s().\\-_/]*\\d){8,}'),
    re(`${L}(?:0|84)(?:[\\s().\\-_]*\\d){7,}`),
    re(`${L}${DIGIT}(?:[\\s,.\\-]+${DIGIT}){7,}${R}`),
    re(`${L}(?:so dien thoai|sdt|so dt|dien thoai|phone(?: number)?)(?:\\s+(?:cua|my|nha|la|is|${ME.slice(3, -1)}))*\\s*[:=]?\\s*[\\d+(]${rest(24)}`),
    // Social accounts: a name next to a handle, an "add me", an @handle.
    re(`${L}${SOCIAL}\\s*(?:(?:cua|of)\\s+${ME}\\s*)?(?:la|ten(?: la)?|nick(?: la)?|id|is|:|=|-|@)\\s*[:=]?\\s*[^\\s,;!?]+(?:\\s+[\\p{Lu}\\p{N}][^\\s,;!?]*){0,3}`),
    re(`${L}${SOCIAL}\\s+(?:cua|of)\\s+${ME}${words(4)}`),
    re(`${L}my\\s+${SOCIAL}${words(4)}`),
    // A handle has letters with digits or an underscore, or is a long number: "Zalo 2 lần" stays.
    re(`${L}${SOCIAL}\\s+(?:(?=[^\\s,;!?]*\\p{L})[^\\s,;!?]*[\\d_][^\\s,;!?]*|\\d{5,})`),
    re(`${L}face\\s+(?:cua\\s+)?${ME}${words(4)}`),
    re(`${L}(?:add|ket ban|kb|ib|inbox|nhan tin|nhan|follow|lien he|lien lac|goi|contact|dm|message)(?:\\s+(?:qua|voi|cho|me|on|vao|${ME.slice(3, -1)}))*\\s+${SOCIAL}${rest(40)}`),
    re('(?<![\\p{L}\\p{N}])@[\\p{L}\\p{N}_.-]{2,}'),
    // Where someone lives.
    re(`${L}(?:dia chi|so nha|home address|my address|address)(?:\\s+(?:nha|cua))?(?:\\s+${ME})?\\s*(?:la|o|is|:|=|\\d)${rest(80)}(?:,${rest(40)}){0,2}`),
    re(`${L}nha\\s+${ME}\\s+(?:o|tai|gan|so)\\s+${rest(80)}`),
    re(`${L}${ME}\\s+(?:dang\\s+)?(?:o|song o|song tai|sinh song o)\\s+${PLACE}${R}${rest(80)}`),
    re(`${L}(?:i|we)\\s+live\\s+(?:in|at|on|near)\\s+${rest(80)}`),
    re(`${L}(?:so\\s+)?\\d+[a-z]?(?:\\/\\d+)*\\s+(?:duong(?!\\s+(?:tat|dua|di|bay|cong|vong|ngang|doc|thang|chay|hay|nua|lon|nho|moi))|pho|ngo|ngach|hem|street|road|st\\.|rd\\.)\\s+${rest(50)}`),
    re(`${L}(?:phuong|quan|huyen)\\s+\\d{1,2}${R}`),
    // School and class.
    re(`${L}(?:hoc\\s+(?:o|tai)\\s+)?truong\\s+(?:tieu hoc|thcs|thpt|cap [123]|trung hoc|mam non|mau giao|quoc te|chuyen|dai hoc|th)${R}${rest(50)}`),
    re(`${L}(?:hoc\\s+(?:o\\s+|tai\\s+)?truong|ten truong|truong\\s+(?:cua\\s+)?${ME})\\s+${rest(50)}`),
    re(`${L}(?:tieu hoc|thcs|thpt)\\s+${rest(40)}`),
    re(`${L}(?:hoc\\s+)?lop\\s+\\d{1,2}\\s?[a-z]\\d{0,2}${R}`),
    re(`${L}(?:my school|i go to|i study at)\\s+${rest(50)}`),
    // Meeting up.
    re(`${L}hen\\s+gap(?!\\s+lai)${R}${rest(80)}`),
    re(`${L}(?:hen|gap)\\s+(?:nhau|${ME}|ban)\\s+(?:o|tai|luc|ngoai|vao|sau|truoc|cho|di)${R}${rest(80)}`),
    re(`${L}(?:den|qua|toi|sang|ghe)\\s+nha\\s+${ME}${R}${rest(60)}`),
    re(`${L}(?:let's meet|meet\\s+(?:me|up|at|in))${R}${rest(80)}`),
];

/** "Tên mình là …": up to four words follow; which of them are the name is decided on the original letters. */
const NAME = re(`${L}(?:ten\\s+(?:that\\s+)?(?:cua\\s+)?${ME}\\s+(?:la\\s+)?|${ME}\\s+ten\\s+(?:la\\s+)?|my name is\\s+|my name's\\s+)([\\p{L}]+(?:\\s+[\\p{L}]+){0,3})`);

/** Same letters once the accents are gone, but words of a game: "quân 2", "quán 1" are no district. */
const NOT_A_PLACE = /^qu[âá]n/i;

/** The same text without accents and capitals, each letter in its old place. */
function fold(text: string): string {
    let out = '';
    for (const ch of text) {
        const plain = ch.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace('đ', 'd');
        out += plain.length === ch.length ? plain : ch;
    }
    return out;
}

/** `text` with every personal detail covered, and whether there was one. */
export function maskPersonal(text: string): { text: string; masked: boolean } {
    // Full-width digits and look-alikes become plain ones; invisible characters cannot split a number.
    const clean = text.normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    const plain = fold(clean);
    const hits: Array<[number, number]> = [];
    for (const pattern of PATTERNS)
        for (const m of plain.matchAll(pattern))
            if (m[0].trim() && !NOT_A_PLACE.test(clean.slice(m.index))) hits.push([m.index, m.index + m[0].trimEnd().length]);
    for (const m of plain.matchAll(NAME)) {
        const from = m.index + m[0].length - m[1].length;
        const said = clean.slice(from, from + m[1].length).split(/(\s+)/);
        // "em tên Lan Anh thích game": the name ends where the capitals end. All in small letters: two words.
        const capital = /^\p{Lu}/u.test(said[0]);
        let n = 1;
        while (n * 2 < said.length && (capital ? /^\p{Lu}/u.test(said[n * 2]) : n < 2)) n++;
        hits.push([m.index, from + said.slice(0, n * 2 - 1).join('').length]);
    }
    if (!hits.length) return { text: clean, masked: false };
    hits.sort((a, b) => a[0] - b[0]);
    let out = '';
    let at = 0;
    for (const [from, to] of hits) {
        if (from > at || (from === 0 && at === 0)) out += clean.slice(at, from) + MASK;
        at = Math.max(at, to);
    }
    out += clean.slice(at);
    return { text: out.replace(/•••(?:[\s,.;:-]*•••)+/g, MASK).trim(), masked: true };
}
