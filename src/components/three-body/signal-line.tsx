'use client';

/**
 * Phòng thí nghiệm quỹ đạo · "Ánh sáng đi bao lâu" on the journey: light from the body of the ship's
 * stage takes this long to reach the Earth today (true distance, NASA JPL elements). Worked out
 * after the page has loaded, from the device clock.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { StageId } from '@/src/lib/journey/stages';
import { lightSeconds } from '@/src/lib/astro/light-time';
import { stageKey } from '@/src/components/journey/hub/journey-panel';
import { useLightText } from './light-text';

function useSeconds(id: StageId): number | null {
    const [s, setS] = useState<number | null>(null);
    useEffect(() => setS(lightSeconds(id, new Date())), [id]);
    return s;
}

/** "Nhóm bạn đang ở Sao Hỏa: ánh sáng từ đó mất 6 phút 47 giây mới tới Trái Đất." */
export function SignalLine({ id, group }: { id: StageId; group: boolean }) {
    const { t } = useLanguage();
    const light = useLightText();
    const s = useSeconds(id);
    const text = id === 'earth' ? t(group ? 'tb.signal.earthGroup' : 'tb.signal.earthSolo') : s === null ? '' : t(group ? 'tb.signal.group' : 'tb.signal.solo', { stage: t(stageKey(id)), time: light(s) });
    return (
        <p className="mt-2 min-h-5 text-xs text-color_text_sec">
            <span aria-hidden>📡 </span>
            {text}
        </p>
    );
}

/** The light time alone, for a stamp box of the passport. */
export function LightShort({ id }: { id: StageId }) {
    const { t } = useLanguage();
    const light = useLightText();
    const s = useSeconds(id);
    if (id === 'earth') return null;
    return (
        <span className="text-[10px] tabular-nums text-color_text_sec" title={t('tb.light.title')}>
            💡 {s === null ? '…' : light(s)}
        </span>
    );
}
