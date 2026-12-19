/**
 * Chip's snow plow on the home page (owner's idea, 19/12/2026). Loaded only by ./loader.tsx, after
 * the page is up and the phone is idle; never part of the home page's first load.
 *
 * Three small game tiles in view frost over and turn into clear, glittering blocks of ice. Chip
 * drives the snow plow down from the search bar, along the gaps between the buttons and the tiles,
 * clears the ice off one tile (it melts behind the plow) and suggests "Chơi game này nha!" there,
 * then plows on to the next. At the end Chip climbs into the 9KShip and flies away.
 *
 * Rules kept (docs/quy-tac 01 P2, P6; skills game9k-player-delight, game9k-fast-load):
 *  - the game comes first: every layer here lets taps through (pointer-events: none), so a frozen
 *    tile is still one tap from its game; only the suggestion bubble and "Bỏ qua" take taps;
 *  - no pressure: no countdown, no "sắp mất"; it plays once a day, ~12 seconds, and stops at
 *    once on "Bỏ qua", Esc, a scroll, a resize or a tab switch, leaving nothing behind;
 *  - light: plain DOM and the Web Animations API (transform, opacity, clip-path), two SVGs
 *    loaded only now, no library.
 */

export interface SnowShowText {
    cta: string;
    skip: string;
    label: string;
}

interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

const PLOW_SRC = '/brand/chip-fox/chip-snow-plow.svg';
const SHIP_SRC = '/brand/chip-fox/chip-in-ship.svg';
/** Plow width on screen; its SVG is 232×166, the blade on the left. */
const PLOW_W = 76;
const PLOW_H = Math.round((PLOW_W * 166) / 232);
const SPEED = 0.5; // px per ms along the gaps
const MAX_TILES = 3;

// "Bỏ qua" sits bottom-left: bottom-right is Chip's chat button.
const css = `
.g9k-snow{position:absolute;left:0;top:0;width:100%;overflow:hidden;z-index:40;pointer-events:none}
.g9k-snow *{pointer-events:none}
.g9k-snow .ice{position:absolute;border-radius:14px;overflow:hidden;opacity:0;
background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(186,230,253,.08) 45%,rgba(125,211,252,.16));
box-shadow:inset 0 0 0 2px rgba(255,255,255,.9),inset 0 7px 10px rgba(255,255,255,.5),inset 0 -9px 14px rgba(56,189,248,.32),inset 7px 0 10px rgba(255,255,255,.22),0 0 16px rgba(125,211,252,.65),0 6px 16px rgba(14,116,144,.22)}
.g9k-snow .ice::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 34%,rgba(255,255,255,.6) 46%,rgba(224,242,254,.25) 52%,transparent 60%);transform:translateX(-110%);animation:g9k-glint 2.2s ease-in-out .5s infinite}
.g9k-snow .ice::after{content:"";position:absolute;left:7%;top:6%;width:44%;height:26%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,0));transform:rotate(-8deg)}
.g9k-snow .frost{position:absolute;inset:0;background:radial-gradient(circle at 0 0,rgba(255,255,255,.75),transparent 26%),radial-gradient(circle at 100% 100%,rgba(255,255,255,.6),transparent 24%),radial-gradient(circle at 100% 0,rgba(224,242,254,.55),transparent 18%)}
.g9k-snow .cap{position:absolute;left:5%;right:5%;top:-3px;height:11%;min-height:8px;border-radius:0 0 50% 50%/0 0 100% 100%;background:#fff;box-shadow:0 2px 4px rgba(14,116,144,.2)}
.g9k-snow .spark{position:absolute;color:#fff;line-height:1;animation:g9k-twinkle 1.4s ease-in-out infinite}
.g9k-snow .flake{position:absolute;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 4px #e0f2fe}
.g9k-snow img{position:absolute;display:block;user-select:none}
.g9k-snow .bubble{position:absolute;pointer-events:auto;display:inline-flex;align-items:center;gap:6px;min-height:44px;max-width:min(78vw,260px);padding:8px 14px;border-radius:999px;background:var(--color_accent,#2563eb);color:#fff;font:600 14px/1.25 system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.g9k-snow .bubble:focus-visible{outline:2px solid #fff;outline-offset:2px}
.g9k-snow .skip{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));pointer-events:auto;min-height:44px;min-width:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:rgba(255,255,255,.92);color:#111827;font:600 14px system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:41}
@keyframes g9k-glint{to{transform:translateX(100%)}}
@keyframes g9k-twinkle{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(45deg)}}
`;

