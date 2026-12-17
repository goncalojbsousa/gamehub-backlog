'use client';

/**
 * H3 on a hub page: plays the newest unseen moment once, marks every unseen moment of the ship as
 * seen when it closes (watched, skipped, or left to share), and opens the share sheet on request.
 * Only mounted on hub pages (group page, /journey, /friends/[id]/journey), never where a game runs.
 */

import { useCallback, useState } from 'react';
import { pickMoment, type JourneyPayload, type StampOut } from './model';
import { JourneyMoment } from './journey-moment';
import { JourneyShare } from './journey-share';

export function MomentHost({ data, base, markSeen }: { data: JourneyPayload; base: string; markSeen: (ids: number[]) => Promise<void> }) {
    const [sharing, setSharing] = useState<StampOut | null>(null);
    const moment = pickMoment(data.moments);
    const ids = data.moments.map((m) => m.id).join(',');

    const close = useCallback(() => {
        void markSeen(ids ? ids.split(',').map(Number) : []);
    }, [ids, markSeen]);

    return (
        <>
            {moment ? (
                <JourneyMoment
                    moment={moment}
                    ship={data.ship}
                    base={base}
                    onClose={close}
                    onShare={() => {
                        setSharing(moment);
                        close();
                    }}
                />
            ) : null}
            {sharing ? <JourneyShare ship={data.ship} stamp={sharing} onClose={() => setSharing(null)} /> : null}
        </>
    );
}
