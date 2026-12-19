/**
 * Nhà tài trợ đứng tên sự kiện theo mùa (docs/nghiep-vu/36-nha-tai-tro-su-kien.md): the rules an
 * admin's form is checked against, before the database checks them again (migration
 * 20270115120000_event_sponsors). Pure: no Prisma, safe in tests and in the browser.
 *
 * A sponsor only lends its name to an event. No prizes, no fees, no betting; it never gets
 * player data and never changes the rules or the boards.
 */
import { z } from 'zod';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';

/** Events a sponsor can stand behind: the season page and every seasonal event. */
export const SPONSOR_EVENTS: readonly { slug: string; label: string; path: string }[] = [
    { slug: 'mua-giang-sinh', label: 'Đêm Giáng Sinh (23/12 – 10/01)', path: '/events/christmas-season' },
    ...SEASONAL_EVENTS.map((e) => ({ slug: e.slug, label: e.meta.title.replace(/ — Game9K$/, ''), path: `/events/${e.slug}` })),
];
export const isSponsorEvent = (slug: string) => SPONSOR_EVENTS.some((e) => e.slug === slug);

/** Industries a sponsor may come from (the database's CHECK holds the same list). */
export const ALLOWED_INDUSTRIES = {
    GAME_TECH: 'Công nghệ, phần mềm, thiết bị chơi game',
    EDUCATION: 'Giáo dục, học tập',
    BOOKS_TOYS: 'Sách, đồ chơi, văn phòng phẩm',
    FOOD: 'Thực phẩm, đồ uống không cồn',
    RETAIL: 'Bán lẻ, thời trang',
    TELECOM: 'Viễn thông, internet',
    TRAVEL_CULTURE: 'Du lịch, văn hoá, nghệ thuật',
    SPORTS_HEALTH: 'Thể thao, sức khoẻ',
    NONPROFIT: 'Tổ chức phi lợi nhuận, cộng đồng',
    LOCAL_BUSINESS: 'Cửa hàng, doanh nghiệp địa phương',
    OTHER: 'Ngành khác (ghi rõ trong ghi chú duyệt)',
} as const;
export type SponsorIndustry = keyof typeof ALLOWED_INDUSTRIES;
export const INDUSTRY_KEYS = Object.keys(ALLOWED_INDUSTRIES) as [SponsorIndustry, ...SponsorIndustry[]];

/** Never accepted, whatever the offer: shown on the admin form and in the doc, never storable. */
export const EXCLUDED_INDUSTRIES = [
    'Cờ bạc, casino, game bài, lô đề, xổ số',
    'Cá cược, nhà cái, dự đoán tỷ số ăn tiền',
    'Rượu, bia, đồ uống có cồn',
    'Thuốc lá, thuốc lá điện tử, vape',
    'Tiền mã hoá, NFT, token, sàn giao dịch, play-to-earn',
    'Vay tiêu dùng, cho vay nhanh, cầm đồ, mua trước trả sau',
    'Nội dung người lớn, hẹn hò',
    'Vũ khí',
] as const;

/**
 * Words that point at an excluded industry or a prize. A name, thank-you line or link with one of
 * them cannot be approved; the admin reads the rest. Matched on text without accents, as whole words
 * (so "váy", "bìa", "cuộc thi" are not flagged: only the phrases below).
 */
const RED_FLAGS = [
    'casino', 'ca cuoc', 'dat cuoc', 'nha cai', 'bet', 'betting', 'poker', 'slot', 'jackpot', 'xo so', 'lo de', 'tai xiu', 'xoc dia', 'baccarat', 'lottery', 'gamble', 'gambling',
    'bia hoi', 'bia tuoi', 'beer', 'ruou', 'wine', 'vodka', 'whisky', 'whiskey', 'thuoc la', 'tobacco', 'vape', 'cigarette',
    'crypto', 'bitcoin', 'btc', 'eth', 'usdt', 'nft', 'token', 'coin', 'blockchain', 'web3', 'airdrop',
    'vay tien', 'vay nhanh', 'vay tieu dung', 'loan', 'cho vay', 'tin dung', 'cam do', 'tra gop', 'paylater',
    'trung thuong', 'giai thuong', 'qua tang', 'quay so', 'boc tham', 'rut tham', 'prize', 'giveaway', 'win',
] as const;

const fold = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();

/** The red-flag words found in a text (empty when none). */
export function redFlags(text: string): string[] {
    const t = ` ${fold(text).replace(/[^a-z0-9]+/g, ' ')} `;
    return RED_FLAGS.filter((w) => t.includes(` ${w} `));
}

