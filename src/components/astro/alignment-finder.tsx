'use client';

/**
 * A3 · "Tự tìm ngày thẳng hàng": the group moves time on the Solar System map (by day, then by
 * hour) to find when the planets of the challenge fit in the narrowest wedge seen from the Sun,
 * then sends that moment. "In line" = inside ALIGN_DEG (15°) of heliocentric longitude, no 3D
 * match asked. Right within ±1 day; free, every right group counts, the answer only after the
 * deadline. The range starts today (never around the answer), so the slider gives nothing away.
 */

import { useMemo, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { ALIGN_DEG, spreadAt } from '@/src/lib/astro/align';
import { STAGE_IDS } from '@/src/lib/journey/stages';
import type { PlanetId } from '@/src/lib/journey/ephemeris';
import { SolarMap2d } from '@/src/components/journey/solar/solar-map-2d';
import type { BodyId, BodyState } from '@/src/components/journey/solar/bodies';
import type { ChallengeView } from '@/src/lib/astro/server';
import { bodyLabel } from './labels';
import { vnText } from './countdown';

/** Trục XYZ tắt ở cảnh sự kiện: không chọn thiên thể. */
const noSelect = () => {};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const RANGE_DAYS = 150;

/** Midnight (Vietnam) of the day holding `t`, in UTC ms. */
const vnMidnight = (t: number) => Math.floor((t + 7 * HOUR) / DAY) * DAY - 7 * HOUR;

export function AlignmentFinder({ eventId, challenge, onSent }: { eventId: string; challenge: ChallengeView; onSent: () => void }) {
    const { t, locale } = useLanguage();
    const [start] = useState(() => vnMidnight(challenge.closed ? Date.parse(challenge.opensAt) : Date.now()));
    const [day, setDay] = useState(0);
    const [hour, setHour] = useState(12);
    const [groupId, setGroupId] = useState(challenge.guesses[0]?.groupId ?? '');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    const at = useMemo(() => new Date(start + day * DAY + hour * HOUR), [start, day, hour]);
    const spread = spreadAt(challenge.planets, at);
    const inLine = spread <= ALIGN_DEG;
    const states = useMemo(() => {
        const out = {} as Record<BodyId, BodyState>;
        for (const id of STAGE_IDS) out[id] = (challenge.planets as readonly string[]).includes(id) ? 'current' : 'locked';
        out.sun = 'home';
        return out;
    }, [challenge.planets]);
    const names = useMemo(() => {
        const out = {} as Record<BodyId, string>;
        for (const id of STAGE_IDS) out[id] = bodyLabel(t, id);
        return out;
    }, [t]);
    const planetsText = challenge.planets.map((p: PlanetId) => bodyLabel(t, p)).join(', ');
    const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });

    async function send() {
        if (!groupId) return;
        setBusy(true);
        setMsg(null);
        try {
            const res = await fetch('/api/astro/guess', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ eventId, groupId, guessAt: at.toISOString() }),
            });
            const code = res.ok ? null : ((await res.json().catch(() => ({}))) as { code?: string }).code;
            setMsg(res.ok ? t('astro.guess.sent') : code === 'astro.closed' ? t('astro.guess.closed') : res.status === 401 ? t('astro.guess.signIn') : t('astro.guess.error'));
            if (res.ok) onSent();
        } catch {
            setMsg(t('astro.guess.error'));
        } finally {
            setBusy(false);
        }
    }

    const btn = 'min-h-11 rounded-full border border-border_detail px-3 text-sm font-medium text-color_text hover:bg-color_hover';
    return (
        <section aria-labelledby="astro-challenge" className="rounded-2xl border border-violet-400/50 bg-violet-500/5 p-4">
            <h2 id="astro-challenge" className="text-lg font-bold text-color_text">
                <span aria-hidden>🎯 </span>
                {t('astro.challenge.title')}
            </h2>
            <p className="mt-1 text-sm text-color_text_sec">{t('astro.challenge.lead', { planets: planetsText, deg: ALIGN_DEG, hours: challenge.toleranceH })}</p>
            <p className="mt-1 text-sm font-medium text-color_text">{t('astro.challenge.deadline', { time: vnText(challenge.deadline, locale) })}</p>

            <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-start">
                <div className="relative mx-auto aspect-square w-full max-w-[22rem] overflow-hidden rounded-xl bg-slate-950">
                    <SolarMap2d at={at} orbitsAt={at} mode="easy" states={states} names={names} label={t('astro.challenge.mapLabel', { time: vnText(at.toISOString(), locale) })} axes={false} selected={null} onSelect={noSelect} />
                    <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">{t('j2.mode.easy')}</span>
                </div>
                <div className="min-w-0 space-y-3">
                    <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
                        <span className="font-semibold tabular-nums text-color_text">{vnText(at.toISOString(), locale)}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${inLine ? 'bg-emerald-600 text-white' : 'bg-color_hover text-color_text'}`} aria-live="polite">
                            {t('astro.challenge.spread', { deg: nf.format(spread) })}
                            {inLine ? ` · ${t('astro.challenge.inLine')}` : ''}
                        </span>
                    </p>
                    <label className="block text-sm">
                        <span className="font-medium text-color_text">{t('astro.challenge.day')}</span>
                        <input type="range" min={0} max={RANGE_DAYS} step={1} value={day} onChange={(e) => setDay(Number(e.target.value))} className="mt-1 h-11 w-full accent-violet-600" />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={btn} onClick={() => setDay((d) => Math.max(0, d - 1))}>
                            {t('astro.challenge.dayBack')}
                        </button>
                        <button type="button" className={btn} onClick={() => setDay((d) => Math.min(RANGE_DAYS, d + 1))}>
                            {t('astro.challenge.dayForward')}
                        </button>
                    </div>
                    <label className="block text-sm">
                        <span className="font-medium text-color_text">{t('astro.challenge.hour', { h: hour })}</span>
                        <input type="range" min={0} max={23} step={1} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="mt-1 h-11 w-full accent-violet-600" />
                    </label>

                    {challenge.closed ? null : challenge.guesses.length ? (
                        <div className="space-y-2">
                            {challenge.guesses.length > 1 ? (
                                <label className="block text-sm">
                                    <span className="font-medium text-color_text">{t('astro.guess.group')}</span>
                                    <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="mt-1 block min-h-11 w-full rounded-lg border border-border_detail bg-background px-3 text-base text-color_text">
                                        {challenge.guesses.map((g) => (
                                            <option key={g.groupId} value={g.groupId}>
                                                {g.groupName}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ) : null}
                            <button
                                type="button"
                                disabled={busy || !challenge.open || !groupId}
                                onClick={() => void send()}
                                className="flex min-h-12 w-full items-center justify-center rounded-full bg-violet-600 px-5 text-base font-bold text-white hover:bg-violet-700 disabled:opacity-60"
                            >
                                {t('astro.guess.send', { time: vnText(at.toISOString(), locale) })}
                            </button>
                            {msg ? <p role="status" className="text-sm text-color_text">{msg}</p> : null}
                        </div>
                    ) : (
                        <p className="text-sm text-color_text_sec">
                            {t('astro.guess.needGroup')}{' '}
                            <Link href="/friends" className="font-semibold text-color_accent hover:underline">
                                {t('astro.guess.toGroups')}
                            </Link>
                        </p>
                    )}

                    {challenge.guesses.some((g) => g.guessAt) ? (
                        <ul className="space-y-1 text-sm">
                            {challenge.guesses
                                .filter((g) => g.guessAt)
                                .map((g) => (
                                    <li key={g.groupId} className="text-color_text">
                                        {t('astro.guess.mine', { group: g.groupName, time: vnText(g.guessAt!, locale) })}
                                        {g.right === true ? <b className="ml-1 text-emerald-600">✓ {t('astro.guess.right')}</b> : g.right === false ? <span className="ml-1 text-color_text_sec">· {t('astro.guess.notRight')}</span> : null}
                                    </li>
                                ))}
                        </ul>
                    ) : null}
                    {challenge.answerAt ? (
                        <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-color_text">
                            {t('astro.challenge.answer', { time: vnText(challenge.answerAt, locale), deg: nf.format(challenge.answerSpread ?? 0) })}
                        </p>
                    ) : (
                        <p className="text-xs text-color_text_sec">{t('astro.challenge.secret')}</p>
                    )}
                </div>
            </div>
        </section>
    );
}
