'use client';

/** Doc 70 §5 · "Chơi thử riêng": opens the studio's private trial page, or copies its link for the team. */
import { useState } from 'react';
import Link from '@/src/components/locale-link';
import { Icon, ui } from '@/src/components/studio-ui';
import { useStudioCopy } from './copy';

export function TryLink({ id }: { id: string }) {
    const c = useStudioCopy();
    const [copied, setCopied] = useState(false);
    const path = `/studio/preview/${id}`;
    async function copy() {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}${path}`);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    }
    return (
        <>
            <Link href={path} className={ui.secondary} title={c.tryNote}>
                <Icon name="gamepad" className="h-4 w-4" />
                {c.tryOpen}
            </Link>
            <button type="button" onClick={() => void copy()} className={`${ui.quiet} px-2`} title={c.tryNote}>
                <span aria-live="polite">{copied ? c.tryCopied : c.tryCopy}</span>
            </button>
        </>
    );
}
