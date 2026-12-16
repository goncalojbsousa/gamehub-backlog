'use client';

/** S4 · Admin: invite experts (an account that already signed up), revoke, restore. */
import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { Overview } from '@/src/lib/expert/types';
import { btn, btnMain, card, day, errorKey, field, Notice, Pill, post } from './ui';

export function ExpertsPanel({ data, reload }: { data: Overview; reload: () => Promise<void> }) {
    const { t, locale } = useLanguage();
    const [email, setEmail] = useState('');
    const [area, setArea] = useState('');
    const [tier, setTier] = useState<'F1' | 'F2'>('F1');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    async function invite(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        const r = await post('/api/admin/expert/experts', { action: 'invite', email, field: area, tier });
        setBusy(false);
        setMsg(r.ok ? null : t(errorKey(r.error)));
        if (r.ok) {
            setEmail('');
            setArea('');
            await reload();
        }
    }
    async function toggle(userId: string, action: 'revoke' | 'restore') {
        const r = await post('/api/admin/expert/experts', { action, userId });
        setMsg(r.ok ? null : t(errorKey(r.error)));
        await reload();
    }

    return (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <form onSubmit={invite} className={`${card} space-y-3`}>
                <h2 className="text-base font-semibold text-color_text">{t('xp.ex.invite')}</h2>
                <label className="block text-sm text-color_text_sec">
                    {t('xp.ex.email')}
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} autoComplete="off" />
                </label>
                <label className="block text-sm text-color_text_sec">
                    {t('xp.ex.field')}
                    <input required minLength={2} maxLength={60} value={area} onChange={(e) => setArea(e.target.value)} placeholder={t('xp.ex.fieldHint')} className={`${field} mt-1`} />
                </label>
                <div className="flex gap-2" role="radiogroup" aria-label={t('xp.ex.tier')}>
                    {(['F1', 'F2'] as const).map((x) => (
                        <button type="button" key={x} role="radio" aria-checked={tier === x} onClick={() => setTier(x)} className={`${btn} ${tier === x ? 'border-color_text' : ''}`}>
                            {t(x === 'F1' ? 'xp.ex.f1' : 'xp.ex.f2')}
                        </button>
                    ))}
                </div>
                <p className="text-xs text-color_text_sec">{t('xp.ex.note')}</p>
                <Notice text={msg} />
                <button disabled={busy} className={btnMain}>{t('xp.ex.inviteBtn')}</button>
            </form>
            <div className={card}>
                <h2 className="mb-3 text-base font-semibold text-color_text">{t('xp.ex.list', { n: data.experts.filter((e) => !e.revokedAt).length })}</h2>
                <ul className="divide-y divide-border_detail">
                    {data.experts.map((e) => (
                        <li key={e.userId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-color_text">{e.name ?? e.email}</p>
                                <p className="truncate text-xs text-color_text_sec">{e.tier} · {e.field} · {day(e.invitedAt, locale)}</p>
                            </div>
                            {e.revokedAt ? (
                                <div className="flex items-center gap-2">
                                    <Pill tone="mute">{t('xp.ex.revoked')}</Pill>
                                    <button onClick={() => toggle(e.userId, 'restore')} className={btn}>{t('xp.ex.restore')}</button>
                                </div>
                            ) : (
                                <button onClick={() => toggle(e.userId, 'revoke')} className={btn}>{t('xp.ex.revoke')}</button>
                            )}
                        </li>
                    ))}
                    {!data.experts.length && <li className="py-2 text-sm text-color_text_sec">{t('xp.ex.none')}</li>}
                </ul>
            </div>
        </div>
    );
}
