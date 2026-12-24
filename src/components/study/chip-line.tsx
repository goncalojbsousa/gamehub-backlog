/** Chip stands beside one sentence: a line on a phone, a little taller on a laptop. Never over the content, no dot, no count. */
const POSE = { wave: 'chip-wave', point: 'chip-point', think: 'chip-think', cheer: 'chip-cheer' } as const;

export function ChipLine({ pose, children, className = '' }: { pose: keyof typeof POSE; children: React.ReactNode; className?: string }) {
    return (
        <div data-testid="chip-line" className={`flex items-center gap-2 sm:gap-3 ${className}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a 5 kB drawing of our own */}
            <img src={`/brand/chip-fox/${POSE[pose]}.svg`} alt="" width={72} height={72} decoding="async" className="h-11 w-11 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem]" />
            <p className="min-w-0 text-sm font-medium leading-snug text-color_text sm:text-base">{children}</p>
        </div>
    );
}
