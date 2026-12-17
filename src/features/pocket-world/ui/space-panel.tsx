/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/components/SpaceCoordinatePanel.tsx). The source places planets at any X, Y, Z the player
 * types; Game9K does not (tài liệu 23 mục 9a): every body sits where it really is today, in the
 * ecliptic J2000 frame with the Sun at (0, 0, 0). This menu reads out those coordinates in AU and
 * opens the Solar System overview with the X·Y·Z axes.
 */

'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { distance } from '@/src/lib/journey/ephemeris';
import { STAGES } from '@/src/lib/journey/stages';
import { bodyPosition, type BodyId } from '@/src/components/journey/solar/bodies';
import type { Gate } from './gate';
import { stageStateOf, type StageShip } from '@/src/lib/planet/menus';

export function SpacePanel({ gate, ship, base }: { gate: Gate; ship: StageShip | null; base: string }) {
    const { t, locale } = gate;
    const nf = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'negative' }), [locale]);
    const at = useMemo(() => new Date(), []);
    // Home, then the stage the ship is heading to (when it is not the Earth).
    const heading = ship?.current && ship.current > 1 ? STAGES[ship.current - 1] : null;
    const rows: BodyId[] = ['sun', 'earth', ...(heading ? [heading.id] : [])];
    return (
        <div className="space-y-3">
            <p className="text-xs text-stone-600 dark:text-stone-300">{t('pmenu.spaceLead')}</p>
            <table className="w-full text-left text-sm tabular-nums">
                <thead className="text-xs text-stone-500 dark:text-stone-400">
                    <tr>
                        <th scope="col" className="py-1 font-medium">
                            {t('j2.table.body')}
                        </th>
                        <th scope="col" className="py-1 text-right font-medium">X</th>
                        <th scope="col" className="py-1 text-right font-medium">Y</th>
                        <th scope="col" className="py-1 text-right font-medium">Z</th>
                        <th scope="col" className="py-1 text-right font-medium">{t('j2.table.dist')}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((id) => {
                        const s = STAGES.find((x) => x.id === id)!;
                        const p = bodyPosition(id, at);
                        const st = stageStateOf(s.n, ship);
                        return (
                            <tr key={id} className="border-t border-stone-200 dark:border-stone-700">
                                <th scope="row" className="py-1.5 pr-1 font-medium">
                                    <span className="block truncate">{locale === 'vi' ? s.vi : s.en}</span>
                                    <span className="block text-[11px] font-normal text-stone-500 dark:text-stone-400">
                                        {id === 'sun' ? t('pmenu.origin') : st === 'current' ? t('j2.state.current') : st === 'home' ? t('j2.state.home') : ''}
                                    </span>
                                </th>
                                <td className="py-1.5 text-right">{nf.format(p.x)}</td>
                                <td className="py-1.5 text-right">{nf.format(p.y)}</td>
                                <td className="py-1.5 text-right">{nf.format(p.z)}</td>
                                <td className="py-1.5 text-right">{nf.format(distance(p))}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">{t('j2.table.source')}</p>
            <Link
                href={`${base}/journey/system`}
                prefetch={false}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
                <span aria-hidden="true">📐</span> {t('pmenu.openSystem')}
            </Link>
        </div>
    );
}
