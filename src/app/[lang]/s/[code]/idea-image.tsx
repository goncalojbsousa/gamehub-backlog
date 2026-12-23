import { ImageResponse } from 'next/og';
import type { IdeaCard } from '@/src/lib/game-voice/copy';
import { loadFont, loadSvg } from '@/src/lib/og/assets';
import { OgLogo } from '@/src/lib/og/logo';
import { requestBase } from '@/src/lib/share/meta';

/** Chip's drawing is square; its outstretched paw is here, as a share of the side. */
const CHIP = { size: 430, left: 24, top: 186, paw: 0.9 };

/**
 * Góp ý theo từng game (doc 95) · the picture of a shared idea (1200×630): Chip holds a board with the
 * idea on it. Only the Game9K team's words and the game's name, never a player's.
 */
export async function ideaImage(card: IdeaCard, game: string, size: { width: number; height: number }) {
    const font = await loadFont(`GAME9K ${card.lead} ${card.idea} ${card.call} ${game}`);
    const chip = await loadSvg('/brand/chip-fox/chip-point.svg', await requestBase());
    const boardLeft = Math.round(CHIP.left + CHIP.size * (CHIP.paw - 0.03));
    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: card.done ? 'linear-gradient(135deg, #052e2b 0%, #065f46 60%, #0f766e 100%)' : 'linear-gradient(135deg, #0b1026 0%, #1e1b4b 55%, #1e3a8a 100%)', color: 'white', fontFamily: font ? 'Vietnam' : 'sans-serif' }}>
                <div style={{ position: 'absolute', left: 48, top: 44, display: 'flex' }}>
                    <OgLogo height={56} />
                </div>
                <div
                    style={{
                        position: 'absolute',
                        left: boardLeft,
                        top: 136,
                        width: size.width - boardLeft - 48,
                        height: 352,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        padding: '0 48px 0 64px',
                        borderRadius: 28,
                        background: '#fff7ed',
                        border: '10px solid #b45309',
                        color: '#1e1b4b',
                    }}
                >
                    <div style={{ display: 'flex', fontSize: card.lead.length > 30 ? 28 : 32, color: card.done ? '#047857' : '#9a3412' }}>{card.lead}</div>
                    <div style={{ display: 'flex', fontSize: card.idea.length > 48 ? 48 : card.idea.length > 28 ? 58 : 68, lineHeight: 1.15, marginTop: 14 }}>{card.idea}</div>
                </div>
                {chip ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={chip} width={CHIP.size} height={CHIP.size} style={{ position: 'absolute', left: CHIP.left, top: CHIP.top }} alt="" />
                ) : null}
                <div style={{ position: 'absolute', left: boardLeft + 8, right: 48, bottom: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 40, color: '#fde68a' }}>{card.call}</span>
                    <span style={{ fontSize: 26, color: '#e0e7ff' }}>{game.length > 26 ? `${game.slice(0, 25).trimEnd()}…` : game}</span>
                </div>
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700, style: 'normal' }] : undefined }
    );
}
