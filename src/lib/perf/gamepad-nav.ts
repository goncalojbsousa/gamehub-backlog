/**
 * Moving around Game9K with a gamepad: the stick or D-pad moves focus to the
 * nearest card, link or button in that direction, A opens it, B goes back.
 * Loaded only after a gamepad is connected (see components/perf/gamepad-ready).
 * While the game frame has focus the pad belongs to the game: nothing here runs.
 */

const FOCUSABLE = 'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const DEAD = 0.5;
const REPEAT_MS = 180;

type Dir = 'up' | 'down' | 'left' | 'right';

function visible(el: Element): DOMRect | null {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return null;
    if (el.closest('[aria-hidden="true"], [inert]')) return null;
    return r;
}

/** The nearest focusable element from `from` in `dir`, favouring ones straight ahead. */
export function nearest(from: DOMRect, dir: Dir, candidates: Array<{ el: Element; rect: DOMRect }>): Element | null {
    const cx = from.left + from.width / 2;
    const cy = from.top + from.height / 2;
    let best: Element | null = null;
    let bestScore = Infinity;
    for (const { el, rect } of candidates) {
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const dx = x - cx;
        const dy = y - cy;
        const along = dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx;
        if (along <= 1) continue;
        const across = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
        const score = along + across * 2;
        if (score < bestScore) {
            bestScore = score;
            best = el;
        }
    }
    return best;
}

function move(dir: Dir) {
    const active = document.activeElement;
    // A card often has two links to the same game (picture and title): one stop.
    const href = active?.getAttribute('href');
    const all = Array.from(document.querySelectorAll(FOCUSABLE))
        .filter((el) => el !== active && !(href && el.getAttribute('href') === href))
        .map((el) => ({ el, rect: visible(el) }))
        .filter((c): c is { el: Element; rect: DOMRect } => c.rect !== null);
    const from =
        active && active !== document.body
            ? active.getBoundingClientRect()
            : new DOMRect(window.innerWidth / 2, dir === 'up' ? window.innerHeight : 0, 0, 0);
    const next = nearest(from, dir, all) as HTMLElement | null;
    if (!next) return;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

/** Starts reading pads; returns a stop function. */
export function startGamepadNav(): () => void {
    let frame = 0;
    let lastMove = 0;
    let lastDir: Dir | null = null;
    const held = new Set<number>();

    const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        if (!document.hasFocus() || document.activeElement?.tagName === 'IFRAME') return;
        const pad = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected);
        if (!pad) return;
        const b = (i: number) => Boolean(pad.buttons[i]?.pressed);
        const x = pad.axes[0] ?? 0;
        const y = pad.axes[1] ?? 0;
        const dir: Dir | null =
            b(12) || y < -DEAD ? 'up' : b(13) || y > DEAD ? 'down' : b(14) || x < -DEAD ? 'left' : b(15) || x > DEAD ? 'right' : null;
        if (dir && (dir !== lastDir || now - lastMove > REPEAT_MS)) {
            move(dir);
            lastMove = now;
        }
        lastDir = dir;

        // Buttons act once per press: 0 = A (open), 1 = B (back).
        for (const i of [0, 1]) {
            if (b(i) && !held.has(i)) {
                held.add(i);
                if (i === 0) (document.activeElement as HTMLElement | null)?.click();
                else history.back();
            } else if (!b(i)) held.delete(i);
        }
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
}
