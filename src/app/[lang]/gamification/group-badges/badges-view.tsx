'use client';

/**
 * S7 · Group badges (doc 20 §3). `GroupBadgesView` draws a list it is given
 * (public profile, server-read); `MyGroupBadges` loads the signed-in
 * player's own once, for /gamification. Nothing is drawn when there is none.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { GroupBadgeItem } from './data';

export function GroupBadgesView({ items, className = '' }: { items: GroupBadgeItem[]; className?: string }) {
    const { t } = useLanguage();
    if (items.length === 0) return null;
    return (
        <section aria-labelledby="group-badges" className={`rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6 ${className}`}>
            <h2 id="group-badges" className="text-lg font-semibold text-color_text">{t('s7.badges.title')}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
                {items.map((b) => (
                    <li
                        key={b.kind === 'story' ? b.badge : `planet-${b.level}-${b.name ?? ''}`}
                        className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-border_detail bg-color_main px-3 py-1.5 text-sm text-color_text"
                    >
                        <span aria-hidden>{b.kind === 'story' ? '🏮' : '🪐'}</span>
                        <span className="min-w-0 break-words">
                            {b.kind === 'story'
                                ? t(b.key)
                                : b.name
                                  ? t('s7.badges.planet', { name: b.name, level: b.level })
                                  : t('s7.badges.planetPublic', { level: b.level })}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function MyGroupBadges() {
    const [items, setItems] = useState<GroupBadgeItem[]>([]);
    useEffect(() => {
        let live = true;
        fetch('/gamification/group-badges', { credentials: 'same-origin' })
            .then((r) => (r.ok ? r.json() : { badges: [] }))
            .then((d: { badges?: GroupBadgeItem[] }) => {
                if (live && Array.isArray(d.badges)) setItems(d.badges);
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, []);
    return <GroupBadgesView items={items} />;
}
