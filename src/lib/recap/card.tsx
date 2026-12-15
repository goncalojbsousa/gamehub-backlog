/**
 * B5 · The yearly recap as an image (next/og). Two shapes: a 1080×1920
 * story card the player downloads or shares, and the 1200×630 preview a
 * RECAP link shows in Zalo or Messenger. Public numbers only: no play time,
 * no skill scores, no real name (D3).
 */

import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import type { YearRecapPublic } from '@/src/lib/recap/window';

const SKILL_VI: Record<string, string> = {
    MEMORY: 'Trí nhớ',
    LOGIC: 'Logic',
    REFLEX: 'Phản xạ',
    LANGUAGE: 'Ngôn ngữ',
    MATH: 'Tính nhẩm',
    CREATIVITY: 'Sáng tạo',
};

const nf = (n: number) => n.toLocaleString('vi-VN');

export const STORY_SIZE = { width: 1080, height: 1920 };
export const OG_SIZE = { width: 1200, height: 630 };

function stats(r: YearRecapPublic): Array<[string, string]> {
    return [
        [nf(r.rounds), 'lượt chơi'],
        [nf(r.gamesPlayed), 'game đã chơi'],
        [nf(r.daysPlayed), 'ngày có chơi'],
        [nf(r.newRecords), 'kỷ lục mới'],
        [nf(r.longestStreak), 'ngày chuỗi dài nhất'],
    ];
}

export function recapHeadline(recap: YearRecapPublic, nickname: string | null): string {
    return nickname ? `Năm ${recap.year} của ${nickname}` : `Năm ${recap.year} trên Game9K`;
}

export async function recapImage(recap: YearRecapPublic, nickname: string | null, shape: 'story' | 'og'): Promise<ImageResponse> {
    const headline = recapHeadline(recap, nickname);
    const skill = recap.topSkill ? SKILL_VI[recap.topSkill] ?? null : null;
    const list = stats(recap);
    const text = `GAME9K ${headline} ${list.map(([a, b]) => `${a} ${b}`).join(' ')} ${recap.topGames.map((g) => g.title).join(' ')} Game chơi nhiều nhất Kỹ năng nổi bật ${skill ?? ''} Chơi ngay, không cần cài đặt 0123456789.`;
    const font = await loadFont(text);
    const fonts = font ? [{ name: 'Vietnam', data: font, weight: 700 as const, style: 'normal' as const }] : undefined;
    const base = {
        width: '100%',
        height: '100%',
        display: 'flex',
        color: 'white',
        fontFamily: font ? 'Vietnam' : 'sans-serif',
        background: 'linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #7c3aed 100%)',
    } as const;

    if (shape === 'og') {
        return new ImageResponse(
            (
                <div style={{ ...base, flexDirection: 'column', justifyContent: 'space-between', padding: 56 }}>
                    <div style={{ display: 'flex', fontSize: 36, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#c4b5fd' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', fontSize: 64, lineHeight: 1.1 }}>{headline}</div>
                    <div style={{ display: 'flex', gap: 28 }}>
                        {list.slice(0, 4).map(([n, label]) => (
                            <div key={label} style={{ display: 'flex', flexDirection: 'column', flex: 1, background: 'rgba(255,255,255,0.12)', borderRadius: 24, padding: '20px 24px' }}>
                                <span style={{ fontSize: 60, lineHeight: 1 }}>{n}</span>
                                <span style={{ fontSize: 26, color: '#ddd6fe', marginTop: 8 }}>{label}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', fontSize: 30, color: '#fde68a' }}>Chơi ngay, không cần cài đặt</div>
                </div>
            ),
            { ...OG_SIZE, fonts }
        );
    }

    return new ImageResponse(
        (
            <div style={{ ...base, flexDirection: 'column', padding: '120px 96px 110px' }}>
                <div style={{ display: 'flex', fontSize: 56, letterSpacing: 3 }}>
                    GAME<span style={{ color: '#c4b5fd' }}>9K</span>
                </div>
                <div style={{ display: 'flex', fontSize: 92, lineHeight: 1.08, marginTop: 72 }}>{headline}</div>
                <div style={{ display: 'flex', flexDirection: 'column', marginTop: 72, gap: 28 }}>
                    {list.map(([n, label]) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
                            <span style={{ fontSize: 120, lineHeight: 1, minWidth: 300 }}>{n}</span>
                            <span style={{ fontSize: 44, color: '#ddd6fe' }}>{label}</span>
                        </div>
                    ))}
                </div>
                {recap.topGames.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', marginTop: 80 }}>
                        <span style={{ fontSize: 36, color: '#c4b5fd' }}>Game chơi nhiều nhất</span>
                        {recap.topGames.map((g, i) => (
                            <span key={g.slug} style={{ display: 'flex', fontSize: 48, marginTop: 16 }}>{`${i + 1}. ${g.title}`}</span>
                        ))}
                    </div>
                ) : null}
                {skill ? (
                    <div style={{ display: 'flex', fontSize: 44, marginTop: 56 }}>
                        <span style={{ color: '#c4b5fd', marginRight: 16 }}>Kỹ năng nổi bật</span>
                        {skill}
                    </div>
                ) : null}
                <div style={{ display: 'flex', flex: 1 }} />
                <div style={{ display: 'flex', fontSize: 40, color: '#fde68a' }}>Chơi ngay, không cần cài đặt</div>
            </div>
        ),
        { ...STORY_SIZE, fonts }
    );
}
