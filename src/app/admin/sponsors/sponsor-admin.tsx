'use client';

/**
 * /admin/sponsors: add, edit and review the sponsors of seasonal events (docs/nghiep-vu/36).
 * Admin tool, Vietnamese only like /admin/planets. The server checks everything again.
 */
import { useMemo, useState } from 'react';
import type { AdminSponsor } from '@/src/lib/sponsors/admin';
import { ALLOWED_INDUSTRIES, EXCLUDED_INDUSTRIES, INDUSTRY_KEYS, LOGO_MAX_BYTES, MAX_APPROVED_PER_EVENT, SPONSOR_EVENTS, approvalProblems } from '@/src/lib/sponsors/rules';

const STATUS_LABEL: Record<string, string> = { PENDING: 'Chờ duyệt', APPROVED: 'Đang hiện', REJECTED: 'Từ chối', HIDDEN: 'Đã ẩn' };
const STATUS_CLASS: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
    APPROVED: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100',
    REJECTED: 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100',
    HIDDEN: 'bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100',
};
const input = 'mt-1 block min-h-11 w-full rounded-md border border-border_detail bg-background px-3 py-2 text-base text-color_text';
const btn = 'inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50';
const primary = `${btn} bg-color_accent text-white dark:text-background hover:opacity-90`;
const secondary = `${btn} border border-border_detail bg-color_sec text-color_text hover:bg-color_hover`;

