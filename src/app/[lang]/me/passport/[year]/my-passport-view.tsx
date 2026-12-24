'use client';

/** `/me/passport/[year]`: the holder's passport, with sharing beside it (doc 138). */

import { useCallback, useEffect, useState } from 'react';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { MyPassport } from '@/src/lib/year-passport/window';
import { PassportBook } from '@/src/components/year-passport/book';
import { put, usePassportCopy } from '@/src/components/year-passport/copy';
import { SharePanel } from '@/src/components/year-passport/share-panel';

type Load = { state: 'loading' | 'none' | 'soon' | 'error' } | { state: 'ok'; data: MyPassport };

export function MyPassportView({ year }: { year: number }) {
    const c = usePassportCopy();
    const identity = useOptionalPlayer()?.identity ?? null;
    const [load, setLoad] = useState<Load>({ state: 'loading' });

    const read = useCallback(async () => {
        if (!identity) return;
        if (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) return setLoad({ state: 'none' });
        setLoad({ state: 'loading' });
        const res = await fetch(`/api/player/passport/${year}`, { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        const body = await res?.json().catch(() => null);
        if (res?.ok && body) setLoad({ state: 'ok', data: body as MyPassport });
        else setLoad({ state: body?.code === 'passport.closed' ? 'soon' : 'error' });
    }, [identity, year]);
    useEffect(() => void read(), [read]);

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-3 sm:py-5 lg:px-6 2xl:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{put(c.title, { year })}</h1>
            <p className="mt-1 text-sm text-color_text_sec">{c.lead}</p>

            {load.state === 'loading' ? <div aria-hidden className="mx-auto mt-6 aspect-[5/7] w-[min(84%,21rem)] animate-pulse rounded-2xl bg-border_detail sm:w-[24rem]" /> : null}
            {load.state === 'soon' ? <EmptyNext text={put(c.soon, { year })} /> : null}
            {load.state === 'none' ? <EmptyNext text={c.none} /> : null}
            {load.state === 'error' ? (
                <div role="alert" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-color_text">
                    <p>{c.error}</p>
                    <button type="button" onClick={() => void read()} className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium hover:bg-color_hover">
                        {c.retry}
                    </button>
                </div>
            ) : null}

            {load.state === 'ok' && identity ? (
                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_24rem]">
                    <PassportBook passport={load.data.passport} name={load.data.name} />
                    <aside aria-label={c.share.title} className="min-w-0">
                        <SharePanel data={load.data} identity={identity} />
                        <p className="mt-3 text-xs text-color_text_sec">{c.keep}</p>
                    </aside>
                </div>
            ) : null}
        </div>
    );
}
