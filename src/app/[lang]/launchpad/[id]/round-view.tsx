'use client';

/** One version plan: what players get, the budget, the risks, each milestone with its proof, and a way to follow. */

import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { SUPPORT_AMOUNTS, type RoundView } from '@/src/lib/launchpad/rules';
import { fill } from '@/src/app/[lang]/studio/copy';
import { api } from '@/src/app/[lang]/friends/friends-shared';
import { cardImageUrl } from '@/src/data/playcombo';
import { Cover, Hero, Icon, Stat, Wrap, ui, type StudioIconName } from '@/src/components/studio-ui';
import { useLaunchpadCopy } from '../copy';
import { MilestoneList, RoundPill, RoundProgress } from '../parts';
import { playPath } from '@/src/data/own-game-paths';

export function RoundPage({ round: r }: { round: RoundView }) {
    const { c, vnd } = useLaunchpadCopy();
    const open = r.status === 'OPEN' || r.status === 'BUILDING';
    const text = (icon: StudioIconName, title: string, body: string) => (
        <section className={ui.card}>
            <h2 className={`flex items-center gap-2.5 ${ui.h3}`}>
                <Icon name={icon} className="h-5 w-5 text-color_text_sec" />
                {title}
            </h2>
            <p className={`mt-3 max-w-[68ch] whitespace-pre-line break-words ${ui.body}`}>{body}</p>
        </section>
    );
    return (
        <>
            <Hero
                back={{ href: '/launchpad', label: c.back }}
                title={`${r.gameTitle}: ${r.title}`}
                size="md"
                visual={<Cover title={r.gameTitle} src={r.gameImage ? cardImageUrl(r.gameImage, 960) : null} eager className="aspect-[16/10] rounded-3xl ring-1 ring-sui-line" />}
            >
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-sui-mute">
                    <RoundPill status={r.status} onBand /> {fill(c.by, { studio: r.studioName, version: r.version })}
                </p>
                <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-4 sm:max-w-lg">
                    <Stat onBand big label={c.budget} value={vnd(r.budgetVnd)} />
                    <Stat onBand label={c.fundingLabel} value={<span className="text-lg font-semibold">{r.funding ? c.funding[r.funding] : c.fundingNone}</span>} />
                </dl>
                <div className="mt-5 sm:max-w-lg">
                    <RoundProgress round={r} onBand size="lg" />
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-sui-ink">
                    <li className="inline-flex items-center gap-1.5"><Icon name="users" className="h-4 w-4 text-sui-mute" />{fill(c.followers, { n: r.followers })}</li>
                    <li className="inline-flex items-center gap-1.5"><Icon name="heart" className="h-4 w-4 text-sui-mute" />{fill(c.supporters, { n: r.supporters })}</li>
                    <li className="inline-flex items-center gap-1.5"><Icon name="flask" className="h-4 w-4 text-sui-mute" />{fill(c.testers, { n: r.testers })}</li>
                </ul>
                <Link href={`${playPath(r.gameSlug)}`} className={`${ui.accent} mt-6`}>
                    <Icon name="play" className="h-4 w-4" />
                    {c.playNow}
                </Link>
            </Hero>

            <div className="bg-background py-10 sm:py-14">
                <Wrap className={open ? 'grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]' : 'max-w-[900px]'}>
                    <div className="grid min-w-0 gap-6">
                        {r.closingNote && text('alert', c.stopped, r.closingNote)}
                        {text('target', c.goals, r.goals)}
                        <section className={ui.card}>
                            <h2 className={`mb-5 flex items-center gap-2.5 ${ui.h3}`}>
                                <Icon name="flag" className="h-5 w-5 text-color_text_sec" />
                                {c.milestones}
                            </h2>
                            <MilestoneList milestones={r.milestones} closed={!open} />
                        </section>
                        {text('wallet', c.budgetUse, r.budgetUse)}
                        {text('shield', c.risks, r.risks)}
                    </div>
                    {open && (
                        <aside className="order-first lg:order-none lg:sticky lg:top-28">
                            <Support round={r} />
                        </aside>
                    )}
                </Wrap>
            </div>
        </>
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
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        void api<{ adult: boolean; mine: Mine | null }>(url).then((r) => {
            if (!live) return;
            if (!r.ok) return setLoadFailed(true);
            setAdult(r.data.adult);
            setSaved(r.data.mine);
            if (r.data.mine) setForm(r.data.mine);
            setLoaded(true);
        }).catch(() => live && setLoadFailed(true));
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
    // A failed load says so instead of silently dropping the whole block.
    if (status === 'authenticated' && !loaded) return loadFailed ? <p role="alert" className={`${ui.card} text-[15px] text-color_text`}>{c.loadFailed}</p> : null;
    return (
        <section aria-labelledby="lp-follow" className={`${ui.card} space-y-5`}>
            <h2 id="lp-follow" className={ui.h2}>{c.followTitle}</h2>
            {status !== 'authenticated' ? (
                <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/launchpad/${round.id}`)}`} className={`${ui.primary} w-full`}>{c.signIn}</Link>
            ) : (
                <>
                    {adult ? (
                        <>
                            <fieldset>
                                <legend className="font-medium leading-snug text-color_text">{c.amountLabel}</legend>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {SUPPORT_AMOUNTS.map((n) => (
                                        <label key={n} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] font-medium tabular-nums has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-color_accent ${form.amountVnd === n ? 'border-transparent bg-sui-accent text-sui-accent-ink' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                                            <input type="radio" name="amount" className="sr-only" checked={form.amountVnd === n} onChange={() => setForm({ ...form, amountVnd: n })} />
                                            {n === 0 ? c.amountNone : vnd(n)}
                                        </label>
                                    ))}
                                </div>
                                <p className="mt-3 text-[15px] leading-relaxed text-color_text_sec">{c.amountNote}</p>
                            </fieldset>
                            <label className="flex min-h-11 items-center gap-3 text-color_text">
                                <input type="checkbox" className="h-5 w-5 accent-[var(--sui-band)] dark:accent-[var(--sui-accent)]" checked={form.wantsTest} onChange={(e) => setForm({ ...form, wantsTest: e.target.checked })} />
                                {c.wantsTest}
                            </label>
                        </>
                    ) : (
                        <p className="text-[15px] text-color_text_sec">{c.minorNote}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                        {(adult || !saved) && (
                            <button type="button" disabled={busy} onClick={() => void send('PUT')} className={ui.primary}>{saved ? c.save : c.follow}</button>
                        )}
                        {saved && <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-color_text"><Icon name="check" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />{c.following}</span>}
                        {saved && <button type="button" disabled={busy} onClick={() => void send('DELETE')} className={ui.quiet}>{c.unfollow}</button>}
                    </div>
                    {message && <p role="status" className="text-[15px] text-color_text">{message}</p>}
                </>
            )}
        </section>
    );
}
