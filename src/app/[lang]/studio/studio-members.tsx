'use client';

/**
 * E1 · Studio members (spec 04 §0.1): the owner edits the studio, invites
 * people with single-use codes and sets roles; anyone may leave; a studio
 * always keeps an owner. Joining by code lives here too.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { joinLink, type StudioInviteView, type StudioMemberView, type StudioRole } from '@/src/lib/studio/members';
import { api, card, input, primary, secondary } from './studio-shared';
import { fill, useStudioCopy, type StudioCopy } from './copy';

const link = 'min-h-11 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text disabled:opacity-50';

function useMemberError() {
    const { t } = useLanguage();
    const c = useStudioCopy();
    const known: Record<string, keyof StudioCopy> = {
        full: 'errFull',
        invites: 'errInvites',
        already: 'errAlready',
        owner_last: 'errOwnerLast',
        owner: 'errOwnerOnly',
        code: 'errMemberCode',
    };
    return (code: unknown): string => {
        const key = known[String(code)];
        if (key) return c[key] as string;
        if (code === 'limit') return t('studio.err.limit');
        if (code === 'age') return t('studio.ageOnly');
        if (code === 'Invalid input') return t('studio.err.input');
        return t('studio.err.generic');
    };
}

/** The owner changes the studio's name and contact email. */
export function StudioEdit({ studio, onSaved }: { studio: { id: string; name: string; contactEmail: string }; onSaved: () => void }) {
    const { t } = useLanguage();
    const c = useStudioCopy();
    const errorText = useMemberError();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ name: studio.name, contactEmail: studio.contactEmail });
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    if (!open) {
        return (
            <button type="button" className={link} onClick={() => { setForm({ name: studio.name, contactEmail: studio.contactEmail }); setMessage(null); setOpen(true); }}>
                {c.editStudio}
            </button>
        );
    }

    async function save(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        const r = await api<{ error?: string }>(`/api/studio/${studio.id}`, { method: 'PATCH', body: JSON.stringify(form) });
        setBusy(false);
        if (r.ok) {
            setOpen(false);
            onSaved();
        } else setMessage(errorText(r.data.error));
    }

    return (
        <form onSubmit={save} className="mt-3 w-full space-y-3 rounded-xl border border-border_detail p-3">
            <label className="block text-sm font-medium text-color_text">
                {t('studio.name')}
                <input className={`${input} mt-1`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={2} maxLength={60} required />
            </label>
            <label className="block text-sm font-medium text-color_text">
                {t('studio.email')}
                <input type="email" className={`${input} mt-1`} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} maxLength={255} required />
            </label>
            <div className="flex flex-wrap gap-2">
                <button type="submit" className={primary} disabled={busy}>{c.save}</button>
                <button type="button" className={secondary} onClick={() => setOpen(false)}>{c.cancel}</button>
            </div>
            {message && <p role="status" className="text-sm text-color_text">{message}</p>}
        </form>
    );
}

interface MembersData {
    role: StudioRole;
    members: StudioMemberView[];
    invites: StudioInviteView[];
}

