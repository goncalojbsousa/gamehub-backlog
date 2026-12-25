/**
 * The icons of the 3D Pocket World dock, drawn as the source draws them: lucide outline icons
 * (https://lucide.dev, ISC licence), 24×24, stroke 2, round ends. Inlined so the group page does
 * not ship an icon library for nine pictures.
 */

const PATHS = {
    // SlidersHorizontal: the source's "Filters & World Controls".
    world: 'M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4',
    // Orbit: the theme browser, here the ten stages.
    stages: 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M10.4 21.9a10 10 0 0 0 9.941-15.416M13.5 2.1a10 10 0 0 0-9.841 15.416',
    // Axis3d: the X·Y·Z panel.
    space: 'M4 4v16h16M4 20l7-7',
    // Wrench: the tool dock.
    tools: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
    // Video: camera views and the navigation dock.
    view: 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    // Snowflake: the multiplayer snow plow.
    coop: 'M2 12h20M12 2v20m8-6-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4',
    // LockOpen: the unlock road.
    road: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 9.9-1',
    // Hammer: the planet workshop.
    workshop: 'm15 12-8.373 8.373a1 1 0 1 1-3-3L12 9M18 15l4-4M21.5 11.5l-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-1.13a6 6 0 0 0-2.684-.633H9.5l.92.82A6.2 6.2 0 0 1 12.5 10.5V12',
    // Map: the 9K map of every group.
    map: 'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0zM15 5.764v15M9 3.236v15',
    // Lock: the padlock on a menu the group has not reached.
    lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
} as const;

export type DockIconName = keyof typeof PATHS;

export function DockIcon({ name, className = 'h-4 w-4' }: { name: DockIconName; className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`flex-none ${className}`}>
            <path d={PATHS[name]} />
        </svg>
    );
}

/**
 * The source's dark tooltip (App.tsx "sidebar-button-tooltip"): name, one line on what it opens, and
 * the padlock if any. Shown on hover and keyboard focus from md; the button keeps its aria-label.
 */
export function DockTip({ side, label, text, note }: { side: 'top' | 'left'; label: string; text: string; note?: string | null }) {
    return (
        <span
            role="tooltip"
            className={`pointer-events-none absolute z-30 hidden w-max max-w-[15rem] rounded-xl border border-[#524336] bg-[#2b231d]/95 px-3 py-2 text-left opacity-0 shadow-xl transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100 md:block ${
                side === 'left' ? 'right-full top-1/2 mr-3 -translate-y-1/2' : 'bottom-full left-1/2 mb-2 -translate-x-1/2'
            }`}
        >
            <span className="block text-xs font-semibold whitespace-normal text-[#fffaf2]">{label}</span>
            <span className="mt-0.5 block text-[11px] leading-snug font-normal whitespace-normal text-[#dfd4c5]">{text}</span>
            {note ? <span className="mt-1 block text-[11px] font-semibold whitespace-normal text-[#f2d48a]">🔒 {note}</span> : null}
        </span>
    );
}
