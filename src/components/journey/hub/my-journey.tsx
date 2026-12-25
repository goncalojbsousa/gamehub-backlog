'use client';

/**
 * H1 · /journey: the ship of one player (tài liệu 23, mục 0: "Chơi lượt đầu là có tàu một người,
 * không cần tài khoản"). The hub, the passport, the H3 moment, and the group ships the player is
 * on. Laptop: hub and passport side by side; phone: one column, hub first.
 */

import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { JOURNEY_MOTTO_KEY } from './copy';
import { JourneyPanel } from './journey-panel';
import { Passport } from './passport';
import { MomentHost } from './moment-host';
import { JourneyShare } from './journey-share';
import { useJourney } from './use-journey';
import { ExoSkyJourneyCard } from '@/src/components/exo-sky/journey-card';
import type { StampOut } from './model';

const PassportInvite = dynamic(() => import('@/src/components/year-passport/invite'), { ssr: false });

interface ApiGroup {
    id: string;
    name: string;
    kind: string;
    members: number;
}

export function MyJourney() {
    const { t } = useLanguage();
    const { isAuthenticated } = useUser();
    const { data, state, reload, markSeen } = useJourney({ kind: 'me' });
    const [sharing, setSharing] = useState<StampOut | null>(null);
    const [groups, setGroups] = useState<ApiGroup[] | null>(null);

    // The passport is drawn after the data arrives, so the browser's own jump to #passport finds nothing.
    const ready = data !== null;
    useEffect(() => {
        if (ready && window.location.hash === '#passport') document.getElementById('passport')?.scrollIntoView();
    }, [ready]);

    useEffect(() => {
        if (!isAuthenticated) return setGroups(null);
        let off = false;
        void fetch('/api/friends', { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((b: { groups?: ApiGroup[] } | null) => !off && setGroups(b?.groups ?? []))
            .catch(() => undefined);
        return () => {
            off = true;
        };
    }, [isAuthenticated]);

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 py-4 sm:py-6 lg:px-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('j3.me.title')}</h1>
            <p className="mt-1 text-sm italic text-color_text_sec">“{t(JOURNEY_MOTTO_KEY)}”</p>
            <PassportInvite className="mt-3" />

            {state === 'error' ? (
                <div className="mt-4 rounded-lg border border-border_detail bg-color_sec p-4">
                    <p className="text-color_text">{t('j3.err.load')}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={() => void reload()} className="min-h-11 rounded-full border border-border_detail px-4 text-sm font-semibold text-color_text hover:bg-color_hover">
                            {t('j3.err.retry')}
                        </button>
                        <Link href="/daily" className="inline-flex min-h-11 items-center rounded-full bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
                            {t('j3.hub.play')}
                        </Link>
                    </div>
                </div>
            ) : null}

            {data ? (
                <>
                    {data.xp === 0 && data.done === 0 ? <p className="mt-3 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-color_text">{t('j3.me.firstStep')}</p> : null}
                    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
                        <JourneyPanel data={data} base="" passportHref="#passport" />
                        <div className="grid min-w-0 gap-4">
                            <Passport data={data} onShare={data.ship.kind === 'PLAYER' && data.stamps.length ? setSharing : undefined} />
                            <ExoSkyJourneyCard />
                            <section aria-labelledby="jr-groups" className="rounded-lg border border-border_detail bg-color_sec p-4">
                                <h2 id="jr-groups" className="font-semibold text-color_text">{t('j3.me.groups')}</h2>
                                {groups && groups.length ? (
                                    <ul className="mt-2 divide-y divide-border_detail">
                                        {groups.map((g) => (
                                            <li key={g.id}>
                                                <Link href={`/friends/${g.id}/journey`} prefetch={false} className="flex min-h-12 items-center justify-between gap-3 py-2 text-color_text hover:text-color_accent">
                                                    <span className="min-w-0 truncate font-medium">{g.name}</span>
                                                    <span className="flex-none text-xs text-color_text_sec">
                                                        {t(g.kind === 'FAMILY' ? 'j3.me.family' : 'j3.me.friends', { n: g.members })} →
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <EmptyNext text={t('j3.me.groupsNone')} href="/friends" cta={t('j3.me.groupsCta')} />
                                )}
                            </section>
                        </div>
                    </div>
                    <MomentHost data={data} base="" markSeen={markSeen} />
                    {sharing ? <JourneyShare ship={data.ship} stamp={sharing} onClose={() => setSharing(null)} /> : null}
                </>
            ) : state === 'loading' ? (
                <div aria-busy="true" className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="h-96 animate-pulse rounded-lg bg-color_sec motion-reduce:animate-none" />
                    <div className="h-72 animate-pulse rounded-lg bg-color_sec motion-reduce:animate-none" />
                </div>
            ) : null}
        </div>
    );
}
