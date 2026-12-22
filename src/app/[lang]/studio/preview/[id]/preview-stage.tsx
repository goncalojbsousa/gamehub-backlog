'use client';

/** The same frame, sandbox and self-checks as "Xem trước" on /studio/submit; closing it goes back to the studio. */
import dynamic from 'next/dynamic';
import { useCallback } from 'react';
import { useRouter } from '@/src/lib/i18n/locale-router';

const GamePreview = dynamic(() => import('@/src/components/studio/game-preview'), { ssr: false });

export function PreviewStage({ title, url }: { title: string; url: string }) {
    const router = useRouter();
    const close = useCallback(() => router.push('/studio'), [router]);
    return <GamePreview url={url} title={title} scan={null} onClose={close} />;
}
