/**
 * A2 · The Vietnamese name of each appointment, for link previews (crawlers send no language)
 * and the share card. The pages use the `astro.kind.*` strings of the 12 languages.
 */

import { stageOf, STAGES, type StageId } from '@/src/lib/journey/stages';
import { vnClock, type AstroEvent } from './events';

const nameOf = (id: StageId) => STAGES.find((s) => s.id === id)?.vi ?? id;

export function eventTitleVi(e: AstroEvent): string {
    switch (e.kind) {
        case 'perihelion':
            return 'Trái Đất ở gần Mặt Trời nhất (cận nhật)';
        case 'aphelion':
            return 'Trái Đất ở xa Mặt Trời nhất (viễn nhật)';
        case 'march-equinox':
            return 'Xuân phân';
        case 'june-solstice':
            return 'Hạ chí';
        case 'september-equinox':
            return 'Thu phân';
        case 'december-solstice':
            return 'Đông chí';
        case 'opposition':
            return `${nameOf(e.planets?.[0] ?? 'mars')} xung đối`;
        case 'parade':
            return `Diễu hành hành tinh: ${(e.planets ?? []).map(nameOf).join(', ')} thẳng hàng`;
        case 'eclipse-solar-total':
            return 'Nhật thực toàn phần';
        case 'eclipse-solar-annular':
            return 'Nhật thực hình khuyên';
        case 'eclipse-lunar-total':
            return 'Nguyệt thực toàn phần';
        case 'eclipse-lunar-partial':
            return 'Nguyệt thực một phần';
        case 'eclipse-lunar-penumbral':
            return 'Nguyệt thực nửa tối';
        default:
            return 'Hẹn giờ thiên văn';
    }
}

export interface MomentCard {
    title: string;
    headline: string;
    when: string;
    description: string;
}

export const ASTRO_MOTTO = 'Thiên văn là cuộc hẹn, không phải xổ số';

/** "Mình đã ở đó: Sao Hỏa xung đối · 19/02/2027 22:42 giờ Việt Nam". Never a real name. */
export function momentCopy(e: AstroEvent, who: string | null): MomentCard {
    const name = eventTitleVi(e);
    const when = `${vnClock(e.at)} giờ Việt Nam`;
    const headline = `${who ?? 'Bạn của bạn'} đã ở đó: ${name}`;
    return {
        title: `${headline} · ${when}`,
        headline,
        when,
        description: `${ASTRO_MOTTO}. Hẹn giờ cùng nhóm trên Game9K, mở cảnh 3D đúng lúc là có huy hiệu "Tôi đã ở đó".`,
    };
}

export { stageOf };
