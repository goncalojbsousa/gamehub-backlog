'use client';

/**
 * H1 · J3: share a completed stage. Opens the share sheet (Zalo first, QR) with a JOURNEY link
 * that names the stage row; nothing is made until the player taps. A family group is never named.
 */

import dynamic from 'next/dynamic';
import { useLanguage } from '@/src/context/languageContext';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { stageId, type JourneyPayload, type StampOut } from './model';
import { stageKey } from './journey-panel';

const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

export function JourneyShare({ ship, stamp, onClose }: { ship: JourneyPayload['ship']; stamp: StampOut; onClose: () => void }) {
    const { t } = useLanguage();
    const who = ship.kind === 'PLAYER' ? t('j3.share.me') : ship.family || !ship.name ? t('j3.share.family') : t('j3.share.group', { name: ship.name });
    const text = t('j3.share.text', { who, stage: t(stageKey(stageId(stamp.stage))), n: stamp.stage, total: STAGE_COUNT });
    return <ShareSheet target={{ kind: 'JOURNEY', score: stamp.id, text, title: text }} surface="journey" onClose={onClose} />;
}
