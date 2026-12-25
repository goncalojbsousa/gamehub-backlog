import { recapHeadline } from '@/src/lib/recap/card';
import type { YearRecapPublic } from '@/src/lib/recap/window';

/** Link-preview text for a RECAP share (Vietnamese, like the other previews). */
export function recapCopy(recap: YearRecapPublic, nickname: string | null): { title: string; description: string; gameTitle: string | null } {
    const nf = (n: number) => n.toLocaleString('vi-VN');
    return {
        title: recapHeadline(recap, nickname),
        description: `${nf(recap.rounds)} lượt chơi · ${nf(recap.gamesPlayed)} game · ${nf(recap.newRecords)} kỷ lục · chuỗi ${nf(recap.longestStreak)} ngày. Chơi ngay trên Game9K, không cần cài đặt.`,
        gameTitle: null,
    };
}
