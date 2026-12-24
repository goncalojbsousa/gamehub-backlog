'use client';

/** A row of `PlayComboCard`s, with the name, maker and likes under the picture (/family, /search). */

import { PlayComboCard } from '@/src/components/play/playcombo-card';
import { Rail, isGrid, type RailProps } from './rail';
import { VerifiedMark } from './verified';

export function CaptionRail(props: Omit<RailProps, 'ranked'>) {
    const grid = isGrid(props);
    /**
     * lg shows five columns, xl six: at most two rows, and only full rows (owner 17/12/2026: a
     * half-empty last row looks unbalanced). The rest is one tap away via the title link.
     */
    const fullRows = (count: number, cols: number) => {
        const n = Math.min(count, cols * 2);
        return n < cols ? n : n - (n % cols);
    };
    const cellHide = (i: number, count: number) => {
        if (!grid) return '';
        const lg = i < fullRows(count, 5);
        const xl = i < fullRows(count, 6);
        if (lg && xl) return '';
        if (!lg && !xl) return 'lg:hidden';
        return lg ? 'xl:hidden' : 'lg:max-xl:hidden';
    };
    return (
        <Rail
            {...props}
            // Measured 20/12/2026: phones 255-280px, tablets 275-315px, the lg+ grid 465-550px.
            heights={`[contain-intrinsic-size:auto_270px] sm:[contain-intrinsic-size:auto_300px] ${grid ? 'lg:[contain-intrinsic-size:auto_500px]' : ''}`}
            list={(shown, ref, row) => (
                <ol ref={ref} className={`flex snap-x gap-3 pb-2 sm:gap-4 ${row} ${grid ? 'lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0 xl:grid-cols-6' : ''}`}>
                    {shown.map((game, i) => (
                        <li key={game.id} className={`relative w-[9.5rem] shrink-0 snap-start sm:w-52 ${grid ? 'lg:w-auto lg:min-w-0' : ''} ${cellHide(i, shown.length)}`} onClickCapture={() => props.onOpen?.(game, i)}>
                            {/* S5: expert-verified corner mark (fades on hover, where the status buttons sit). */}
                            <div className="group/card relative">
                                <PlayComboCard game={game} />
                                <span className="transition-opacity [@media(hover:hover)]:group-hover/card:opacity-0">
                                    <VerifiedMark slug={game.id} />
                                </span>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
        />
    );
}
