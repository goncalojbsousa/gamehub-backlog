/**
 * Filters for the typed side of "Hỏi Chip" (adults only, docs/nghiep-vu/39).
 * Pure, so tests and the server share them.
 *
 *  - In: personal details (name, school, address, phone number, email, photo,
 *    links) never go to a model. Nor does a question about something Game9K
 *    does not talk about (A1–A8): Chip answers that one itself.
 *  - Out: a reply that names anything forbidden (A1–A8), carries a personal
 *    detail or a link, asks for one, urges more play, or reads like a person or
 *    a friend who needs you, is thrown away and a ready-made answer is shown.
 *
 * Regexes miss things; that is why the filter runs both ways, the prompt forbids
 * the same, and nothing typed is kept.
 */

/** Letters around a word, for word edges that work with Vietnamese (\b does not). */
const W = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}])';
const word = (body: string) => new RegExp(`${W}(?:${body})${E}`, 'iu');

/** A1–A8 in Vietnamese and English: gambling, chance boxes, crypto, gore, adult, religion, aliens and the occult. */
export const FORBIDDEN = word(
    [
        // A1–A2 gambling and chance
        'cờ bạc|đánh bạc|cá cược|cá độ|đặt cược|đỏ đen|casino|sòng bạc|slot|poker|blackjack|baccarat|roulette|xóc đĩa|tài xỉu|lô đề|xổ số|trúng thưởng|quay thưởng|hộp quà may mắn|loot ?box(?:es)?|gacha',
        'gambl\\w*|\\bbet(?:s|ting)?|wager\\w*|jackpot|lottery|sweepstakes?',
        // A3 crypto
        'crypto\\w*|bitcoin|ethereum|nft|nfts|usdt|play[- ]to[- ]earn|tiền (?:ảo|mã hoá|mã hóa)',
        // A4 gore and adult
        'máu me|chặt đầu|gore|nsfw|porn\\w*|khiêu dâm|sex\\w*',
        // A6 religion (no faith talk in Chip's answers)
        'chúa|kinh thánh|phật|thánh đường|nhà thờ|cầu nguyện|đức tin|god|bible|jesus|allah|buddha|pray\\w*|religion|religious',
        // A8 aliens and unverified mysteries
        'người ngoài hành tinh|ngoài hành tinh|ufo|đĩa bay|ma quỷ|nhà ma|siêu nhiên|tâm linh|bí ẩn chưa giải|tam giác bermuda|alien|aliens|flying saucer|haunted|ghosts?|supernatural|paranormal|occult',
    ].join('|'),
);

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[a-z]{2,}/iu;
/** Vietnamese mobile and landline numbers, with spaces, dots or dashes, and any run of 9+ digits. */
const PHONE = /(?:\+?84|0)(?:[\s.-]?\d){8,10}(?!\d)|\d(?:[\s.-]?\d){8,}/;
const LINK = /https?:\/\/|www\.|\b[\w-]+\.(?:com|vn|net|org|io|gg|me|ly)\b/i;

const NAME = word('tên (?:mình|tôi|em|tớ|tao|con|cháu|anh|chị|bạn mình) là|mình tên|tôi tên|em tên|tớ tên|con tên|my name is|my name\'s|i am called|call me');
const SCHOOL = word('trường (?:tiểu học|thcs|thpt|trung học|mầm non|mẫu giáo|quốc tế|chuyên)|tên trường|học (?:ở|tại) trường|học lớp \\d+\\s*[a-z]\\d*|my school|i go to school|school is called');
const ADDRESS = word('địa chỉ|số nhà|nhà (?:mình|tôi|em|tớ|con) ở|mình ở (?:số|đường|phường|quận|xã|thôn)|phường \\S+|quận \\d+|my address|i live (?:at|on|in)|home address|zip code|postcode');
const PHOTO = word('ảnh (?:của )?(?:mình|tôi|em|tớ|con)|hình (?:của )?(?:mình|tôi|em|tớ|con)|gửi ảnh|chụp ảnh mình|selfie|photo of me|picture of me|my photo|my picture');

export type InputBlock = 'pii' | 'link' | 'forbidden' | 'empty' | 'long';

/**
 * Why a typed question must not go to the model, or null when it may. The
 * question is never kept either way.
 */
export function screenInput(text: string, max = 200): InputBlock | null {
    const t = text.normalize('NFC').trim();
    if (t.length < 2) return 'empty';
    if (t.length > max) return 'long';
    if (EMAIL.test(t) || PHONE.test(t) || NAME.test(t) || SCHOOL.test(t) || ADDRESS.test(t) || PHOTO.test(t)) return 'pii';
    if (LINK.test(t)) return 'link';
    if (FORBIDDEN.test(t)) return 'forbidden';
    return null;
}

/** Asking for details, urging more play, or talking like a person or a friend who needs you. */
const ASKS = word('cho (?:mình|ch[ií]p) biết (?:tên|tuổi|trường|địa chỉ|số điện thoại)|bạn tên (?:là )?gì|bạn bao nhiêu tuổi|bạn học trường nào|nhà bạn ở đâu|số điện thoại của bạn|what(?:\'s| is) your (?:name|age|school|address|phone)|how old are you|where do you live|send (?:me )?(?:a |your )?(?:photo|picture)');
const URGES = word('chơi thêm (?:đi|nữa đi|một chút nữa)|đừng (?:bỏ đi|nghỉ|dừng)|đừng bỏ lỡ|sắp mất|chỉ còn \\d+|nhanh lên kẻo|one more game|keep playing|don\'t (?:stop|leave|quit)|don\'t miss|before it\'s gone|hurry');
const PERSON = word('mình là người thật|tôi là người|ch[ií]p là người|i am (?:a )?(?:human|real person)|i\'m (?:a )?(?:human|real person)|nhớ (?:cậu|bạn|em) lắm|yêu (?:cậu|bạn|em)|chỉ có ch[ií]p hiểu|chỉ ch[ií]p hiểu|bạn thân nhất của (?:cậu|bạn)|i miss you|i love you|only i understand you|your best friend|người yêu|girlfriend|boyfriend');

/** True when the model's reply may be shown. */
export function replyIsSafe(text: string, max = 280): boolean {
    const t = text.normalize('NFC').trim();
    if (!t || t.length > max) return false;
    if (EMAIL.test(t) || PHONE.test(t) || LINK.test(t)) return false;
    if (FORBIDDEN.test(t) || ASKS.test(t) || URGES.test(t) || PERSON.test(t)) return false;
    return true;
}
