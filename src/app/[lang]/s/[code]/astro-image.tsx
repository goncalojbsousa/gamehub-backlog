import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import { ASTRO_MOTTO, type MomentCard } from '@/src/lib/astro/copy';
import type { AstroEvent } from '@/src/lib/astro/events';
import { BY_DISTANCE, LOOKS, bodyPosition, scaled } from '@/src/components/journey/solar/bodies';

/**
 * A2 · The picture of a moment card (1200×630): the Solar System seen from above at the very
 * minute of the event (true directions, "Dễ nhìn" distances), the bodies of the event lit and the
 * others dim, with who was there and when. Drawn from the same JPL positions as the 3D scene.
 */
export async function astroImage(card: MomentCard, event: AstroEvent, size: { width: number; height: number }) {
    const text = `GAME9K ${card.headline} ${card.when} ${ASTRO_MOTTO} Dễ nhìn hướng thật, khoảng cách nén 0123456789·`;
    const font = await loadFont(text);
    const at = new Date(event.at);
    const box = 500;
    const c = box / 2;
    const dots = BY_DISTANCE.filter((id) => id !== 'moon').map((id) => {
        const p = scaled(bodyPosition(id, at), 'easy', c - 26);
        const lit = event.bodies.includes(id);
        const r = id === 'sun' ? 22 : lit ? 13 : 8;
        return { id, x: c + p.x - r, y: c - p.y - r, r, lit, color: LOOKS[id].color };
    });
    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', background: 'radial-gradient(circle at 72% 50%, #1e1b4b 0%, #0b1026 55%, #050816 100%)', color: 'white', fontFamily: font ? 'Vietnam' : 'sans-serif', padding: 56 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 28 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#fcd34d' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', fontSize: card.headline.length > 46 ? 44 : 54, lineHeight: 1.12 }}>{card.headline}</div>
                        <div style={{ display: 'flex', fontSize: 34, marginTop: 24, color: '#fde68a' }}>{card.when}</div>
                        <div style={{ display: 'flex', fontSize: 28, marginTop: 24, color: '#c7d2fe', fontStyle: 'italic' }}>{`“${ASTRO_MOTTO}”`}</div>
                    </div>
                    <div style={{ display: 'flex', fontSize: 22, color: '#a5b4fc' }}>Dễ nhìn: hướng thật, khoảng cách nén</div>
                </div>
                <div style={{ position: 'relative', display: 'flex', width: box, height: box, alignSelf: 'center', borderRadius: box / 2, background: 'rgba(255,255,255,0.04)' }}>
                    {dots.map((d) => (
                        <div
                            key={d.id}
                            style={{
                                position: 'absolute',
                                left: d.x,
                                top: d.y,
                                width: d.r * 2,
                                height: d.r * 2,
                                borderRadius: d.r,
                                background: d.color,
                                opacity: d.lit || d.id === 'sun' ? 1 : 0.35,
                                boxShadow: d.lit ? `0 0 24px ${d.color}` : 'none',
                            }}
                        />
                    ))}
                </div>
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700, style: 'normal' }] : undefined }
    );
}