export function SponsorAdmin({ initial }: { initial: AdminSponsor[] }) {
    const [list, setList] = useState(initial);
    const [editing, setEditing] = useState<AdminSponsor | null>(null);
    const [formKey, setFormKey] = useState(0);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    async function reload() {
        const res = await fetch('/api/admin/sponsors', { cache: 'no-store' });
        if (res.ok) setList(((await res.json()) as { sponsors: AdminSponsor[] }).sponsors);
    }

    return (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
            <div className="space-y-4">
                <SponsorForm
                    key={`${editing?.id ?? 'new'}-${formKey}`}
                    editing={editing}
                    onDone={async (text) => {
                        setMessage({ ok: true, text });
                        setEditing(null);
                        setFormKey((k) => k + 1);
                        await reload();
                    }}
                    onError={(text) => setMessage({ ok: false, text })}
                    onCancel={() => setEditing(null)}
                />
                <Exclusions />
            </div>
            <div>
                {message ? (
                    <p role="status" className={`mb-4 rounded-md p-3 text-sm ${message.ok ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100' : 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100'}`}>
                        {message.text}
                    </p>
                ) : null}
                <SponsorList
                    list={list}
                    onEdit={(s) => {
                        setEditing(s);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onChanged={async (text, ok) => {
                        setMessage({ ok, text });
                        if (ok) await reload();
                    }}
                />
            </div>
        </div>
    );
}

function SponsorForm({ editing, onDone, onError, onCancel }: { editing: AdminSponsor | null; onDone: (t: string) => void; onError: (t: string) => void; onCancel: () => void }) {
    const [busy, setBusy] = useState(false);
    const [preview, setPreview] = useState<string | null>(editing?.logo ?? null);
    const repoPath = editing?.logo?.startsWith('/sponsors/') ? editing.logo : '';

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const file = form.get('logo');
        if (file instanceof File && file.size > LOGO_MAX_BYTES) return onError('Logo quá 64 KB.');
        setBusy(true);
        try {
            const res = await fetch(editing ? `/api/admin/sponsors/${editing.id}` : '/api/admin/sponsors', { method: editing ? 'PUT' : 'POST', body: form });
            const body = (await res.json().catch(() => ({}))) as { error?: string };
            if (!res.ok) return onError(body.error ?? 'Chưa lưu được.');
            onDone(editing ? 'Đã lưu. Nếu nội dung người chơi thấy có đổi, nhà tài trợ về lại “Chờ duyệt”.' : 'Đã thêm. Nhà tài trợ đang chờ duyệt, chưa hiện cho người chơi.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={submit} className="rounded-lg border border-border_detail bg-color_sec p-4" aria-labelledby="sponsor-form-title">
            <h2 id="sponsor-form-title" className="font-bold text-color_text">
                {editing ? `Sửa: ${editing.name}` : 'Thêm nhà tài trợ'}
            </h2>
            <label className="mt-3 block text-sm text-color_text">
                Sự kiện
                <select name="eventSlug" required defaultValue={editing?.eventSlug ?? SPONSOR_EVENTS[0]?.slug} className={input}>
                    {SPONSOR_EVENTS.map((e) => (
                        <option key={e.slug} value={e.slug}>
                            {e.label}
                        </option>
                    ))}
                </select>
            </label>
            <label className="mt-3 block text-sm text-color_text">
                Tên nhà tài trợ
                <input name="name" required minLength={2} maxLength={60} defaultValue={editing?.name} className={input} />
            </label>
            <label className="mt-3 block text-sm text-color_text">
                Ngành
                <select name="industry" required defaultValue={editing?.industry ?? ''} className={input}>
                    <option value="" disabled>
                        Chọn ngành…
                    </option>
                    {INDUSTRY_KEYS.map((k) => (
                        <option key={k} value={k}>
                            {ALLOWED_INDUSTRIES[k]}
                        </option>
                    ))}
                </select>
                <span className="mt-1 block text-xs text-color_text_sec">Ngành loại trừ không có trong danh sách và không lưu được.</span>
            </label>
            <label className="mt-3 block text-sm text-color_text">
                Dòng cảm ơn ngắn (tuỳ chọn, tối đa 120 ký tự)
                <input name="thanks" maxLength={120} defaultValue={editing?.thanks} placeholder="Chúc các bạn một mùa lễ vui!" className={input} />
                <span className="mt-1 block text-xs text-color_text_sec">Không hứa quà, giải thưởng, khuyến mãi; không kêu gọi mua hàng.</span>
            </label>
            <label className="mt-3 block text-sm text-color_text">
                Liên kết (tuỳ chọn, https)
                <input name="url" type="url" inputMode="url" maxLength={300} defaultValue={editing?.url ?? ''} placeholder="https://" className={input} />
                <span className="mt-1 block text-xs text-color_text_sec">Mở tab mới, rel=&quot;sponsored&quot;, không gửi trang nguồn; tham số theo dõi (utm_…, fbclid…) bị bỏ.</span>
            </label>
            <fieldset className="mt-3">
                <legend className="text-sm text-color_text">Logo nhỏ (tuỳ chọn)</legend>
                <label className="mt-1 block text-xs text-color_text_sec">
                    Tải lên: PNG, WebP hoặc JPEG, tối đa 64 KB, nên vuông 128×128
                    <input
                        name="logo"
                        type="file"
                        accept="image/png,image/webp,image/jpeg"
                        className={`${input} text-sm`}
                        onChange={(e) => {
                            const f = e.currentTarget.files?.[0];
                            setPreview(f ? URL.createObjectURL(f) : (editing?.logo ?? null));
                        }}
                    />
                </label>
                <label className="mt-2 block text-xs text-color_text_sec">
                    Hoặc tệp trong repo (public/sponsors/)
                    <input name="logoPath" defaultValue={repoPath} placeholder="/sponsors/ten-nha-tai-tro.png" pattern="/sponsors/[a-z0-9]+(-[a-z0-9]+)*\.(png|webp|jpg)" className={`${input} text-sm`} />
                </label>
                {editing?.logo ? (
                    <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-color_text">
                        <input type="checkbox" name="removeLogo" value="1" className="h-5 w-5" /> Bỏ logo hiện tại
                    </label>
                ) : null}
                {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="Xem trước logo" width={40} height={40} className="mt-2 h-10 w-10 rounded-md bg-white object-contain p-0.5" />
                ) : null}
            </fieldset>
            <label className="mt-3 block text-sm text-color_text">
                Thứ tự (0 đứng đầu)
                <input name="sortOrder" type="number" min={0} max={99} defaultValue={editing?.sortOrder ?? 0} className={input} />
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className={primary}>
                    {editing ? 'Lưu' : 'Thêm (chờ duyệt)'}
                </button>
                {editing ? (
                    <button type="button" onClick={onCancel} className={secondary}>
                        Huỷ
                    </button>
                ) : null}
            </div>
        </form>
    );
}

function Exclusions() {
    return (
        <section aria-labelledby="sponsor-excluded" className="rounded-lg border border-red-300 bg-color_sec p-4 dark:border-red-800">
            <h2 id="sponsor-excluded" className="font-bold text-color_text">
                Không bao giờ nhận
            </h2>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-color_text_sec">
                {EXCLUDED_INDUSTRIES.map((x) => (
                    <li key={x}>{x}</li>
                ))}
                <li>Công ty mẹ hay thương hiệu chính thuộc một ngành trên, kể cả khi đứng tên bằng thương hiệu phụ.</li>
            </ul>
        </section>
    );
}

function SponsorList({ list, onEdit, onChanged }: { list: AdminSponsor[]; onEdit: (s: AdminSponsor) => void; onChanged: (text: string, ok: boolean) => void }) {
    const byEvent = useMemo(() => SPONSOR_EVENTS.map((e) => ({ ...e, items: list.filter((s) => s.eventSlug === e.slug) })), [list]);
    return (
        <div className="space-y-6">
            {byEvent.map((e) => {
                const approved = e.items.filter((s) => s.status === 'APPROVED').length;
                return (
                    <section key={e.slug} aria-labelledby={`ev-${e.slug}`}>
                        <h2 id={`ev-${e.slug}`} className="text-lg font-bold text-color_text">
                            {e.label}{' '}
                            <span className="text-sm font-normal text-color_text_sec">
                                · đang hiện {approved}/{MAX_APPROVED_PER_EVENT} ·{' '}
                                <a href={e.path} target="_blank" rel="noopener" className="underline underline-offset-4">
                                    xem trang
                                </a>
                            </span>
                        </h2>
                        {e.items.length === 0 ? (
                            <p className="mt-2 text-sm text-color_text_sec">Chưa có nhà tài trợ. Trang sự kiện không hiện khối nào.</p>
                        ) : (
                            <ul className="mt-2 space-y-3">
                                {e.items.map((s) => (
                                    <SponsorRow key={s.id} s={s} onEdit={onEdit} onChanged={onChanged} />
                                ))}
                            </ul>
                        )}
                    </section>
                );
            })}
        </div>
    );
}

function SponsorRow({ s, onEdit, onChanged }: { s: AdminSponsor; onEdit: (s: AdminSponsor) => void; onChanged: (text: string, ok: boolean) => void }) {
    const [checked, setChecked] = useState(false);
    const [note, setNote] = useState(s.reviewNote ?? '');
    const [busy, setBusy] = useState(false);
    const problems = approvalProblems(s, checked);

    async function review(status: string) {
        setBusy(true);
        try {
            const res = await fetch(`/api/admin/sponsors/${s.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, checkedExclusions: checked, reviewNote: note }),
            });
            const body = (await res.json().catch(() => ({}))) as { error?: string };
            onChanged(res.ok ? `${s.name}: ${STATUS_LABEL[status]}.` : (body.error ?? 'Chưa lưu được.'), res.ok);
        } finally {
            setBusy(false);
        }
    }

    async function remove() {
        if (!window.confirm(`Xoá hẳn “${s.name}”?`)) return;
        setBusy(true);
        try {
            const res = await fetch(`/api/admin/sponsors/${s.id}`, { method: 'DELETE' });
            onChanged(res.ok ? `Đã xoá ${s.name}.` : 'Chưa xoá được.', res.ok);
        } finally {
            setBusy(false);
        }
    }

    return (
        <li className="rounded-lg border border-border_detail bg-color_sec p-4">
            <div className="flex flex-wrap items-start gap-3">
                {s.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.logo} alt="" width={40} height={40} className="h-10 w-10 rounded-md bg-white object-contain p-0.5" />
                ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-md border border-dashed border-border_detail text-xs text-color_text_sec">—</span>
                )}
                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-color_text">
                        {s.name} <span className={`ms-1 rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_CLASS[s.status] ?? ''}`}>{STATUS_LABEL[s.status] ?? s.status}</span>
                    </p>
                    <p className="text-xs text-color_text_sec">
                        {ALLOWED_INDUSTRIES[s.industry as keyof typeof ALLOWED_INDUSTRIES] ?? s.industry} · thứ tự {s.sortOrder}
                        {s.approvedAt ? ` · duyệt ${new Date(s.approvedAt).toLocaleDateString('vi-VN')}` : ''}
                    </p>
                    {s.thanks ? <p className="mt-1 text-sm text-color_text">“{s.thanks}”</p> : null}
                    {s.url ? <p className="mt-1 break-all text-xs text-color_text_sec">{s.url}</p> : null}
                </div>
            </div>
            {s.status !== 'APPROVED' ? (
                <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-color_text">
                    <input type="checkbox" className="h-5 w-5 shrink-0" checked={checked} onChange={(e) => setChecked(e.currentTarget.checked)} />
                    Đã kiểm: không thuộc ngành loại trừ (cả công ty mẹ), dòng cảm ơn không hứa quà hay giải thưởng, logo không gây hiểu lầm.
                </label>
            ) : null}
            <label className="mt-2 block text-xs text-color_text_sec">
                Ghi chú duyệt (chỉ admin thấy)
                <input value={note} maxLength={300} onChange={(e) => setNote(e.currentTarget.value)} className={`${input} text-sm`} />
            </label>
            {problems.length && s.status !== 'APPROVED' ? <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">{problems.join(' ')}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
                {s.status !== 'APPROVED' ? (
                    <button type="button" disabled={busy || problems.length > 0} onClick={() => review('APPROVED')} className={primary}>
                        Duyệt và hiện
                    </button>
                ) : (
                    <button type="button" disabled={busy} onClick={() => review('HIDDEN')} className={secondary}>
                        Ẩn
                    </button>
                )}
                {s.status !== 'REJECTED' ? (
                    <button type="button" disabled={busy} onClick={() => review('REJECTED')} className={secondary}>
                        Từ chối
                    </button>
                ) : null}
                <button type="button" disabled={busy} onClick={() => onEdit(s)} className={secondary}>
                    Sửa
                </button>
                <button type="button" disabled={busy} onClick={remove} className={secondary}>
                    Xoá
                </button>
            </div>
        </li>
    );
}
