'use client';

/**
 * C3 · `/friends` and `/family`: my groups of that kind, create one, join with a
 * code (`?code=` from a QR; a code opens its group whatever the page).
 * Sign-in required. Up to 5 groups each; a group holds up to 50 people.
 */

import Link from '@/src/components/locale-link';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { GroupSummary } from '@/src/lib/friends/server';
import type { PlanetSummary } from '@/src/lib/friends/planet';
import type { GroupKind } from '@/src/lib/friends/rules';
import { planetImage } from '@/src/lib/planet/themes';
import { GoalBar, PlaceChips, SignLine } from '@/src/components/group/planet-bits';
import { BASE, SignInNeeded, TITLE, api, card, input, primary, secondary, useFriendsError } from './friends-shared';

const NICK_KEY = 'game9k.friendNickname';

/** S1 · N2: each group comes with its planet (level, coordinates, this week's shared goal). */
type ListedGroup = GroupSummary & { planet: PlanetSummary | null };
type Heading = 'h1' | 'h2' | 'h3';

/**
 * The sign-in gate a guest sees. Also the view's Suspense fallback (hidden), so the server HTML
 * already holds its height and the footer stays put while the view hydrates (CLS, L7).
 */
export function FriendsGate({ kind = 'FRIENDS', next, hidden = false, heading: H = 'h1' }: { kind?: GroupKind; next?: string; hidden?: boolean; heading?: Heading }) {
    const { t } = useLanguage();
    const family = kind === 'FAMILY';
    return (
        <div className={`container mx-auto max-w-2xl px-4 py-6${hidden ? ' invisible' : ''}`} aria-hidden={hidden || undefined}>
            <H className="text-2xl font-bold text-color_text sm:text-3xl">{t(TITLE[kind])}</H>
            <p className="mt-2 text-color_text_sec">{t(family ? 'family.subtitle' : 'friends.subtitle')}</p>
            <SignInNeeded next={next ?? BASE[kind]} family={family} />
        </div>
    );
}

/** `heading`: h2 where the page has its own h1 above (/family, the Family & Kids hub). */
export function FriendsView({ kind = 'FRIENDS', heading = 'h1' }: { kind?: GroupKind; heading?: Heading }) {
    return (
        <Suspense fallback={<FriendsGate kind={kind} heading={heading} hidden />}>
            <Friends kind={kind} heading={heading} />
        </Suspense>
    );
}

