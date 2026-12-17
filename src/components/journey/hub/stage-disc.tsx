import type { StageId } from '@/src/lib/journey/stages';
import { discStyle } from './model';

/** A stage drawn as a lit sphere in CSS: nothing to download. Saturn gets its ring. */
export function StageDisc({ id, className = 'h-8 w-8', dim = false }: { id: StageId; className?: string; dim?: boolean }) {
    return (
        <span aria-hidden className={`relative inline-block flex-none ${className}`}>
            {id === 'saturn' ? (
                <span className={`absolute left-[-22%] top-[38%] h-[24%] w-[144%] -rotate-12 rounded-[50%] border-2 border-amber-200/80 ${dim ? 'opacity-30' : ''}`} />
            ) : null}
            <span
                className={`absolute inset-0 rounded-full ${dim ? 'opacity-45 saturate-50' : ''} ${id === 'sun' && !dim ? 'shadow-[0_0_18px_rgba(249,115,22,0.7)]' : ''}`}
                style={{ background: discStyle(id) }}
            />
        </span>
    );
}