/** Who is in the studio; for the owner, codes to invite people and role changes. */
export function StudioMembers({ studioId, onChange }: { studioId: string; onChange: () => void }) {
    const { locale, t } = useLanguage();
    const c = useStudioCopy();
    const errorText = useMemberError();
    const [data, setData] = useState<MembersData | null>(null);
    const [fresh, setFresh] = useState<{ code: string; expiresAt: string } | null>(null);
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await api<MembersData>(`/api/studio/${studioId}/members`);
        if (r.ok) setData(r.data);
    }, [studioId]);

    useEffect(() => {
        void load();
    }, [load]);

    if (!data) return null;
    const owner = data.role === 'OWNER';
    const owners = data.members.filter((m) => m.role === 'OWNER').length;
    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short' });

    async function act(url: string, init: RequestInit, after?: () => void) {
        setBusy(true);
        setMessage(null);
        const r = await api<{ error?: string; code?: string; expiresAt?: string }>(url, init);
        setBusy(false);
        if (!r.ok) {
            setMessage(errorText(r.data.error));
            return null;
        }
        after?.();
        void load();
        return r.data;
    }

    async function invite() {
        setCopied(false);
        const r = await act(`/api/studio/${studioId}/invites`, { method: 'POST' });
        if (r?.code && r.expiresAt) setFresh({ code: r.code, expiresAt: r.expiresAt });
    }

    async function copy(text: string) {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    }

    function remove(m: StudioMemberView) {
        const leaving = m.isYou;
        if (!window.confirm(leaving ? c.leaveConfirm : fill(c.removeConfirm, { name: m.name ?? c.memberUnnamed }))) return;
        void act(`/api/studio/${studioId}/members/${m.userId}`, { method: 'DELETE' }, leaving ? onChange : undefined);
    }

    const setRole = (m: StudioMemberView, role: StudioRole) =>
        void act(`/api/studio/${studioId}/members/${m.userId}`, { method: 'PATCH', body: JSON.stringify({ role }) }, m.isYou ? onChange : undefined);

    const freshLink = fresh && typeof window !== 'undefined' ? joinLink(window.location.origin, fresh.code) : '';

    return (
        <div className="mt-6 border-t border-border_detail pt-5">
            <h3 className="text-lg font-semibold text-color_text">
                {c.membersTitle} <span className="text-sm font-normal text-color_text_sec">({data.members.length})</span>
            </h3>
            <p className="mt-1 text-sm text-color_text_sec">{c.membersLead}</p>
            <ul className="mt-2 divide-y divide-border_detail">
                {data.members.map((m, i) => (
                    <li key={m.userId || `m-${i}`} className="flex flex-wrap items-center justify-between gap-x-3 py-2">
                        <span className="text-color_text">
                            {m.name ?? c.memberUnnamed}
                            {m.isYou && <span className="text-color_text_sec"> ({c.memberYou})</span>}
                            <span className="block text-[13px] text-color_text_sec">
                                {t(m.role === 'OWNER' ? 'studio.roleOwner' : 'studio.roleMember')} · {date(m.joinedAt)}
                            </span>
                        </span>
                        <span className="flex flex-wrap gap-x-4">
                            {owner && !m.isYou && (
                                <button type="button" className={link} disabled={busy} onClick={() => setRole(m, m.role === 'OWNER' ? 'MEMBER' : 'OWNER')}>
                                    {m.role === 'OWNER' ? c.makeMember : c.makeOwner}
                                </button>
                            )}
                            {m.isYou && m.role === 'OWNER' && owners > 1 && (
                                <button type="button" className={link} disabled={busy} onClick={() => setRole(m, 'MEMBER')}>
                                    {c.makeMember}
                                </button>
                            )}
                            {(owner || m.isYou) && !(m.isYou && m.role === 'OWNER' && owners <= 1) && (
                                <button type="button" className={link} disabled={busy} onClick={() => remove(m)}>
                                    {m.isYou ? c.leave : c.removeMember}
                                </button>
                            )}
                        </span>
                    </li>
                ))}
            </ul>
            {/* G6: the last owner's "leave" and "step down" are not offered; say why instead of hiding them silently. */}
            {owner && owners <= 1 && (
                <p role="note" className="mt-2 rounded-xl bg-color_main p-3 text-sm text-color_text">
                    {data.members.length <= 1 ? c.soloOwnerNote : c.lastOwnerNote}
                </p>
            )}

            {owner && (
                <div className="mt-3 rounded-xl bg-color_main p-3">
                    <p className="text-sm font-medium text-color_text">{c.inviteTitle}</p>
                    <p className="mt-1 text-sm text-color_text_sec">{c.inviteLead}</p>
                    {fresh ? (
                        <div className="mt-3">
                            <p className="font-mono text-2xl font-bold tracking-[0.3em] text-color_text">{fresh.code}</p>
                            <p className="mt-1 text-sm text-color_text_sec">
                                {c.inviteShown} {fill(c.inviteValid, { date: date(fresh.expiresAt) })}
                            </p>
                            <p className="mt-2 break-all rounded-lg border border-border_detail px-2 py-1 font-mono text-[13px] text-color_text_sec">{freshLink}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <button type="button" className={secondary} onClick={() => void copy(freshLink)}>
                                    {copied ? c.copied : c.copyLink}
                                </button>
                                <button type="button" className={secondary} disabled={busy} onClick={() => void invite()}>
                                    {c.inviteMake}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button type="button" className={`${secondary} mt-3`} disabled={busy} onClick={() => void invite()}>
                            {c.inviteMake}
                        </button>
                    )}
                    {data.invites.length > 0 && (
                        <div className="mt-3">
                            <p className="text-sm text-color_text_sec">{c.openInvites}</p>
                            <ul className="mt-1">
                                {data.invites.map((i) => (
                                    <li key={i.id} className="flex items-center justify-between gap-3 text-sm text-color_text">
                                        <span>
                                            {date(i.createdAt)} · {fill(c.inviteUntil, { date: date(i.expiresAt) })}
                                        </span>
                                        <button type="button" className={link} disabled={busy} onClick={() => void act(`/api/studio/${studioId}/invites/${i.id}`, { method: 'DELETE' })}>
                                            {c.revoke}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
            {message && (
                <p role="status" className="mt-2 text-sm text-color_text">
                    {message}
                </p>
            )}
        </div>
    );
}

/** Join a studio with the owner's code; `?join=CODE` fills it in. */
export function StudioJoin({ onJoined }: { onJoined: () => void }) {
    const c = useStudioCopy();
    const errorText = useMemberError();
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        const fromLink = new URLSearchParams(window.location.search).get('join');
        if (fromLink) setCode(fromLink.slice(0, 12));
    }, []);

    async function join(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setMessage(null);
        const r = await api<{ error?: string; name?: string }>('/api/studio/join', { method: 'POST', body: JSON.stringify({ code }) });
        setBusy(false);
        if (r.ok) {
            setCode('');
            setMessage(fill(c.joined, { name: r.data.name ?? '' }));
            if (window.location.search.includes('join=')) window.history.replaceState(null, '', '/studio');
            onJoined();
        } else setMessage(errorText(r.data.error));
    }

    return (
        <form onSubmit={join} className={`${card} space-y-4`} aria-labelledby="join-studio">
            <h2 id="join-studio" className="text-lg font-semibold leading-snug text-color_text">
                {c.joinTitle}
            </h2>
            <p className="text-sm text-color_text_sec">{c.joinLead}</p>
            <label className="block text-sm font-medium text-color_text">
                {c.joinCode}
                <input
                    className={`${input} mt-1.5 font-mono uppercase`}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    autoComplete="off"
                    maxLength={12}
                    required
                />
            </label>
            <button type="submit" className={`${primary} w-full`} disabled={busy}>
                {c.join}
            </button>
            {message && (
                <p role="status" className="text-sm text-color_text">
                    {message}
                </p>
            )}
        </form>
    );
}
