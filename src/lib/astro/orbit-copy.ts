/**
 * Tuần lễ Ba Vật Thể · the Vietnamese words of an orbit share card, for link previews (crawlers send
 * no language) and the card picture. Never a real name: the player's own username or "Bạn của bạn".
 */

import type { Outcome, PresetId } from './three-body';

export const ORBIT_MOTTO = 'Bài toán ba vật thể: Newton chưa giải xong';

export const PRESET_VI: Record<PresetId, string> = {
    'sun-earth-moon': 'Mặt Trời – Trái Đất – Mặt Trăng',
    'alpha-centauri': 'Hệ sao gần nhất: Alpha Centauri A, B và Proxima',
    'figure-eight': 'Quỹ đạo hình số 8',
    'cold-block': 'Lái Khối Lạnh (hư cấu) về phía Mặt Trời',
};

export const OUTCOME_VI: Record<Outcome, string> = {
    stable: 'cả ba vẫn ở cùng nhau tới cuối',
    escape: 'một vật thể bay ra xa',
    collision: 'hai vật thể chạm nhau',
    stopped: 'quá nhiều vòng sít nhau, dừng sớm',
    comet: 'nhờ Sao Mộc kéo lệch, nó thành sao chổi rồi bay đi',
    missed: 'chưa tới gần Mặt Trời, thử lại nhé',
};

export interface OrbitCard {
    title: string;
    headline: string;
    line: string;
    description: string;
}

export function orbitCopy(preset: PresetId, outcome: Outcome, who: string | null): OrbitCard {
    const headline = `${who ?? 'Bạn của bạn'} vừa thử một quỹ đạo ba vật thể`;
    const line = `${PRESET_VI[preset]}: ${OUTCOME_VI[outcome]}`;
    return {
        title: `${headline} · ${line}`,
        headline,
        line,
        description: `${ORBIT_MOTTO}. Kéo, đổi khối lượng, bấm chạy trong Phòng thí nghiệm ba vật thể trên Game9K. Không phí, không giải thưởng.`,
    };
}
