/**
 * P0 · Game9K's numbered rules for studio games (public on /studio/rules).
 * QA cites one or more of them every time it sends a game back, so a studio
 * always knows what to fix (Yandex: 72% of rejections are technical; a clear
 * reason saves a round trip). Each rule belongs to one of the four QA gates.
 *
 * Codes are never reused or renumbered: a rule that goes away keeps its number
 * and is marked retired. The database checks the format (G9K-1 … G9K-99).
 * Client-safe.
 */
import type { Gate } from './rules';

/** A rule's wording in one of the ten other languages, by code (`rules` in src/components/studio/copy-locales/). */
export type RuleTexts = Record<string, { title: string; text: string }>;

export const RULE_CODE_RE = /^G9K-[1-9][0-9]?$/;
/** At most this many rules on one verdict. */
export const MAX_RULES_PER_VERDICT = 12;

export interface GameRule {
    code: string;
    gate: Gate;
    vi: { title: string; text: string };
    en: { title: string; text: string };
    /** Kept for old verdicts, not offered any more. */
    retired?: boolean;
}

export const GAME_RULES: readonly GameRule[] = [
    {
        code: 'G9K-1',
        gate: 'legal',
        vi: { title: 'Có quyền với mọi thứ trong game', text: 'Hình, nhạc, phông chữ, nhân vật và mã nguồn đều do studio làm, được cho phép bằng văn bản, hoặc là mã nguồn mở có giấy phép cho dùng thương mại và được ghi công đúng.' },
        en: { title: 'Rights to everything in the game', text: 'Art, music, fonts, characters and code are made by the studio, licensed in writing, or open source under a licence that allows commercial use, credited as it asks.' },
    },
    {
        code: 'G9K-2',
        gate: 'legal',
        vi: { title: 'Không sao chép game khác', text: 'Không dùng tên, nhân vật, hình, màn chơi hay âm thanh của một game có sẵn, kể cả khi đổi tên. Cùng thể loại hay cùng lối chơi thì được.' },
        en: { title: 'No copies of another game', text: 'No name, character, art, level or sound of an existing game, even renamed. The same genre or mechanic is fine.' },
    },
    {
        code: 'G9K-3',
        gate: 'safety',
        vi: { title: 'Không cờ bạc, game bài, đỏ đen', text: 'Không casino, bài lá, tài xỉu, nổ hũ, cá cược, vòng quay may mắn, hộp quà ngẫu nhiên hay bất cứ cơ chế nào đặt cược vào may rủi, kể cả bằng tiền ảo.' },
        en: { title: 'No gambling or card games', text: 'No casino, card games, dice betting, slots, wagers, lucky wheels, loot boxes or any mechanic that stakes something on chance, play money included.' },
    },
    {
        code: 'G9K-4',
        gate: 'safety',
        vi: { title: 'Không crypto, NFT, token', text: 'Không ví tiền mã hoá, NFT, token, đào coin, "chơi để kiếm tiền" hay quảng bá cho chúng.' },
        en: { title: 'No crypto, NFT or tokens', text: 'No crypto wallets, NFTs, tokens, mining, "play to earn" or promotion of any of them.' },
    },
    {
        code: 'G9K-5',
        gate: 'safety',
        vi: { title: 'Không quảng cáo riêng, link ra ngoài, quảng bá chéo', text: 'Không mạng quảng cáo, không link bán hàng hay mạng xã hội, không nút "game khác của chúng tôi", không mở trang ngoài. Ghi tên studio trong game thì được.' },
        en: { title: 'No own ads, outbound links or cross-promotion', text: 'No ad network, no shop or social links, no "more games" button, no opening outside pages. The studio name in the credits is fine.' },
    },
    {
        code: 'G9K-6',
        gate: 'safety',
        vi: { title: 'Không theo dõi, không trò chuyện với người lạ', text: 'Không công cụ phân tích hay theo dõi, không đăng nhập riêng, không thu dữ liệu người chơi ngoài những gì đã khai. Không chat mở với người lạ.' },
        en: { title: 'No tracking, no chat with strangers', text: 'No analytics or tracking scripts, no own sign-in, no player data beyond what was declared. No open chat with strangers.' },
    },
    {
        code: 'G9K-7',
        gate: 'tech',
        vi: { title: 'Tắt tiếng khi có lớp phủ hoặc rời trang', text: 'Âm thanh dừng khi Game9K mở lớp phủ (kết quả, giờ nghỉ), khi chuyển tab hoặc chuyển ứng dụng, và chỉ bật lại khi người chơi quay lại.' },
        en: { title: 'Silent under an overlay or when the page is left', text: 'Sound stops when Game9K shows an overlay (result, break), when the tab or app changes, and only comes back when the player returns.' },
    },
    {
        code: 'G9K-8',
        gate: 'safety',
        vi: { title: 'Nhãn tuổi đúng với nội dung', text: 'Chọn nhãn tuổi theo nội dung thật (Mọi lứa tuổi, 12+, 16+, 18+; tương tự PEGI). Không nội dung người lớn, máu me hay lời lẽ thô tục trong game cho mọi lứa tuổi.' },
        en: { title: 'An honest age label', text: 'Pick the age label the content really needs (All ages, 12+, 16+, 18+; like PEGI). No adult content, gore or crude language in an all-ages game.' },
    },
    {
        code: 'G9K-9',
        gate: 'tech',
        vi: { title: 'Chơi được trên điện thoại', text: 'Chơi trọn vẹn bằng ngón tay, không cắt mép ở khung dọc hoặc ngang đã khai, chữ và nút đủ lớn, chạy trên máy tầm trung.' },
        en: { title: 'Playable on a phone', text: 'Fully playable by touch, nothing cut off in the declared orientation, text and buttons big enough, runs on a mid-range phone.' },
    },
    {
        code: 'G9K-10',
        gate: 'tech',
        vi: { title: 'Tải nhanh, an toàn, nhúng được', text: 'Link https, cho phép nhúng vào Game9K, tải xong màn đầu trong 5 giây qua 4G, không gọi tài nguyên qua http, không phải trang của chính Game9K.' },
        en: { title: 'Fast, secure, embeddable', text: 'An https link that may be framed by Game9K, first screen within 5 seconds on 4G, no http resources, not a page of Game9K itself.' },
    },
    {
        code: 'G9K-11',
        gate: 'tech',
        vi: { title: 'Không lỗi văng, báo lượt đúng', text: 'Không treo hay màn hình trắng. Nếu dùng g9k.js thì bắt đầu và kết thúc lượt xen kẽ, điểm là số nguyên.' },
        en: { title: 'No crashes, rounds reported right', text: 'No freezes or blank screens. With g9k.js, round starts and ends alternate and the score is a whole number.' },
    },
    {
        code: 'G9K-12',
        gate: 'fair',
        vi: { title: 'Công bằng, không thao túng', text: 'Không bắt chờ hay trả tiền để chơi tiếp, không đếm ngược giả, không làm người chơi sợ mất phần thưởng để giữ họ ở lại, không nút đánh lừa.' },
        en: { title: 'Fair, no manipulation', text: 'No waiting or paying to keep playing, no fake countdowns, no fear of losing rewards to keep players in, no misleading buttons.' },
    },
    {
        code: 'G9K-13',
        gate: 'fair',
        vi: { title: 'Mô tả và ảnh bìa đúng với game', text: 'Tên, mô tả và ảnh bìa cho thấy đúng game người chơi sẽ chơi, không phóng đại, không dùng hình của game khác.' },
        en: { title: 'Description and cover match the game', text: 'Title, description and cover show the game players will get, without exaggeration or another game’s art.' },
    },
    {
        code: 'G9K-14',
        gate: 'safety',
        vi: { title: 'Không người ngoài hành tinh, không chuyện kỳ bí', text: 'Không nhân vật, câu chuyện hay hình ảnh về người ngoài hành tinh, UFO, nhà ma hay hiện tượng kỳ bí chưa từng được kiểm chứng. Tàu vũ trụ, hành tinh và robot thì được.' },
        en: { title: 'No aliens, no unexplained mysteries', text: 'No characters, stories or art about aliens, UFOs, haunted places or mysterious phenomena that were never verified. Spaceships, planets and robots are fine.' },
    },
];

export const ACTIVE_RULES = GAME_RULES.filter((r) => !r.retired);
const BY_CODE = new Map(GAME_RULES.map((r) => [r.code, r]));
export const ruleByCode = (code: string) => BY_CODE.get(code) ?? null;

/** Known codes only, each once, in rule order. */
export function cleanRuleCodes(codes: readonly unknown[]): string[] {
    const want = new Set(codes.filter((c): c is string => typeof c === 'string' && BY_CODE.has(c)));
    return GAME_RULES.filter((r) => want.has(r.code)).map((r) => r.code);
}

/** Gates a set of rules touches: a cited rule marks its gate as failed. */
export function gatesOfRules(codes: readonly string[]): Gate[] {
    const gates = new Set(codes.map((c) => ruleByCode(c)?.gate).filter((g): g is Gate => Boolean(g)));
    return (['legal', 'safety', 'fair', 'tech'] as const).filter((g) => gates.has(g));
}
