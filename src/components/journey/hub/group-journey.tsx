'use client';

/**
 * H1 · /friends/[id]/journey: a group ship's journey in full — the hub, the passport of ten stamps
 * with sharing, and the H3 moment. Members only; signed out → sign in, not a member → back.
 */

import Link from 'next/link';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { JOURNEY_MOTTO_KEY } from './copy';
import { JourneyPanel } from './journey-panel';
import { Passport } from './passport';
import { MomentHost } from './moment-host';
import { JourneyShare } from './journey-share';
import { useJourney } from './use-journey';
import dynamic from 'next/dynamic';

/** Tuần lễ Ba Vật Thể: Chíp's Fermi question, loaded only at the last stage. */
const FermiCard = dynamic(() => import('@/src/components/three-body/fermi-card').then((m) => m.FermiCard), { ssr: false });
import type { StampOut } from './model';

export function GroupJourney({ id }: { id: string }) {
    const { t } = useLanguage();
    const { status } = useSession();
    const { data, state, reload, markSeen } = useJourney({ kind: 'group', id });
    const [sharing, setSharing] = useState<StampOut | null>(null);
    const groupHref = data?.ship.family ? `/family/${id}` : `/friends/${id}`;

    if (status === 'loading') return null;
    if (status !== 'authenticated') {
        return (
            <div className="mx-auto max-w-2xl px-4 py-6">
                <div className="rounded-lg border border-border_detail bg-color_sec p-4 text-center">
                    <p className="text-color_text">{t('friends.signInText')}</p>
                    <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/friends/${id}/journey`)}`} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-color_reverse px-4 text-sm font-semibold text-color_main">
                        {t('nav.signIn')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 py-4 sm:py-6 lg:px-6">
            <Link href={groupHref} className="inline-flex min-h-11 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {data?.ship.name ?? t('friends.title')}
            </Link>
            <h1 className="min-w-0 break-words text-2xl font-bold text-color_text sm:text-3xl">{data?.ship.name ? t('j3.group.title', { name: data.ship.name }) : t('j3.hub.title')}</h1>
            <p className="mt-1 text-sm italic text-color_text_sec">“{t(JOURNEY_MOTTO_KEY)}”</p>

            {state === 'missing' ? (
                <div className="mt-4">
                    <EmptyNext text={t('friends.err.notMember')} href="/friends" cta={t('friends.title')} />
                </div>
            ) : null}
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
                    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
                        <JourneyPanel data={data} base={`/friends/${id}`} passportHref="#passport" />
                        <Passport data={data} onShare={setSharing} />
                    </div>
                    {/* Tuần lễ Ba Vật Thể · Chíp's Fermi question at the last stage (the Sun) and once the season is done. */}
                    {data.current === null || data.current === 10 ? <div className="mt-4"><FermiCard groupId={id} headingId="jr-fermi" /></div> : null}
                    <MomentHost data={data} base={`/friends/${id}`} markSeen={markSeen} />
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
