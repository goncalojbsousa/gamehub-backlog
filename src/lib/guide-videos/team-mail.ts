/**
 * A submitted guide video lands in the admin queue (doc 159) and the team gets one mail about it, at the site
 * mailbox first (src/lib/mail/two-step.ts). The mail carries only the game, the topic and the video link:
 * who sent it stays in the database, exactly as the queue never shows it. Server only.
 */
import { sendToTeam } from '@/src/lib/mail/two-step';
import { watchUrl, type GuideInput } from './rules';

/** Best effort, never throws: a refused mail must not refuse the submission it announces. */
export async function notifyGuideVideo(input: GuideInput): Promise<void> {
    try {
        await sendToTeam('guide-video', {
            subject: `[Game9K] Video hướng dẫn mới chờ duyệt: ${input.slug}`,
            text: [
                `Game: ${input.slug}`,
                `Loại: ${input.topic}`,
                `Video: ${watchUrl(input.videoId)}`,
                '',
                'Xem hết video rồi duyệt ở Bảng quản trị › Video hướng dẫn.',
            ].join('\n'),
        });
    } catch {
        /* the queue itself is the record; the mail is only the bell */
    }
}
