'use client';

/**
 * Beside the holder's own passport (doc 138): show it outside (the site's share sheet and two pictures)
 * and post it in a group. Nothing is sent or posted before a tap. Who may do what is decided on the
 * server; this only says it: under 18, family groups only.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { passportPath, type MyPassport, type PassportGroup } from '@/src/lib/year-passport/window';
import { put, usePassportCopy } from './copy';

const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const card = 'rounded-lg border border-border_detail bg-color_sec p-4';
const primary = `inline-flex min-h-11 items-center justify-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 dark:text-background ${focus}`;
const secondary = `inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 ${focus}`;

type Shape = 'story' | 'square';

export function SharePanel({ data, identity }: { data: MyPassport; identity: ActiveIdentity }) {
    const { t } = useLanguage();
    const c = usePassportCopy();
    const year = data.passport.year;
    const [sheet, setSheet] = useState(false);
    const [picture, setPicture] = useState<{ shape: Shape; url: string } | null>(null);
    const [busy, setBusy] = useState<Shape | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => () => void (picture && URL.revokeObjectURL(picture.url)), [picture]);

    // The picture needs the player's headers, so it is fetched, not linked; made only when asked for.
    const draw = async (shape: Shape) => {
        setBusy(shape);
        setFailed(false);
        const res = await fetch(`/api/player/passport/${year}/card?shape=${shape}`, { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        if (res?.ok) setPicture({ shape, url: URL.createObjectURL(await res.blob()) });
        else setFailed(true);
        setBusy(null);
    };

    return (
        <div className="grid gap-4">
            <section aria-labelledby="passport-share" className={card}>
                <h2 id="passport-share" className="text-lg font-semibold text-color_text">{c.share.title}</h2>
                {data.publicBlock ? (
                    <>
                        <p className="mt-2 text-sm text-color_text">{c.block[data.publicBlock]}</p>
                        {data.publicBlock === 'sign_in' ? (
                            <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(passportPath(year))}`} className={`${primary} mt-3`}>{t('nav.signIn')}</Link>
                        ) : null}
                    </>
                ) : (
                    <>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <button type="button" className={primary} onClick={() => setSheet(true)}>{c.share.button}</button>
                            <button type="button" className={secondary} disabled={busy !== null} onClick={() => void draw('story')}>{busy === 'story' ? '…' : c.share.story}</button>
                            <button type="button" className={secondary} disabled={busy !== null} onClick={() => void draw('square')}>{busy === 'square' ? '…' : c.share.square}</button>
                        </div>
                        {failed ? <p role="alert" className="mt-2 text-sm text-color_text">{c.groups.failed}</p> : null}
                        {picture ? (
                            <div className="mt-3 flex items-end gap-3">
                                {/* eslint-disable-next-line @next/next/no-img-element -- a blob made for this player */}
                                <img src={picture.url} alt={put(c.share.alt, { year })} width={1080} height={picture.shape === 'story' ? 1920 : 1080} className={`h-auto rounded-lg border border-border_detail ${picture.shape === 'story' ? 'w-32' : 'w-44'}`} />
                                <a href={picture.url} download={`game9k-passport-${year}-${picture.shape}.png`} className={secondary}>{c.share.save}</a>
                            </div>
                        ) : null}
                        <p className="mt-3 text-xs text-color_text_sec">{data.name ? put(c.share.nameOn, { name: data.name }) : `${c.share.nameOff} ${c.share.nameHow}`}</p>
                    </>
                )}
            </section>
            {identity.kind === 'account' ? <Groups year={year} /> : null}
            {sheet ? (
                <ShareSheet
                    target={{ kind: 'PASSPORT', score: year, title: put(c.title, { year }), text: put(c.share.text, { year }) }}
                    surface="passport"
                    onClose={() => setSheet(false)}
                />
            ) : null}
        </div>
    );
}

function Groups({ year }: { year: number }) {
    const c = usePassportCopy();
    const [groups, setGroups] = useState<PassportGroup[] | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        const res = await fetch(`/api/player/passport/${year}/groups`, { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        if (res?.ok) setGroups(((await res.json()) as { groups: PassportGroup[] }).groups);
    }, [year]);
    useEffect(() => void load(), [load]);

    const call = async (g: PassportGroup) => {
        setBusy(g.id);
        setFailed(false);
        const res = await (g.postId
            ? fetch(`/api/friends/${g.id}/passports/${g.postId}`, { method: 'DELETE', credentials: 'same-origin' })
            : fetch(`/api/player/passport/${year}/groups`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ groupId: g.id }) })
        ).catch(() => null);
        setFailed(!res?.ok);
        await load();
        setBusy(null);
    };

    if (!groups) return null;
    return (
        <section aria-labelledby="passport-groups" className={card}>
            <h2 id="passport-groups" className="text-lg font-semibold text-color_text">{c.groups.title}</h2>
            <p className="mt-1 text-sm text-color_text_sec">{groups.length ? c.groups.rule : c.groups.none}</p>
            {groups.length ? (
                <ul className="mt-2 divide-y divide-border_detail">
                    {groups.map((g) => (
                        <li key={g.id} className="flex items-center gap-3 py-2.5">
                            <span className="min-w-0 flex-1">
                                <Link href={`${g.kind === 'FAMILY' ? '/family' : '/friends'}/${g.id}`} className="inline-flex min-h-6 max-w-full items-center font-medium text-color_text hover:underline">
                                    <span className="truncate">{g.name}</span>
                                </Link>
                                <span className="block text-xs text-color_text_sec">
                                    {g.kind === 'FAMILY' ? c.groups.family : c.groups.friends}
                                    {g.postId ? ` · ${c.groups.posted}` : g.canPost ? '' : ` · ${c.groups.familyOnly}`}
                                </span>
                            </span>
                            {g.postId || g.canPost ? (
                                <button type="button" className={g.postId ? secondary : primary} disabled={busy !== null} onClick={() => void call(g)}>
                                    {busy === g.id ? '…' : g.postId ? c.groups.remove : c.groups.post}
                                </button>
                            ) : null}
                        </li>
                    ))}
                </ul>
            ) : (
                <Link href="/family" className={`${secondary} mt-3`}>{c.groups.make}</Link>
            )}
            {failed ? <p role="alert" className="mt-2 text-sm text-color_text">{c.groups.failed}</p> : null}
        </section>
    );
}
