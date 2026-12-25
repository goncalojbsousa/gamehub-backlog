/**
 * "Đẩy hộp" maker: rules and the text form of a level (pure, no DOM).
 *
 * A level travels inside its link, so nothing is stored on the server and no
 * free text can be shared: only walls, boxes, goals and a start square.
 * Cells use the usual Sokoban letters: `#` wall, ` ` floor, `.` goal, `$` box,
 * `@` player, `*` box on goal, `+` player on goal.
 */

export type Cell = '#' | ' ' | '.' | '$' | '@' | '*' | '+';
export interface Level {
    w: number;
    h: number;
    cells: Cell[];
}
export interface Position {
    player: number;
    /** Box squares, kept sorted. */
    boxes: number[];
}
export type Dir = 'up' | 'down' | 'left' | 'right';
export type LevelProblem = 'player' | 'noBox' | 'tooMany' | 'uneven' | 'solved';

export const MIN_SIDE = 5;
export const MAX_SIDE = 10;
export const MAX_BOXES = 8;

const TO_LINK: Record<Cell, string> = { ' ': 'f', '#': 'w', '.': 'g', $: 'b', '@': 'p', '*': 'x', '+': 'y' };
const FROM_LINK = Object.fromEntries(Object.entries(TO_LINK).map(([cell, letter]) => [letter, cell])) as Record<string, Cell>;

const isBox = (c: Cell) => c === '$' || c === '*';
const isGoal = (c: Cell) => c === '.' || c === '*' || c === '+';
const isPlayer = (c: Cell) => c === '@' || c === '+';

export function emptyLevel(w: number, h: number): Level {
    return { w, h, cells: Array.from({ length: w * h }, (_, i) => (i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1) ? '#' : ' ')) };
}

/** A level drawn as lines of text. */
export function levelFromRows(rows: string[]): Level {
    const w = Math.max(...rows.map((r) => r.length));
    return { w, h: rows.length, cells: rows.flatMap((r) => [...r.padEnd(w, ' ')] as Cell[]) };
}

/** `6x5-13w3f…`: size, then runs of one letter. */
export function encodeLevel(level: Level): string {
    let out = '';
    for (let i = 0; i < level.cells.length; ) {
        let n = 1;
        while (level.cells[i + n] === level.cells[i]) n++;
        out += (n > 1 ? n : '') + TO_LINK[level.cells[i]];
        i += n;
    }
    return `${level.w}x${level.h}-${out}`;
}

/** null for anything that is not a level of an allowed size. */
export function decodeLevel(code: string | null | undefined): Level | null {
    const m = /^(\d{1,2})x(\d{1,2})-((?:\d{0,3}[fwgbpxy])+)$/.exec(code ?? '');
    if (!m) return null;
    const [w, h] = [Number(m[1]), Number(m[2])];
    if (w < MIN_SIDE || w > MAX_SIDE || h < MIN_SIDE || h > MAX_SIDE) return null;
    const cells: Cell[] = [];
    for (const [, n, letter] of m[3].matchAll(/(\d{0,3})([fwgbpxy])/g)) {
        const count = n === '' ? 1 : Number(n);
        if (count < 1 || cells.length + count > w * h) return null;
        for (let i = 0; i < count; i++) cells.push(FROM_LINK[letter]);
    }
    return cells.length === w * h ? { w, h, cells } : null;
}

/** What stops this level from being played, or null. */
export function levelProblem(level: Level): LevelProblem | null {
    if (level.cells.filter(isPlayer).length !== 1) return 'player';
    const boxes = level.cells.filter(isBox).length;
    if (boxes === 0) return 'noBox';
    if (boxes > MAX_BOXES) return 'tooMany';
    if (boxes !== level.cells.filter(isGoal).length) return 'uneven';
    return isWon(level, startOf(level)) ? 'solved' : null;
}

export function startOf(level: Level): Position {
    const boxes: number[] = [];
    level.cells.forEach((c, i) => isBox(c) && boxes.push(i));
    return { player: level.cells.findIndex(isPlayer), boxes };
}

export function isWon(level: Level, pos: Position): boolean {
    return pos.boxes.every((b) => isGoal(level.cells[b]));
}

/** The square next to `from`, or -1 at the edge or a wall. */
function step(level: Level, from: number, dir: Dir): number {
    const x = (from % level.w) + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
    const y = Math.floor(from / level.w) + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
    if (x < 0 || y < 0 || x >= level.w || y >= level.h) return -1;
    const to = y * level.w + x;
    return level.cells[to] === '#' ? -1 : to;
}

/** The position after one move, or null when the move is blocked. */
export function move(level: Level, pos: Position, dir: Dir): Position | null {
    const to = step(level, pos.player, dir);
    if (to < 0) return null;
    if (!pos.boxes.includes(to)) return { player: to, boxes: pos.boxes };
    const next = step(level, to, dir);
    if (next < 0 || pos.boxes.includes(next)) return null;
    return { player: to, boxes: pos.boxes.map((b) => (b === to ? next : b)).sort((a, b) => a - b) };
}

export type Brush = 'wall' | 'floor' | 'goal' | 'box' | 'player';

/** Paint one square. There is one player, so placing it moves it; boxes and the player keep the goal under them. */
export function paint(level: Level, index: number, brush: Brush): Level {
    const cells = [...level.cells];
    const here = cells[index];
    if (brush === 'wall') cells[index] = '#';
    else if (brush === 'floor') cells[index] = ' ';
    else if (brush === 'goal') cells[index] = isBox(here) ? '*' : isPlayer(here) ? '+' : '.';
    else if (brush === 'box') cells[index] = isGoal(here) ? '*' : '$';
    else {
        cells.forEach((c, i) => {
            if (isPlayer(c)) cells[i] = c === '+' ? '.' : ' ';
        });
        cells[index] = isGoal(here) ? '+' : '@';
    }
    return { ...level, cells };
}

/** Another size: what fits stays where it was, new squares are floor. */
export function resize(level: Level, w: number, h: number): Level {
    const cells = Array.from({ length: w * h }, (_, i): Cell => {
        const [x, y] = [i % w, Math.floor(i / w)];
        return x < level.w && y < level.h ? level.cells[y * level.w + x] : ' ';
    });
    return { w, h, cells };
}

export const SAMPLES: Level[] = [
    levelFromRows(['######', '#@  ##', '# $ .#', '#   ##', '######']),
    levelFromRows(['#######', '#  .  #', '# $ $ #', '#  @  #', '#  .  #', '#######']),
    levelFromRows(['########', '#  #   #', '# $  . #', '# @# $ #', '#  #.  #', '########']),
    levelFromRows(['########', '#..  @ #', '#.$$   #', '#  $ ###', '#    ###', '########']),
];