/** Query parameters that track a click; removed from a sponsor's link. */
const TRACKING = /^(utm_[a-z]+|fbclid|gclid|gbraid|wbraid|msclkid|dclid|yclid|mc_cid|mc_eid|igshid|ref|ref_src|aff|affiliate|clickid|zanpid)$/i;

/** https only, no login in the URL, tracking parameters removed. null when not acceptable. */
export function cleanSponsorUrl(raw: string): string | null {
    let u: URL;
    try {
        u = new URL(raw.trim());
    } catch {
        return null;
    }
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)) return null;
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
    u.hash = '';
    const out = u.toString();
    return out.length <= 300 && !/[\s<>"]/.test(out) ? out : null;
}

export const LOGO_MAX_BYTES = 65_536;
export const LOGO_TYPES = ['image/png', 'image/webp', 'image/jpeg'] as const;
export type LogoType = (typeof LOGO_TYPES)[number];

/** The picture type read from the file's first bytes (never from its name): PNG, WebP or JPEG; SVG is refused. */
export function sniffLogo(bytes: Uint8Array): LogoType | null {
    if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
    if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
    return null;
}

/** A logo file in the repo, served from Game9K: public/sponsors/<name>.png|webp|jpg. */
export const LOGO_PATH = /^\/sponsors\/[a-z0-9]+(-[a-z0-9]+)*\.(png|webp|jpg)$/;

const text = (max: number) =>
    z
        .string()
        .transform((s) => s.trim().replace(/\s+/g, ' '))
        .pipe(z.string().max(max).refine((s) => !/[<>]/.test(s), 'no_angle'));

/** The admin's form, as the server reads it. The logo file comes separately (multipart). */
export const sponsorInputSchema = z
    .object({
        eventSlug: z.string().refine(isSponsorEvent, 'event'),
        name: text(60).refine((s) => s.length >= 2, 'name'),
        thanks: text(120).default(''),
        url: z
            .string()
            .trim()
            .max(300)
            .optional()
            .transform((s, ctx) => {
                if (!s) return null;
                const clean = cleanSponsorUrl(s);
                if (!clean) ctx.addIssue({ code: 'custom', message: 'url' });
                return clean;
            }),
        industry: z.enum(INDUSTRY_KEYS),
        logoPath: z
            .string()
            .trim()
            .optional()
            .transform((s) => s || null)
            .refine((s) => s === null || LOGO_PATH.test(s), 'logoPath'),
        sortOrder: z.coerce.number().int().min(0).max(99).default(0),
    })
    .strict();
export type SponsorInput = z.output<typeof sponsorInputSchema>;

export const SPONSOR_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'] as const;
export type SponsorStatus = (typeof SPONSOR_STATUSES)[number];
export const MAX_APPROVED_PER_EVENT = 3;

export const reviewSchema = z
    .object({
        status: z.enum(SPONSOR_STATUSES),
        /** The admin ticked "checked against the exclusion list" (needed to approve). */
        checkedExclusions: z.boolean().default(false),
        reviewNote: z.string().trim().max(300).optional(),
    })
    .strict();

/** Why a sponsor cannot be approved as it stands (empty when it can). */
export function approvalProblems(s: { name: string; thanks: string; url: string | null }, checkedExclusions: boolean): string[] {
    const out: string[] = [];
    if (!checkedExclusions) out.push('Chưa đánh dấu đã kiểm danh sách ngành loại trừ.');
    const flags = [...new Set([...redFlags(s.name), ...redFlags(s.thanks), ...redFlags(s.url ?? '')])];
    if (flags.length) out.push(`Có từ gợi ngành loại trừ hoặc giải thưởng: ${flags.join(', ')}.`);
    return out;
}

/** What a player's page gets: nothing about who approved it or when. */
export interface PublicSponsor {
    id: string;
    name: string;
    thanks: string;
    url: string | null;
    /** Served from Game9K: a repo file or /api/sponsors/<id>/logo. */
    logo: string | null;
}

/** The logo address for a sponsor row, always on Game9K. `v` busts the cache when the logo changes. */
export function logoSrc(s: { id: string; logoPath: string | null; hasLogoData: boolean; updatedAt: Date }): string | null {
    if (s.logoPath && LOGO_PATH.test(s.logoPath)) return s.logoPath;
    if (s.hasLogoData) return `/api/sponsors/${s.id}/logo?v=${s.updatedAt.getTime().toString(36)}`;
    return null;
}
