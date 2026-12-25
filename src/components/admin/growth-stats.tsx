'use client';

/**
 * E5 · Growth tab: weekly K and strict K, the share funnel by channel, and
 * D1/D7/D30 for players who came from a link versus directly, and by the
 * first game they played (spec 02 §0.5).
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { K_TARGET, ratio, type GrowthReport, type RetentionRow } from '@/src/lib/admin/growth';

export function GrowthStats() {
    const { t, locale } = useLanguage();
    const [data, setData] = useState<GrowthReport | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/admin/growth?weeks=8', { cache: 'no-store', credentials: 'same-origin' })
            .then((res) => (res.ok ? (res.json() as Promise<GrowthReport>) : Promise.reject(new Error(String(res.status)))))
            .then((next) => !cancelled && setData(next))
            .catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
        };
    }, []);

    const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
    const dec = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    const showPct = (v: number | null) => (v === null ? '–' : pct.format(v));
    const showDec = (v: number | null) => (v === null ? '–' : dec.format(v));
    const kTone = (v: number | null) =>
        v === null ? 'text-color_text_sec' : v >= K_TARGET.low ? 'text-emerald-600 dark:text-emerald-400' : 'text-color_text';

    if (failed) return <p className="p-6 text-color_text_sec">{t('growth.error')}</p>;
    if (!data) return <div className="m-6 h-64 animate-pulse rounded-lg bg-color_hover" aria-busy="true" />;

    const th = 'px-3 py-2 text-start text-xs font-semibold uppercase tracking-wide text-color_text_sec';
    const td = 'px-3 py-2 text-sm text-color_text tabular-nums';

    const retentionTable = (rows: RetentionRow[], label: (row: RetentionRow) => string) => (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[520px]">
                <thead>
                    <tr className="border-b border-border_detail">
                        <th className={th} scope="col" />
                        <th className={th} scope="col">{t('growth.players')}</th>
                        <th className={th} scope="col">D1</th>
                        <th className={th} scope="col">D7</th>
                        <th className={th} scope="col">D30</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.key} className="border-b border-border_detail last:border-0">
                            <th className={`${td} font-medium`} scope="row">{label(r)}</th>
                            <td className={td}>{r.players}</td>
                            {([['d1', 'n1'], ['d7', 'n7'], ['d30', 'n30']] as const).map(([d, n]) => (
                                <td key={d} className={td} title={`${r[d]}/${r[n]}`}>
                                    {showPct(ratio(r[d], r[n]))}
                                    <span className="ms-1 text-xs text-color_text_sec">({r[n]})</span>
                                </td>
                            ))}
                        </tr>
                    ))}
                    {rows.length === 0 ? (
                        <tr>
                            <td className={`${td} text-color_text_sec`} colSpan={5}>{t('growth.empty')}</td>
                        </tr>
                    ) : null}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="space-y-8 p-6">
            <section aria-labelledby="growth-weekly">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 id="growth-weekly" className="text-lg font-bold text-color_text">{t('growth.weekly')}</h2>
                    <p className="text-xs text-color_text_sec">{t('growth.kTarget', { low: dec.format(K_TARGET.low), high: dec.format(K_TARGET.high) })}</p>
                </div>
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[760px]">
                        <thead>
                            <tr className="border-b border-border_detail">
                                <th className={th} scope="col">{t('growth.week')}</th>
                                <th className={th} scope="col">{t('growth.active')}</th>
                                <th className={th} scope="col">{t('growth.shareClicks')}</th>
                                <th className={th} scope="col">{t('growth.invitesPerActive')}</th>
                                <th className={th} scope="col">{t('growth.firstPlays')}</th>
                                <th className={th} scope="col">{t('growth.conversion')}</th>
                                <th className={th} scope="col">K</th>
                                <th className={th} scope="col">{t('growth.kStrict')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.weeks.map((w) => (
                                <tr key={w.week} className="border-b border-border_detail last:border-0">
                                    <th className={`${td} font-medium`} scope="row">{w.week}</th>
                                    <td className={td}>{w.active}</td>
                                    <td className={td}>{w.shareClicks}</td>
                                    <td className={td}>{showDec(w.invitesPerActive)}</td>
                                    <td className={td}>{w.firstPlays}</td>
                                    <td className={td}>{showPct(w.conversion)}</td>
                                    <td className={`${td} font-semibold ${kTone(w.k)}`}>{showDec(w.k)}</td>
                                    <td className={`${td} ${kTone(w.kStrict)}`}>{showDec(w.kStrict)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section aria-labelledby="growth-channels">
                <h2 id="growth-channels" className="text-lg font-bold text-color_text">{t('growth.channels')}</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[620px]">
                        <thead>
                            <tr className="border-b border-border_detail">
                                <th className={th} scope="col">{t('growth.channel')}</th>
                                <th className={th} scope="col">{t('growth.shareClicks')}</th>
                                <th className={th} scope="col">{t('growth.links')}</th>
                                <th className={th} scope="col">{t('growth.opens')}</th>
                                <th className={th} scope="col">{t('growth.firstPlays')}</th>
                                <th className={th} scope="col">{t('growth.qualified')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.channels.map((c) => (
                                <tr key={c.channel} className="border-b border-border_detail last:border-0">
                                    <th className={`${td} font-medium capitalize`} scope="row">{c.channel}</th>
                                    <td className={td}>{c.clicks}</td>
                                    <td className={td}>{c.links}</td>
                                    <td className={td}>{c.opens}</td>
                                    <td className={td}>{c.firstPlays}</td>
                                    <td className={td}>{c.qualified}</td>
                                </tr>
                            ))}
                            {data.channels.length === 0 ? (
                                <tr>
                                    <td className={`${td} text-color_text_sec`} colSpan={6}>{t('growth.empty')}</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </div>
            </section>

            <section aria-labelledby="growth-retention">
                <h2 id="growth-retention" className="text-lg font-bold text-color_text">{t('growth.retention')}</h2>
                <p className="mt-1 text-xs text-color_text_sec">{t('growth.retentionNote')}</p>
                <h3 className="mt-4 text-sm font-semibold text-color_text">{t('growth.bySource')}</h3>
                {retentionTable(data.retentionBySource, (r) => t(`growth.source.${r.key === 'link' ? 'link' : 'direct'}` as TranslationKey))}
                <h3 className="mt-6 text-sm font-semibold text-color_text">{t('growth.byGame')}</h3>
                {retentionTable(data.retentionByGame, (r) => r.title ?? r.key)}
            </section>
        </div>
    );
}
