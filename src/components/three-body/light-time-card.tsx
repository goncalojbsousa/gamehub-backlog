'use client';

/**
 * Phòng thí nghiệm quỹ đạo · "Ánh sáng đi bao lâu": for each body of the journey, how long its light (or a
 * ship's radio signal) takes to reach the Earth today, from the true distance (NASA JPL elements).
 * Tapping a body counts the LIGHT step from 03 to 10/01/2027.
 */

import { useCopy } from './use-copy';
import { useEffect, useMemo, useState } from 'react';
import { STAGE_IDS, type StageId } from '@/src/lib/journey/stages';
import { lightSeconds } from '@/src/lib/astro/light-time';
import { StageDisc } from '@/src/components/journey/hub/stage-disc';
import { stageKey } from '@/src/components/journey/hub/journey-panel';
import { ChipLine } from '@/src/components/journey/solar/ui';
import { useLightText } from './light-text';
import { useTbFetch } from './use-tb';

export function LightTimeCard({ onStep, headingId = 'tb-light' }: { onStep?: () => void; headingId?: string }) {
    const t = useCopy();
    const { ready, call } = useTbFetch();
    const light = useLightText();
    const [now, setNow] = useState<Date | null>(null);
    const [picked, setPicked] = useState<StageId>('mars');
    const [sent, setSent] = useState(false);
    useEffect(() => setNow(new Date()), []);
    const bodies = STAGE_IDS.filter((id) => id !== 'earth');
    const secs = useMemo(() => (now ? Object.fromEntries(bodies.map((id) => [id, lightSeconds(id, now)])) : null), [now, bodies]);

    const pick = (id: StageId) => {
        setPicked(id);
        if (sent || !ready) return;
        setSent(true);
        call('/api/three-body/light', { method: 'POST', body: {} })
            .then(async (r) => {
                if (r.ok && ((await r.json()) as { step: boolean }).step) onStep?.();
            })
            .catch(() => undefined);
    };

    return (
        <section aria-labelledby={headingId} className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <h2 id={headingId} className="font-semibold text-color_text">
                <span aria-hidden>💡 </span>
                {t('tb.light.title')}
            </h2>
            <p className="mt-1 text-sm text-color_text_sec">{t('tb.light.lead')}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
                {bodies.map((id) => (
                    <li key={id}>
                        <button
                            type="button"
                            onClick={() => pick(id)}
                            aria-pressed={picked === id}
                            className={`flex min-h-12 w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left ${picked === id ? 'border-blue-500 bg-blue-500/10' : 'border-border_detail hover:bg-color_hover'}`}
                        >
                            <StageDisc id={id} className="h-7 w-7 flex-none" />
                            <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-color_text">{t(stageKey(id))}</span>
                                <span className="block text-xs tabular-nums text-color_text_sec">{secs ? light(secs[id]) : '…'}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            {secs ? (
                <p className="mt-3 text-sm text-color_text" aria-live="polite">
                    {t('tb.light.picked', { name: t(stageKey(picked)), time: light(secs[picked]) })}
                </p>
            ) : null}
            <p className="mt-1 text-xs text-color_text_sec">{t('tb.light.mars')}</p>
            <div className="mt-3">
                <ChipLine text={t('tb.chip.light')} />
            </div>
            <p className="mt-2 text-xs text-color_text_sec">{t('tb.light.source')}</p>
        </section>
    );
}
