'use client';

/**
 * A row of game tiles: the shelves of the home page (A1) and /play.
 *
 * Owner 23/12/2026 (as dense as Poki and CrazyGames): covers only, with the name inside (`GameTile`).
 * Phones show three and a bit across, in two rows when there are enough games. With `gridOnLaptop`,
 * lg and up show a two-row grid with nothing hidden behind ‹/› (S12), opening on one or two tiles of
 * double size (tile-grid.ts); a ranked rail keeps its row: the big numbers need it.
 */

import { GameTile } from '@/src/components/play/game-tile';
import { Rail, isGrid, type RailProps } from './rail';
import { RAIL_NEW_DAYS, isNewGame } from '@/src/lib/shelves/shared';
import { TILE_COLUMNS, idleArrows, tileGrid } from './tile-grid';

export function GameRail(props: RailProps) {
    const { ranked, pagerBelow, onOpen, newOn } = props;
    const grid = isGrid(props);
    // Two rows under a thumb when they fill the screen; "Chơi tiếp" is one row by the owner's word (17/12/2026), a ranking reads in one line.
    const twoRows = (n: number) => !ranked && !pagerBelow && n >= 8;
    return (
        <Rail
            {...props}
            // Tablets show two rows, laptops one.
            arrows={(n) => (ranked ? '' : idleArrows(n, twoRows(n) ? Math.ceil(n / 2) : n))}
            // Measured 23/12/2026: phones 190px, tablets 232-240px, the lg+ grid 252-275px, a single row 156px.
            heights={`[contain-intrinsic-size:auto_190px] sm:[contain-intrinsic-size:auto_235px] ${grid ? 'lg:[contain-intrinsic-size:auto_265px]' : 'lg:[contain-intrinsic-size:auto_156px]'}`}
            list={(shown, ref, row) => {
                const tiles = grid ? tileGrid(shown.length) : null;
                return (
                    <ol
                        ref={ref}
                        className={`grid snap-x grid-flow-col gap-2 ${row} ${ranked ? 'auto-cols-[8.5rem] sm:auto-cols-[13rem]' : TILE_COLUMNS.rail} ${twoRows(shown.length) ? `grid-rows-2 ${grid ? '' : 'lg:grid-rows-1'}` : ''} ${grid ? `lg:grid-flow-row lg:grid-rows-none lg:overflow-visible ${TILE_COLUMNS.grid}` : ''}`}
                    >
                        {shown.map((game, i) => (
                            <li key={game.id} className={`relative min-w-0 snap-start ${ranked ? 'ps-7 sm:ps-12' : ''} ${tiles?.cell(i) ?? ''}`}>
                                {ranked ? <span className="absolute bottom-0 start-0 text-5xl font-black leading-none tracking-tighter text-color_text/80 sm:text-7xl">{i + 1}</span> : null}
                                <GameTile game={game} onOpen={() => onOpen?.(game, i)} large={tiles?.large(i)} isNew={newOn ? isNewGame(game, newOn, RAIL_NEW_DAYS) : false} className={`aspect-[8/5] ${tiles?.shape(i) ?? ''}`} />
                            </li>
                        ))}
                    </ol>
                );
            }}
        />
    );
}
