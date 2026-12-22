'use client';

/**
 * S4 · Khu "Chuyên môn" (X1–X4): one workspace for /admin/expert (ADMIN) and
 * /expert (tiến sĩ). The server decides what each person may do; the buttons
 * here only follow what it reports.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { Overview } from '@/src/lib/expert/types';
import { call, errorKey, Notice } from './ui';
import { BriefPanel } from './brief-panel';
import { GatesPanel } from './gates-panel';
import { VerifyPanel } from './verify-panel';
import { KnowledgePanel } from './knowledge-panel';
import { SoftLaunchPanel } from './soft-launch-panel';
import { ExpertsPanel } from './experts-panel';

type View = 'brief' | 'gates' | 'verify' | 'knowledge' | 'soft' | 'experts';
const VIEWS: { id: View; key: TranslationKey; admin?: boolean }[] = [
    { id: 'brief', key: 'xp.view.brief' },
    { id: 'gates', key: 'xp.view.gates' },
    { id: 'verify', key: 'xp.view.verify' },
    { id: 'knowledge', key: 'xp.view.knowledge' },
    { id: 'soft', key: 'xp.view.soft' },
    { id: 'experts', key: 'xp.view.experts', admin: true },
];

export function ExpertWorkspace({ initialView = 'verify' }: { initialView?: View }) {
    const { t } = useLanguage();
    const [data, setData] = useState<Overview | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<View>(initialView);
    const [briefId, setBriefId] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await call<Overview>('/api/admin/expert');
        if (r.ok) {
            setData(r.data);
            setError(null);
        } else setError(t(errorKey(r.error)));
    }, [t]);

    useEffect(() => {
        void load();
    }, [load]);

    if (!data) {
        return error ? <Notice text={error} /> : <div className="h-40 animate-pulse rounded-xl bg-color_hover" aria-busy="true" />;
    }
    const role = data.viewer.expert
        ? t('xp.role.expert', { tier: data.viewer.expert.tier, field: data.viewer.expert.field })
        : t('xp.role.admin');

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-color_text_sec">{role}</p>
                {data.pendingChanges > 0 && data.viewer.isAdmin && <p className="text-sm font-medium text-amber-700 dark:text-amber-300">{t('xp.pendingChanges', { n: data.pendingChanges })}</p>}
            </div>
            <div role="tablist" aria-label={t('xp.title')} className="flex gap-2 overflow-x-auto pb-1">
                {VIEWS.filter((v) => !v.admin || data.viewer.isAdmin).map((v) => (
                    <button
                        key={v.id}
                        role="tab"
                        aria-selected={view === v.id}
                        onClick={() => setView(v.id)}
                        className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${view === v.id ? 'border-color_text bg-color_text text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                    >
                        {t(v.key)}
                    </button>
                ))}
            </div>
            <Notice text={error} />
            {view === 'brief' && <BriefPanel data={data} reload={load} selected={briefId} select={setBriefId} />}
            {view === 'gates' && <GatesPanel data={data} reload={load} briefId={briefId} selectBrief={setBriefId} />}
            {view === 'verify' && <VerifyPanel data={data} reload={load} />}
            {view === 'knowledge' && <KnowledgePanel data={data} />}
            {view === 'soft' && <SoftLaunchPanel data={data} reload={load} />}
            {view === 'experts' && data.viewer.isAdmin && <ExpertsPanel data={data} reload={load} />}
        </div>
    );
}