function Friends({ kind, heading: H }: { kind: GroupKind; heading: Heading }) {
    const { t, locale } = useLanguage();
    const { status } = useSession();
    const family = kind === 'FAMILY';
    const router = useRouter();
    const search = useSearchParams();
    const errorText = useFriendsError();
    const [groups, setGroups] = useState<ListedGroup[] | null>(null);
    const [nickname, setNickname] = useState('');
    const [name, setName] = useState('');
    const [code, setCode] = useState(search.get('code') ?? '');
    // A1: an old invite QR may still carry "?at=x,y,z" (random coordinates): ignored, never shown.
    const [preview, setPreview] = useState<{ name: string; members: number; full: boolean } | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        setNickname(localStorage.getItem(NICK_KEY) ?? '');
    }, []);

    const load = useCallback(async () => {
        const r = await api<{ groups: ListedGroup[] }>('/api/friends');
        if (r.ok) setGroups(r.data.groups);
    }, []);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    // A code from a QR or a typed one: show which group it opens.
    useEffect(() => {
        const clean = code.toUpperCase().replace(/[\s-]/g, '');
        if (status !== 'authenticated' || clean.length !== 8) {
            setPreview(null);
            return;
        }
        let live = true;
        void api<{ group: { name: string; members: number; full: boolean } | null }>(`/api/friends/join?code=${clean}`).then((r) => {
            if (live) setPreview(r.ok ? r.data.group : null);
        });
        return () => {
            live = false;
        };
    }, [code, status]);

    // While the session loads, lay out the guest view unseen: most visitors are guests, and the
    // footer no longer jumps down when the page appears (CLS, L7).
    if (status !== 'authenticated') {
        const next = search.get('code') ? `${BASE[kind]}?code=${search.get('code')}` : BASE[kind];
        return <FriendsGate kind={kind} next={next} heading={H} hidden={status === 'loading'} />;
    }

    const remember = () => localStorage.setItem(NICK_KEY, nickname.trim());

    const create = async () => {
        setBusy(true);
        setMessage(null);
        const r = await api<GroupSummary>('/api/friends', { method: 'POST', body: JSON.stringify({ name, nickname, kind }) });
        setBusy(false);
        if (!r.ok) return setMessage(errorText(r.data.code));
        remember();
        router.push(`${BASE[kind]}/${r.data.id}?born=1`);
    };

    const join = async () => {
        setBusy(true);
        setMessage(null);
        const r = await api<{ groupId: string; kind: GroupKind }>('/api/friends/join', { method: 'POST', body: JSON.stringify({ code, nickname }) });
        setBusy(false);
        if (!r.ok) return setMessage(errorText(r.data.code));
        remember();
        router.push(`${BASE[r.data.kind]}/${r.data.groupId}`);
    };

    const full = groups !== null && groups.length >= 5;
    const mine = groups?.filter((g) => g.kind === kind) ?? null;

    return (
        <div className="container mx-auto max-w-2xl px-4 py-6 lg:max-w-5xl">
            <H className="text-2xl font-bold text-color_text sm:text-3xl">{t(TITLE[kind])}</H>
            <p className="mt-2 text-color_text_sec">{t(family ? 'family.subtitle' : 'friends.subtitle')}</p>
            <p className="mt-1 text-sm text-color_text_sec">{t('s1.listHint')}</p>
            {!family ? (
                <Link href="/universe" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-color_accent hover:underline">
                    <span aria-hidden>🌌</span> {t('universe.title')}
                </Link>
            ) : null}

            {mine && mine.length > 0 ? (
                <>
                    <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('s1.yourGroups', { n: groups?.length ?? 0, max: 5 })}</p>
                    <ul className="mt-2 grid gap-3 lg:grid-cols-2">
                        {mine.map((g) => (
                            <li key={g.id}>
                                <Link href={`${BASE[kind]}/${g.id}`} className={`${card} block hover:bg-color_hover`}>
                                    <span className="flex items-start gap-3">
                                        {g.planet ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={planetImage(g.planet.theme, 600)} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 flex-none rounded-xl bg-terra-night object-cover ring-1 ring-terra-line-strong" />
                                        ) : null}
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-2">
                                                <span className="truncate font-semibold text-color_text">{g.name}</span>
                                                <span aria-hidden className="ml-auto text-color_text_sec">›</span>
                                            </span>
                                            {g.planet?.place ? <PlaceChips place={g.planet.place} className="mt-1" /> : null}
                                            {g.planet?.sign ? <SignLine sign={g.planet.sign} className="mt-1 block" /> : null}
                                            <span className="mt-1 block text-sm text-color_text_sec">
                                                {t('friends.members', { n: g.members })} · {g.nickname}
                                                {g.sharePaused ? ` · ${t('friends.paused')}` : ''}
                                            </span>
                                        </span>
                                    </span>
                                    {g.planet ? (
                                        <span className="mt-3 block">
                                            <span className="flex items-baseline justify-between gap-2 text-xs">
                                                <span className="text-color_text_sec">{t('s1.weekGoal')}</span>
                                                <span className="font-semibold text-color_text">
                                                    {g.planet.week.reached
                                                        ? t('s1.weekReached')
                                                        : t('s1.weekXp', { xp: g.planet.week.xp.toLocaleString(locale), goal: g.planet.week.goal.toLocaleString(locale) })}
                                                </span>
                                            </span>
                                            <GoalBar xp={g.planet.week.xp} goal={g.planet.week.goal} label={t('s1.weekGoal')} className="mt-1" />
                                        </span>
                                    ) : null}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            ) : mine ? (
                <p className="mt-6 text-color_text_sec">{t(family ? 'family.empty' : 'friends.empty')}</p>
            ) : null}

            <div className={`${card} mt-6`}>
                <label htmlFor="fr-nick" className="block text-sm font-medium text-color_text">{t('friends.nickname')}</label>
                <input id="fr-nick" data-clarity-mask="true" className={`${input} mt-2`} maxLength={24} value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder={t('friends.nicknameHint')} />
                <p className="mt-2 text-xs text-color_text_sec">{t('friends.privacy')}</p>
            </div>

            {/* On a laptop, joining and creating sit side by side instead of a long strip down the middle. */}
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            <section aria-labelledby="fr-join" className={card}>
                <h2 id="fr-join" className="font-semibold text-color_text">{t('friends.joinTitle')}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    <input
                        data-clarity-mask="true"
                        aria-label={t('friends.code')}
                        className={`${input} flex-1 font-mono uppercase tracking-widest`}
                        maxLength={10}
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="ABCD2345"
                    />
                    <button type="button" className={primary} disabled={busy || !nickname.trim() || !preview || preview.full} onClick={() => void join()}>
                        {t('friends.join')}
                    </button>
                </div>
                {preview ? (
                    <p className="mt-2 text-sm text-color_text_sec">
                        {preview.full ? t('friends.err.full') : t('friends.previewLine', { name: preview.name, n: preview.members })}
                    </p>
                ) : code.replace(/[\s-]/g, '').length === 8 ? (
                    <p className="mt-2 text-sm text-color_text_sec">{t('friends.err.invite')}</p>
                ) : null}
            </section>

            <section aria-labelledby="fr-create" className={card}>
                <h2 id="fr-create" className="font-semibold text-color_text">{t('friends.createTitle')}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    <input data-clarity-mask="true" aria-label={t('friends.groupName')} className={`${input} flex-1`} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder={t(family ? 'family.groupNameHint' : 'friends.groupNameHint')} />
                    <button type="button" className={secondary} disabled={busy || full || !name.trim() || !nickname.trim()} onClick={() => void create()}>
                        {t('friends.create')}
                    </button>
                </div>
                {full ? <p className="mt-2 text-sm text-color_text_sec">{t('friends.err.tooMany')}</p> : <p className="mt-2 text-xs text-color_text_sec">🌍 {t('j4.friends.newEarth')}</p>}
            </section>
            </div>

            {family ? (
                <p className="mt-4 text-sm text-color_text_sec">
                    {t('family.limitNote')}{' '}
                    <Link href="/me/time" className="font-medium text-color_accent hover:underline">{t('family.limitLink')}</Link>
                </p>
            ) : null}

            {message ? <p role="alert" className="mt-4 text-sm text-red-600">{message}</p> : null}
        </div>
    );
}
