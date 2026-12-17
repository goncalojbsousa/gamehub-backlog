'use client';

/**
 * S1 · N11: planet settings for the owner and up to two deputies. Loaded only for them.
 *  - theme: among the scenes the planet has unlocked;
 *  - greeting (friend groups): one line, 120 characters, read by visitors;
 *  - show on the 9K map (friend groups, off by default; a family group never shows);
 *  - deputies (owner only, two at most); new coordinates once in the first 24 hours (owner).
 * Every change goes in the planet log the whole group reads.
 */

import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { PlanetView } from '@/src/lib/friends/planet';
import type { GroupKind } from '@/src/lib/friends/rules';
import { GROUP_THEMES, planetImage } from '@/src/lib/planet/themes';
import { GREETING_MAX } from '@/src/lib/friends/planet-text';
import { themeLabel } from './planet-bits';
import { api, card, input, secondary, useFriendsError } from '@/src/app/friends/friends-shared';

interface Props {
    groupId: string;
    kind: GroupKind;
    owner: boolean;
    planet: PlanetView;
    busy: boolean;
    onChanged: () => Promise<void>;
    onMove: () => Promise<void>;
}

export default function PlanetSettings({ groupId, kind, owner, planet, busy, onChanged, onMove }: Props) {
    const { t, locale } = useLanguage();
    const errorText = useFriendsError();
    const [greeting, setGreeting] = useState(planet.greeting ?? '');
    const [working, setWorking] = useState(false);
    const [note, setNote] = useState<{ text: string; error: boolean } | null>(null);
    const family = kind === 'FAMILY';
    const off = busy || working;

    const send = async (url: string, method: string, body: object) => {
        setWorking(true);
        setNote(null);
        const r = await api(url, { method, body: JSON.stringify(body) });
        setWorking(false);
        setNote(r.ok ? { text: t('s1.saved'), error: false } : { text: errorText(r.data.code), error: true });
        await onChanged();
    };
    const patch = (body: object) => send(`/api/friends/${groupId}/planet`, 'PATCH', body);

    const deputies = planet.members?.filter((m) => m.role === 'DEPUTY').length ?? 0;

    return (
        // Folded by default (skill game9k-screen-space): owners open it now and then, everyone else scrolls past.
        <details aria-labelledby="pl-set" className={`${card} group mt-4`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                    <h2 id="pl-set" className="font-semibold text-color_text">{t('s1.setTitle')}</h2>
                    <span className="block text-xs text-color_text_sec">{t('s1.setWho')}</span>
                </span>
                <span aria-hidden className="text-color_text_sec transition-transform group-open:rotate-90">▸</span>
            </summary>

            <fieldset className="mt-4">
                <legend className="text-sm font-medium text-color_text">{t('s1.setTheme')}</legend>
                <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-8">
                    {planet.unlocked.map((id) => {
                        const active = id === planet.theme;
                        return (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={active}
                                disabled={off || active}
                                title={themeLabel(id, locale)}
                                onClick={() => void patch({ theme: id })}
                                className={`overflow-hidden rounded-lg border-2 bg-stone-900 ${active ? 'border-emerald-500' : 'border-transparent hover:border-border_detail'}`}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={planetImage(id, 600)} alt={themeLabel(id, locale)} width={72} height={72} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                            </button>
                        );
                    })}
                </div>
                <p className="mt-2 text-xs text-color_text_sec">{t('s1.setThemeLocked', { open: planet.unlocked.length, all: GROUP_THEMES.length })}</p>
            </fieldset>

            {family ? null : (
                <>
                    <label htmlFor="pl-greet" className="mt-4 block text-sm font-medium text-color_text">{t('s1.setGreeting')}</label>
                    <div className="mt-1 flex gap-2">
                        <input
                            id="pl-greet"
                            className={`${input} flex-1`}
                            maxLength={GREETING_MAX}
                            value={greeting}
                            onChange={(e) => setGreeting(e.target.value.replace(/[\r\n]/g, ' '))}
                        />
                        <button type="button" className={secondary} disabled={off || greeting === (planet.greeting ?? '')} onClick={() => void patch({ greeting })}>
                            {t('age.save')}
                        </button>
                    </div>
                    <p className="mt-1 text-xs text-color_text_sec">{t('s1.setGreetingHint')}</p>

                    <label className="mt-4 flex items-start gap-3 text-sm text-color_text">
                        <input type="checkbox" className="mt-1" checked={planet.onMap} disabled={off} onChange={(e) => void patch({ onMap: e.target.checked })} />
                        <span>
                            <span className="block font-medium">{t('s1.setMap')}</span>
                            <span className="block text-xs text-color_text_sec">{t('s1.setMapHint')}</span>
                        </span>
                    </label>
                </>
            )}

            {owner && planet.members ? (
                <fieldset className="mt-4">
                    <legend className="text-sm font-medium text-color_text">{t('s1.setDeputies')}</legend>
                    <ul className="mt-2 divide-y divide-border_detail">
                        {planet.members
                            .filter((m) => m.role !== 'OWNER')
                            .map((m) => (
                                <li key={m.playerId} className="flex items-center justify-between gap-3 py-2 text-sm">
                                    <span className="min-w-0 truncate text-color_text">
                                        {m.nickname}
                                        {m.role === 'DEPUTY' ? <span className="ml-2 text-xs text-color_text_sec">{t('s1.deputy')}</span> : null}
                                    </span>
                                    <button
                                        type="button"
                                        className={`${secondary} flex-none`}
                                        disabled={off || (m.role !== 'DEPUTY' && deputies >= 2)}
                                        onClick={() => void send(`/api/friends/${groupId}/deputies`, 'PUT', { playerId: m.playerId, deputy: m.role !== 'DEPUTY' })}
                                    >
                                        {m.role === 'DEPUTY' ? t('s1.removeDeputy') : t('s1.makeDeputy')}
                                    </button>
                                </li>
                            ))}
                    </ul>
                </fieldset>
            ) : null}

            {owner && planet.canMove && planet.moveUntil ? (
                <div className="mt-4">
                    <button type="button" className={secondary} disabled={off} onClick={() => void onMove()}>
                        {t('s1.move')}
                    </button>
                    <p className="mt-1 text-xs text-color_text_sec">
                        {t('s1.moveHint', { time: new Date(planet.moveUntil).toLocaleString(locale, { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' }) })}
                    </p>
                </div>
            ) : null}

            {note ? (
                <p role={note.error ? 'alert' : 'status'} className={`mt-3 text-sm ${note.error ? 'text-red-600' : 'text-color_success'}`}>
                    {note.text}
                </p>
            ) : null}
        </details>
    );
}
