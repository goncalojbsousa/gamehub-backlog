import type { BuildStatus } from '@/src/lib/studio/builds';
import type { Tone } from '@/src/components/studio-ui';

/** The pill colour of each build status, on the studio page and the admin queue. */
export const BUILD_TONE: Record<BuildStatus, Tone> = {
    SUBMITTED: 'neutral',
    IN_QA: 'info',
    TESTING: 'progress',
    LIVE: 'success',
    RETIRED: 'muted',
    ROLLED_BACK: 'danger',
    CHANGES: 'warn',
    REJECTED: 'danger',
    CANCELLED: 'muted',
};
