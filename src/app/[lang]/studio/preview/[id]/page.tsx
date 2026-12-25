import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { currentViewer } from '@/src/lib/expert/auth';
import { privatePreview } from '@/src/lib/studio/private-preview';
import { PreviewStage } from './preview-stage';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Game9K Studio', robots: { index: false, follow: false } };

/** Doc 70 §5 · /studio/preview/<submission>: the studio's private trial link. Anyone outside the studio gets "not found". */
export default async function StudioPreviewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const viewer = await currentViewer();
    if (!viewer) redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/studio/preview/${id}`)}`);
    const game = await privatePreview(id, viewer);
    if (!game) notFound();
    return (
        <main className="min-h-screen bg-background">
            <h1 className="sr-only">{game.title}</h1>
            <PreviewStage title={game.title} url={game.url} />
        </main>
    );
}
