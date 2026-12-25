/**
 * Nhà tài trợ sự kiện: what the admin API does (docs/nghiep-vu/36-nha-tai-tro-su-kien.md).
 * Reads the admin's multipart form, checks it against ./rules, writes through Prisma; the database
 * checks everything again (migration 20270115120000_event_sponsors).
 */
import { revalidatePath } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { LOGO_MAX_BYTES, SPONSOR_EVENTS, approvalProblems, isAnimatedLogo, sniffLogo, sponsorInputSchema, type SponsorStatus } from './rules';
import { toPublic } from './server';

export interface AdminSponsor {
    id: string;
    eventSlug: string;
    name: string;
    thanks: string;
    url: string | null;
    industry: string;
    logo: string | null;
    status: string;
    checkedExclusions: boolean;
    reviewNote: string | null;
    sortOrder: number;
    approvedAt: string | null;
    createdAt: string;
}

export async function listSponsors(): Promise<AdminSponsor[] | null> {
    try {
        const rows = await prisma.eventSponsor.findMany({
            orderBy: [{ eventSlug: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
            take: 300,
            select: {
                id: true, eventSlug: true, name: true, thanks: true, url: true, industry: true, logoPath: true, logoType: true, updatedAt: true,
                status: true, checkedExclusions: true, reviewNote: true, sortOrder: true, approvedAt: true, createdAt: true,
            },
        });
        return rows.map((r) => ({
            ...toPublic(r),
            eventSlug: r.eventSlug,
            industry: r.industry,
            status: r.status,
            checkedExclusions: r.checkedExclusions,
            reviewNote: r.reviewNote,
            sortOrder: r.sortOrder,
            approvedAt: r.approvedAt?.toISOString() ?? null,
            createdAt: r.createdAt.toISOString(),
        }));
    } catch (error) {
        console.error('sponsor list failed:', error);
        return null;
    }
}

export type FormResult = { ok: true; id: string } | { ok: false; error: string; status: number };

/** Read the logo file of the form: null when none, an error string when not acceptable. */
async function readLogo(form: FormData): Promise<{ data: Uint8Array<ArrayBuffer>; type: string } | null | string> {
    const file = form.get('logo');
    if (!(file instanceof Blob) || file.size === 0) return null;
    if (file.size > LOGO_MAX_BYTES) return 'Logo quá 64 KB.';
    const data = new Uint8Array(await file.arrayBuffer());
    const type = sniffLogo(data);
    if (!type) return 'Logo phải là PNG, WebP hoặc JPEG (không nhận SVG).';
    if (isAnimatedLogo(data)) return 'Logo phải là ảnh tĩnh (không nhận PNG hay WebP động).';
    return { data, type };
}

function fields(form: FormData) {
    const pick = (k: string) => {
        const v = form.get(k);
        return typeof v === 'string' ? v : undefined;
    };
    return { eventSlug: pick('eventSlug') ?? '', name: pick('name') ?? '', thanks: pick('thanks'), url: pick('url'), industry: pick('industry') ?? '', logoPath: pick('logoPath'), sortOrder: pick('sortOrder') };
}

const FIELD_ERRORS: Record<string, string> = {
    eventSlug: 'Chọn sự kiện.',
    name: 'Tên 2–60 ký tự, không có < >.',
    thanks: 'Dòng cảm ơn tối đa 120 ký tự, không có < >.',
    url: 'Liên kết phải là https, không có đăng nhập hay cổng riêng.',
    industry: 'Ngành không nằm trong danh sách được nhận.',
    logoPath: 'Logo trong repo phải là /sponsors/<tên>.png|webp|jpg.',
    sortOrder: 'Thứ tự 0–99.',
};

function parse(form: FormData) {
    const parsed = sponsorInputSchema.safeParse(fields(form));
    if (parsed.success) return parsed;
    const key = String(parsed.error.issues[0]?.path[0] ?? '');
    return { success: false as const, message: FIELD_ERRORS[key] ?? 'Dữ liệu chưa đúng.' };
}

function refresh(eventSlug: string) {
    const path = SPONSOR_EVENTS.find((e) => e.slug === eventSlug)?.path;
    try {
        revalidatePath('/events');
        if (path) revalidatePath(path);
    } catch {
        /* outside a request (tests) */
    }
}

/** A new sponsor, always PENDING (the database forces it). */
export async function createSponsor(form: FormData): Promise<FormResult> {
    const parsed = parse(form);
    if (!parsed.success) return { ok: false, error: parsed.message, status: 400 };
    const logo = await readLogo(form);
    if (typeof logo === 'string') return { ok: false, error: logo, status: 400 };
    if (logo && parsed.data.logoPath) return { ok: false, error: 'Chọn một: tải logo lên hoặc đường dẫn trong repo.', status: 400 };
    const row = await prisma.eventSponsor.create({
        data: { ...parsed.data, logoData: logo?.data ?? null, logoType: logo?.type ?? null },
        select: { id: true },
    });
    return { ok: true, id: row.id };
}

/** Edit a sponsor. Any change players would see sends it back to PENDING (database trigger). */
export async function updateSponsor(id: string, form: FormData): Promise<FormResult> {
    const parsed = parse(form);
    if (!parsed.success) return { ok: false, error: parsed.message, status: 400 };
    const logo = await readLogo(form);
    if (typeof logo === 'string') return { ok: false, error: logo, status: 400 };
    const removeLogo = form.get('removeLogo') === '1';
    const before = await prisma.eventSponsor.findUnique({ where: { id }, select: { eventSlug: true } });
    if (!before) return { ok: false, error: 'Không thấy nhà tài trợ.', status: 404 };
    const { logoPath, ...rest } = parsed.data;
    // The form sends the current repo path back; an uploaded logo stays unless replaced or removed.
    const logoFields = logo
        ? { logoData: logo.data, logoType: logo.type, logoPath: null }
        : logoPath
          ? { logoPath, logoData: null, logoType: null }
          : removeLogo
            ? { logoPath: null, logoData: null, logoType: null }
            : { logoPath: null };
    await prisma.eventSponsor.update({ where: { id }, data: { ...rest, ...logoFields } });
    refresh(before.eventSlug);
    if (before.eventSlug !== parsed.data.eventSlug) refresh(parsed.data.eventSlug);
    return { ok: true, id };
}

export type ReviewResult = { ok: true; status: string } | { ok: false; error: string; status: number };

export async function reviewSponsor(id: string, adminId: string, status: SponsorStatus, checkedExclusions: boolean, reviewNote?: string): Promise<ReviewResult> {
    const row = await prisma.eventSponsor.findUnique({ where: { id }, select: { name: true, thanks: true, url: true, eventSlug: true, industry: true, reviewNote: true } });
    if (!row) return { ok: false, error: 'Không thấy nhà tài trợ.', status: 404 };
    if (status === 'APPROVED') {
        const problems = approvalProblems({ ...row, reviewNote: reviewNote !== undefined ? reviewNote : row.reviewNote }, checkedExclusions);
        if (problems.length) return { ok: false, error: problems.join(' '), status: 400 };
    }
    try {
        const updated = await prisma.eventSponsor.update({
            where: { id },
            data: {
                status,
                ...(status === 'APPROVED' ? { checkedExclusions: true, approvedBy: adminId } : {}),
                ...(reviewNote !== undefined ? { reviewNote: reviewNote || null } : {}),
            },
            select: { status: true },
        });
        refresh(row.eventSlug);
        return { ok: true, status: updated.status };
    } catch (error) {
        if (String(error).includes('event_sponsor.max')) return { ok: false, error: 'Sự kiện đã có 3 nhà tài trợ được duyệt. Ẩn bớt một trước.', status: 409 };
        throw error;
    }
}

export async function deleteSponsor(id: string): Promise<boolean> {
    const row = await prisma.eventSponsor.findUnique({ where: { id }, select: { eventSlug: true } });
    if (!row) return false;
    await prisma.eventSponsor.delete({ where: { id } });
    refresh(row.eventSlug);
    return true;
}
