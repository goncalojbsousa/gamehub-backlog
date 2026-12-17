'use client';

/**
 * Tuần lễ Ba Vật Thể · Chíp hỏi: "Vũ trụ rộng thế, sao chưa ai gọi mình?" (nghịch lý Fermi).
 * An open question: the player answers in their own words, alone or inside one of their groups.
 * No right or wrong, no score. Only the author and that group's members ever read an answer.
 * After answering, four short scientific ideas to read, told the hopeful way.
 */

import { useCopy, type CopyKey } from './use-copy';
import { useEffect, useState } from 'react';
import { FERMI_IDEAS, FERMI_MAX, cleanAnswer } from '@/src/lib/astro/fermi';
import type { FermiView } from '@/src/lib/astro/three-body-server';
import { ChipAvatar } from '@/src/components/story/chip-avatar';
import { useTbFetch } from './use-tb';

interface Group {
    id: string;
    name: string;
}

export function FermiCard({ groupId, groups, onStep, headingId = 'tb-fermi', id }: { groupId?: string; groups?: Group[]; onStep?: () => void; headingId?: string; id?: string }) {
    const t = useCopy();
    const { ready, call } = useTbFetch();
    const [where, setWhere] = useState<string>(groupId ?? '');
    const [view, setView] = useState<FermiView | null>(null);
    const [text, setText] = useState('');
    const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error' | 'empty' | 'signin'>('idle');
    const [ideas, setIdeas] = useState(false);

    useEffect(() => {
        if (!ready) return;
        let live = true;
        call(`/api/three-body/fermi${where ? `?groupId=${where}` : ''}`)
            .then(async (r) => {
                if (!live) return;
                if (r.status === 401) return setState('signin');
                if (!r.ok) return setView({ mine: null, group: [] });
                const v = (await r.json()) as FermiView;
                setView(v);
                setText(v.mine ?? '');
                if (v.mine) setIdeas(true);
            })
            .catch(() => live && setView({ mine: null, group: [] }));
        return () => {
            live = false;
        };
    }, [ready, call, where]);

    const save = () => {
        if (!cleanAnswer(text)) return setState('empty');
        setState('saving');
        call('/api/three-body/fermi', { method: 'POST', body: { text, ...(where ? { groupId: where } : {}) } })
            .then(async (r) => {
                if (r.status === 401) return setState('signin');
                if (!r.ok) return setState('error');
                const out = (await r.json()) as { body: string; step: boolean };
                setText(out.body);
                setState('saved');
                setIdeas(true);
                if (out.step) onStep?.();
                setView((v) => (v ? { mine: out.body, group: where ? [{ nickname: null, body: out.body, mine: true, updatedAt: new Date().toISOString() }, ...v.group.filter((g) => !g.mine)] : [] } : v));
            })
            .catch(() => setState('error'));
    };

    return (
        <section id={id} aria-labelledby={headingId} className="scroll-mt-24 rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex items-start gap-3">
                <ChipAvatar size={44} label={t('j2.chip')} />
                <div className="min-w-0">
                    <h2 id={headingId} className="text-lg font-bold text-color_text">
                        {t('tb.fermi.question')}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t('tb.fermi.lead')}</p>
                </div>
            </div>

            {groups && groups.length && !groupId ? (
                <label className="mt-3 flex min-h-11 flex-wrap items-center gap-2 text-sm text-color_text">
                    <span className="text-color_text_sec">{t('tb.fermi.where')}</span>
                    <select value={where} onChange={(e) => setWhere(e.target.value)} className="h-11 max-w-full rounded-lg border border-border_detail bg-color_sec px-2 text-base text-color_text">
                        <option value="">{t('tb.fermi.alone')}</option>
                        {groups.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.name}
                            </option>
                        ))}
                    </select>
                </label>
            ) : null}

            <label htmlFor={`${headingId}-text`} className="sr-only">
                {t('tb.fermi.question')}
            </label>
            <textarea
                id={`${headingId}-text`}
                value={text}
                maxLength={FERMI_MAX}
                rows={3}
                onChange={(e) => {
                    setText(e.target.value.replace(/[\r\n]+/g, ' '));
                    if (state !== 'saving') setState('idle');
                }}
                placeholder={t('tb.fermi.placeholder')}
                className="mt-3 w-full rounded-xl border border-border_detail bg-color_main p-3 text-base text-color_text"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs tabular-nums text-color_text_sec">
                    {text.length}/{FERMI_MAX} · {where ? t('tb.fermi.privateGroup') : t('tb.fermi.privateMe')}
                </span>
                <button type="button" onClick={save} disabled={state === 'saving' || !ready} className="min-h-11 rounded-full bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                    {view?.mine ? t('tb.fermi.update') : t('tb.fermi.send')}
                </button>
            </div>
            <p className="mt-1 min-h-5 text-sm" aria-live="polite">
                {state === 'saved' ? <span className="text-emerald-600 dark:text-emerald-400">✓ {t('tb.fermi.saved')}</span> : null}
                {state === 'error' ? <span className="text-red-600">{t('tb.fermi.error')}</span> : null}
                {state === 'empty' ? <span className="text-color_text_sec">{t('tb.fermi.empty')}</span> : null}
                {state === 'signin' ? <span className="text-color_text_sec">{t('tb.fermi.signin')}</span> : null}
            </p>

            {where && view?.group.length ? (
                <div className="mt-3">
                    <h3 className="text-sm font-semibold text-color_text">{t('tb.fermi.groupAnswers')}</h3>
                    <ul className="mt-2 space-y-2">
                        {view.group.map((g, i) => (
                            <li key={i} className="rounded-xl bg-color_main p-2 text-sm text-color_text">
                                <span className="font-semibold">{g.mine ? t('tb.fermi.you') : (g.nickname ?? t('tb.fermi.someone'))}: </span>
                                {g.body}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}

            <details open={ideas} onToggle={(e) => setIdeas((e.currentTarget as HTMLDetailsElement).open)} className="mt-3 rounded-xl border border-border_detail p-3">
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-color_text">{t('tb.fermi.ideas')}</summary>
                <ul className="mt-1 space-y-2 text-sm text-color_text">
                    {FERMI_IDEAS.map((k) => (
                        <li key={k}>
                            <span className="font-semibold">{t(`tb.fermi.idea.${k}.title` as CopyKey)}</span> {t(`tb.fermi.idea.${k}.text` as CopyKey)}
                        </li>
                    ))}
                </ul>
                <p className="mt-2 text-xs text-color_text_sec">{t('tb.fermi.noScore')}</p>
            </details>
        </section>
    );
}