const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top >= 56 && r.bottom <= window.innerHeight - 8 && r.left >= 0 && r.right <= window.innerWidth;
};
const pageBox = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { left: r.left + window.scrollX, top: r.top + window.scrollY, width: r.width, height: r.height };
};

/** Where the plow starts: under the search field, or the phone's search button, or the top middle. */
function startPoint(): { x: number; y: number } {
    const field = Array.from(document.querySelectorAll('header input[type="text"], [aria-controls="navbar-phone-search"]')).find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    });
    if (field) {
        const b = pageBox(field);
        return { x: b.left + b.width / 2 - PLOW_W / 2, y: b.top + b.height + 4 };
    }
    return { x: window.scrollX + window.innerWidth / 2 - PLOW_W / 2, y: window.scrollY + 72 };
}

/** Runs the show once; resolves when it ends or is stopped. Returns false when there is nothing to plow. */
export function runSnowPlow(text: SnowShowText): Promise<boolean> {
    const tiles = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-snow-tile]')).filter(visible).slice(0, MAX_TILES);
    if (!tiles.length) return Promise.resolve(false);

    const style = document.createElement('style');
    style.textContent = css;
    const root = document.createElement('div');
    root.className = 'g9k-snow';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', text.label);
    root.dataset.testid = 'snow-show';
    // As tall as the page and clipped, so the ship flying off never makes the page scroll sideways.
    root.style.height = `${document.documentElement.scrollHeight}px`;
    document.head.appendChild(style);
    document.body.appendChild(root);

    const running = new Set<Animation>();
    let stopped = false;
    let done: (shown: boolean) => void = () => undefined;
    const finished = new Promise<boolean>((resolve) => (done = resolve));

    const stop = () => {
        if (stopped) return;
        stopped = true;
        for (const a of running) a.cancel();
        root.remove();
        style.remove();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', stop);
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', stop);
        done(true);
    };
    const startY = window.scrollY;
    const onScroll = () => {
        if (Math.abs(window.scrollY - startY) > 24) stop();
    };
    const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') stop();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', stop);
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', stop);

    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'skip';
    skip.textContent = text.skip;
    skip.addEventListener('click', stop);
    root.appendChild(skip);

    const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Promise<void> => {
        if (stopped) return Promise.resolve();
        const a = el.animate(frames, { fill: 'forwards', ...options });
        running.add(a);
        return a.finished.then(
            () => void running.delete(a),
            () => undefined,
        );
    };
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    // 1. The tiles get cold, then freeze into clear, glittering blocks.
    const ices = tiles.map((tile, i) => {
        const b = pageBox(tile);
        const ice = document.createElement('div');
        ice.className = 'ice';
        Object.assign(ice.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
        const frost = document.createElement('span');
        frost.className = 'frost';
        const cap = document.createElement('span');
        cap.className = 'cap';
        ice.append(frost, cap);
        // Sparkles of different sizes and tints (white, ice blue, a candy pink), each on its own beat.
        for (const [x, y, d, size, glow] of [
            [14, 30, 0, 14, '#bae6fd'], [70, 16, 0.35, 10, '#fbcfe8'], [42, 60, 0.7, 16, '#e0f2fe'], [86, 66, 0.2, 11, '#a5f3fc'],
            [28, 80, 0.9, 9, '#fbcfe8'], [58, 38, 0.55, 8, '#ffffff'], [90, 30, 1.1, 9, '#bae6fd'],
        ] as const) {
            const s = document.createElement('span');
            s.className = 'spark';
            s.textContent = '✦';
            Object.assign(s.style, { left: `${x}%`, top: `${y}%`, fontSize: `${size}px`, textShadow: `0 0 6px ${glow}, 0 0 12px ${glow}`, animationDelay: `${d + i * 0.15}s` });
            ice.appendChild(s);
        }
        root.appendChild(ice);
        void play(ice, [
            { opacity: 0, transform: 'scale(1.06)', filter: 'saturate(1)' },
            { opacity: 0.45, transform: 'scale(1.03)', offset: 0.45 },
            { opacity: 1, transform: 'scale(1)' },
        ], { duration: 1600, delay: i * 250, easing: 'ease-out' });
        return { tile, ice, box: b };
    });

    const plow = document.createElement('img');
    plow.src = PLOW_SRC;
    plow.alt = '';
    plow.width = PLOW_W;
    plow.height = PLOW_H;
    let at = startPoint();
    Object.assign(plow.style, { width: `${PLOW_W}px`, height: `${PLOW_H}px`, left: '0px', top: '0px', transform: `translate(${at.x}px,${at.y}px) scaleX(-1)` });
    root.appendChild(plow);

    /** Drive in straight lines; facing follows the direction (the blade is drawn on the left). */
    const drive = async (points: { x: number; y: number }[]) => {
        for (const p of points) {
            if (stopped) return;
            const dist = Math.hypot(p.x - at.x, p.y - at.y);
            if (dist < 1) continue;
            const face = p.x < at.x - 1 ? 'scaleX(1)' : 'scaleX(-1)';
            await play(plow, [{ transform: `translate(${at.x}px,${at.y}px) ${face}` }, { transform: `translate(${p.x}px,${p.y}px) ${face}` }], { duration: Math.max(220, dist / SPEED), easing: 'linear' });
            at = p;
        }
    };

    const spray = (x: number, y: number) => {
        for (let k = 0; k < 6; k++) {
            const f = document.createElement('span');
            f.className = 'flake';
            Object.assign(f.style, { left: `${x}px`, top: `${y}px` });
            root.appendChild(f);
            const dx = (Math.random() * 2 - 1) * 34;
            const dy = -18 - Math.random() * 30;
            void play(f, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], { duration: 700, easing: 'ease-out' }).then(() => f.remove());
        }
    };

    const bubbleAt = (tile: HTMLAnchorElement, b: Box) => {
        const a = document.createElement('a');
        a.className = 'bubble';
        a.href = tile.href;
        a.dataset.testid = 'snow-cta';
        const title = tile.dataset.snowTitle ?? '';
        a.textContent = `▶ ${text.cta}`;
        if (title) a.setAttribute('aria-label', `${text.cta} ${title}`);
        root.appendChild(a);
        const w = a.offsetWidth;
        const left = Math.min(Math.max(window.scrollX + 8, b.left + b.width / 2 - w / 2), window.scrollX + window.innerWidth - w - 8);
        Object.assign(a.style, { left: `${left}px`, top: `${b.top + b.height / 2 - 22}px` });
        void play(a, [{ opacity: 0, transform: 'translateY(8px) scale(.9)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 260, easing: 'ease-out' });
        return a;
    };

    void (async () => {
        await wait(1700);
        let previous: HTMLAnchorElement | null = null;
        for (const { tile, ice, box } of ices) {
            if (stopped) return;
            // Along the gaps: down the gutter left of the tile, then to the tile's middle row.
            const gutterX = box.left - PLOW_W - 6;
            const row = box.top + box.height / 2 - PLOW_H / 2;
            const lane = box.top - PLOW_H + 4;
            await drive([{ x: at.x, y: lane }, { x: Math.max(window.scrollX, gutterX), y: lane }, { x: Math.max(window.scrollX, gutterX), y: row }]);
            if (previous) {
                previous.remove();
                previous = null;
            }
            // Plow across: the ice melts away behind the blade.
            const across = Math.max(400, (box.width + PLOW_W) / SPEED);
            const flakes = setInterval(() => !stopped && spray(at.x + PLOW_W / 2, at.y + PLOW_H * 0.7), 160);
            void play(ice, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: across, easing: 'linear' });
            await drive([{ x: box.left + box.width - PLOW_W / 2, y: row }]);
            clearInterval(flakes);
            ice.remove();
            if (stopped) return;
            previous = bubbleAt(tile, box);
            await wait(2400);
        }
        if (stopped) return;
        // The end: Chip climbs into the 9KShip and flies off; the last suggestion stays a moment longer.
        const ship = document.createElement('img');
        ship.src = SHIP_SRC;
        ship.alt = '';
        Object.assign(ship.style, { width: '64px', height: '73px', left: '0px', top: '0px', transform: `translate(${at.x}px,${at.y - 30}px)`, opacity: '0' });
        root.appendChild(ship);
        await play(plow, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        await play(ship, [
            { opacity: 0, transform: `translate(${at.x}px,${at.y - 30}px) scale(.6)` },
            { opacity: 1, transform: `translate(${at.x}px,${at.y - 50}px) scale(1)`, offset: 0.2 },
            { opacity: 1, transform: `translate(${window.scrollX + window.innerWidth + 40}px,${window.scrollY - 120}px) rotate(18deg) scale(.8)` },
        ], { duration: 1800, easing: 'ease-in' });
        await wait(1200);
        stop();
    })();

    return finished;
}
