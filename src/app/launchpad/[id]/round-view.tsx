'use client';

/** One version plan: what players get, the budget, the risks, each milestone with its proof, and a way to follow. */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { SUPPORT_AMOUNTS, type RoundView } from '@/src/lib/launchpad/rules';
import { fill } from '@/src/app/studio/copy';
import { api, card, primary, secondary } from '@/src/app/friends/friends-shared';
import { useLaunchpadCopy } from '../copy';
import { MilestoneList, RoundPill, RoundProgress } from '../parts';

export function RoundPage({ round: r }: { round: RoundView }) {
    const { c, vnd } = useLaunchpadCopy();
    const open = r.status === 'OPEN' || r.status === 'BUILDING';
    const text = (title: string, body: string) => (
        <section className="mt-8">
            <h2 className="text-xl font-semibold text-color_text">{title}</h2>
            <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-color_text">{body}</p>
        </section>
    );
    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            <Link href="/launchpad" className="inline-flex min-h-11 items-center text-sm text-color_accent hover:underline">‹ {c.back}</Link>
            <h1 className="break-words text-2xl font-bold text-color_text sm:text-4xl">{r.gameTitle}: {r.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-color_text_sec">
                <RoundPill status={r.status} /> {fill(c.by, { studio: r.studioName, version: r.version })}
            </p>

            <div className={`${card} mt-5 space-y-4`}>
                <dl className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm text-color_text_sec">{c.budget}</dt>
                        <dd className="text-lg font-semibold text-color_text">{vnd(r.budgetVnd)}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-color_text_sec">{c.fundingLabel}</dt>
                        <dd className="text-lg font-semibold text-color_text">{r.funding ? c.funding[r.funding] : c.fundingNone}</dd>
                    </div>
                </dl>
                <RoundProgress round={r} />
                <p className="text-sm text-color_text_sec">
                    {fill(c.followers, { n: r.followers })} · {fill(c.supporters, { n: r.supporters })} · {fill(c.testers, { n: r.testers })}
                </p>
                <Link href={`/play/${r.gameSlug}`} className={`${secondary} inline-flex min-h-11 items-center`}>{c.playNow}</Link>
            </div>

            {r.closingNote && text(c.stopped, r.closingNote)}
            {open && <Support round={r} />}
            {text(c.goals, r.goals)}
            <section className="mt-8">
                <h2 className="mb-4 text-xl font-semibold text-color_text">{c.milestones}</h2>
                <MilestoneList milestones={r.milestones} closed={!open} />
            </section>
            {text(c.budgetUse, r.budgetUse)}
            {text(c.risks, r.risks)}
        </div>
    );
}

interface Mine {
    amountVnd: number;
    wantsTest: boolean;
}

function Support({ round }: { round: RoundView }) {
    const { c, vnd } = useLaunchpadCopy();
    const { status } = useSession();
    const router = useRouter();
    const url = `/api/launchpad/rounds/${round.id}/support`;
    const [adult, setAdult] = useState(false);
    const [saved, setSaved] = useState<Mine | null>(null);
    const [form, setForm] = useState<Mine>({ amountVnd: 0, wantsTest: false });
    const [loaded, setLoaded] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        void api<{ adult: boolean; mine: Mine | null }>(url).then((r) => {
            if (!live || !r.ok) return;
            setAdult(r.data.adult);
            setSaved(r.data.mine);
            if (r.data.mine) setForm(r.data.mine);
            setLoaded(true);
        }).catch(() => undefined);
        return () => {
            live = false;
        };
    }, [status, url]);

    async function send(method: 'PUT' | 'DELETE') {
        setBusy(true);
        setMessage(null);
        const r = await api(url, method === 'PUT' ? { method, body: JSON.stringify(form) } : { method }).catch(() => null);
        setBusy(false);
        if (!r?.ok) return setMessage(c.failed);
        setSaved(method === 'PUT' ? form : null);
        if (method === 'DELETE') setForm({ amountVnd: 0, wantsTest: false });
        setMessage(method === 'PUT' ? c.saved : null);
        router.refresh();
    }

    if (status === 'loading') return null;
    if (status === 'authenticated' && !loaded) return null;
    return (
        <section aria-labelledby="lp-follow" className={`${card} mt-8 space-y-4`}>
            <h2 id="lp-follow" className="text-xl font-semibold text-color_text">{c.followTitle}</h2>
            {status !== 'authenticated' ? (
                <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/launchpad/${round.id}`)}`} className={`${primary} inline-flex min-h-11 items-center`}>{c.signIn}</Link>
            ) : (
                <>
                    {adult ? (
                        <>
                            <fieldset>
                                <legend className="font-medium text-color_text">{c.amountLabel}</legend>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {SUPPORT_AMOUNTS.map((n) => (
                                        <label key={n} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-color_accent ${form.amountVnd === n ? 'border-transparent bg-color_reverse text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                                            <input type="radio" name="amount" className="sr-only" checked={form.amountVnd === n} onChange={() => setForm({ ...form, amountVnd: n })} />
                                            {n === 0 ? c.amountNone : vnd(n)}
                                        </label>
                                    ))}
                                </div>
                                <p className="mt-2 text-sm text-color_text_sec">{c.amountNote}</p>
                            </fieldset>
                            <label className="flex min-h-11 items-center gap-3 text-color_text">
                                <input type="checkbox" className="h-5 w-5" checked={form.wantsTest} onChange={(e) => setForm({ ...form, wantsTest: e.target.checked })} />
                                {c.wantsTest}
                            </label>
                        </>
                    ) : (
                        <p className="text-sm text-color_text_sec">{c.minorNote}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                        {(adult || !saved) && (
                            <button type="button" disabled={busy} onClick={() => void send('PUT')} className={`${primary} min-h-11`}>{saved ? c.save : c.follow}</button>
                        )}
                        {saved && <span className="text-sm font-medium text-color_text">✓ {c.following}</span>}
                        {saved && <button type="button" disabled={busy} onClick={() => void send('DELETE')} className="min-h-11 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">{c.unfollow}</button>}
                    </div>
                    {message && <p role="status" className="text-sm text-color_text">{message}</p>}
                </>
            )}
        </section>
    );
}
