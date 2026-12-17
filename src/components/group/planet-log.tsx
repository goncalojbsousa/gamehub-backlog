'use client';

/**
 * S1 · N11: the planet log, who changed what and when. Every member can read it; it loads
 * when opened. Nicknames only.
 */

import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { LogLine } from '@/src/lib/friends/planet';
import { themeLabel } from './planet-bits';

export function PlanetLog({ groupId }: { groupId: string }) {
    const { t, locale } = useLanguage();
    const [lines, setLines] = useState<LogLine[] | null>(null);
    const [failed, setFailed] = useState(false);

    const open = async () => {
        if (lines) return;
        setFailed(false);
        const res = await fetch(`/api/friends/${groupId}/planet/log`, { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        const data = res?.ok ? ((await res.json()) as { lines: LogLine[] }) : null;
        if (data) setLines(data.lines);
        else setFailed(true);
    };

    const say = (l: LogLine) => {
        const detail = l.action === 'THEME' ? themeLabel(l.detail, locale) : l.detail.replace(/,/g, ', ');
        return t(`s1.log.${l.action}` as TranslationKey, { detail });
    };

    return (
        <details
            className="group mt-4 rounded-lg border border-border_detail bg-color_sec p-4"
            onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) void open();
            }}
        >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-color_text [&::-webkit-details-marker]:hidden">
                {t('s1.logTitle')}
                <span aria-hidden className="font-normal text-color_text_sec transition-transform group-open:rotate-90">▸</span>
            </summary>
            {failed ? (
                <button type="button" className="mt-3 text-sm text-color_accent hover:underline" onClick={() => void open()}>
                    {t('s1.retry')}
                </button>
            ) : lines === null ? null : lines.length === 0 ? (
                <p className="mt-3 text-sm text-color_text_sec">{t('s1.logEmpty')}</p>
            ) : (
                <ol className="mt-3 space-y-2 text-sm">
                    {lines.map((l, i) => (
                        <li key={`${l.at}-${i}`} className="flex gap-3">
                            <time dateTime={l.at} className="w-24 flex-none text-xs text-color_text_sec">
                                {new Date(l.at).toLocaleString(locale, { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </time>
                            <span className="min-w-0 break-words text-color_text">
                                {l.nickname ? <b className="font-semibold">{l.nickname}</b> : null}
                                {l.nickname ? ' · ' : ''}
                                {say(l)}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </details>
    );
}
