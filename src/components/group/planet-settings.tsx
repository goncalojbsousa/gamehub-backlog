'use client';

/**
 * S1 · N11: planet settings for the owner and up to two deputies. Loaded only for them.
 * J4 (H6) took out the theme ("Giao diện") and the coordinates ("Toạ độ"): every group's
 * planet is the Earth. What is left:
 *  - greeting (friend groups): one line, 120 characters, read by visitors;
 *  - show on the 9K map (friend groups, off by default; a family group never shows);
 *  - deputies (owner only, two at most);
 *  - taking a member out of the group (owner only, asked again before it happens; V-18).
 * Every change goes in the planet log the whole group reads.
 */

import { useCallback, useState } from 'react';
import { ConfirmDialog } from '@/src/components/confirm-dialog';
import { useLanguage } from '@/src/context/languageContext';
import type { PlanetView } from '@/src/lib/friends/planet';
import type { GroupKind } from '@/src/lib/friends/rules';
import { GREETING_MAX } from '@/src/lib/friends/planet-text';
import { api, card, input, secondary, useFriendsError } from '@/src/app/[lang]/friends/friends-shared';

interface Props {
    groupId: string;
    kind: GroupKind;
    owner: boolean;
    planet: PlanetView;
    busy: boolean;
    onChanged: () => Promise<void>;
}

export default function PlanetSettings({ groupId, kind, owner, planet, busy, onChanged }: Props) {
    const { t } = useLanguage();
    const errorText = useFriendsError();
    const [greeting, setGreeting] = useState(planet.greeting ?? '');
    const [working, setWorking] = useState(false);
    const [note, setNote] = useState<{ text: string; error: boolean } | null>(null);
    const [leaving, setLeaving] = useState<{ playerId: string; nickname: string } | null>(null);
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

    const keep = useCallback(() => setLeaving(null), []);
    const remove = async (m: { playerId: string; nickname: string }) => {
        setWorking(true);
        setNote(null);
        const r = await api(`/api/friends/${groupId}/members/${m.playerId}`, { method: 'DELETE' });
        setWorking(false);
        setLeaving(null);
        setNote(r.ok ? { text: t('friends.remove.done', { name: m.nickname }), error: false } : { text: errorText(r.data.code), error: true });
        await onChanged();
    };

    const others = planet.members?.filter((m) => m.role !== 'OWNER') ?? [];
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

            {family ? <p className="mt-3 text-xs text-color_text_sec">{t('j4.settings.family')}</p> : null}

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

            {owner && others.length ? (
                <fieldset className="mt-4">
                    <legend className="text-sm font-medium text-color_text">{t('friends.remove.title')}</legend>
                    <p className="mt-1 text-xs text-color_text_sec">{t('friends.remove.hint')}</p>
                    <ul className="mt-2 divide-y divide-border_detail">
                        {others.map((m) => (
                            <li key={m.playerId} className="flex items-center justify-between gap-3 py-2 text-sm">
                                <span data-clarity-mask="true" className="min-w-0 truncate text-color_text">{m.nickname}</span>
                                <button
                                    type="button"
                                    className={`${secondary} flex-none text-red-600 dark:text-red-400`}
                                    aria-label={t('friends.remove.aria', { name: m.nickname })}
                                    disabled={off}
                                    onClick={() => setLeaving(m)}
                                >
                                    {t('friends.remove.button')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </fieldset>
            ) : null}
            <ConfirmDialog
                open={leaving !== null}
                title={t('friends.remove.ask', { name: leaving?.nickname ?? '' })}
                message={t('friends.remove.text', { name: leaving?.nickname ?? '' })}
                confirmLabel={t('friends.remove.button')}
                destructive
                isBusy={working}
                onCancel={keep}
                onConfirm={() => leaving && void remove(leaving)}
            />

            {note ? (
                <p role={note.error ? 'alert' : 'status'} className={`mt-3 text-sm ${note.error ? 'text-red-600' : 'text-color_success'}`}>
                    {note.text}
                </p>
            ) : null}
        </details>
    );
}
