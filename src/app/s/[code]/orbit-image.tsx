import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import { ORBIT_MOTTO, type OrbitCard } from '@/src/lib/astro/orbit-copy';
import { PRESETS, runAll, type BodyInit, type PresetId } from '@/src/lib/astro/three-body';

/**
 * Phòng thí nghiệm quỹ đạo · the picture of an orbit card (1200×630): the paths the three bodies took,
 * worked out again on the server from the run's starting bodies with the lab's own integrator,
 * seen from above (X right, Y up), scaled to fit.
 */
export async function orbitImage(card: OrbitCard, preset: PresetId, bodies: BodyInit[], size: { width: number; height: number }) {
    const text = `GAME9K ${card.headline} ${card.line} ${ORBIT_MOTTO} 0123456789·–`;
    const font = await loadFont(text);
    const p = PRESETS[preset];
    const run = runAll(p, bodies, 240);
    const box = 500;
    let reach = 0;
    for (const s of run.trail) for (const b of s) reach = Math.max(reach, Math.abs(b.x), Math.abs(b.y));
    const k = (box / 2 - 20) / (reach || 1);
    const paths = p.looks.map((look, i) => ({
        color: look.color,
        d: run.trail.map((s, j) => `${j ? 'L' : 'M'}${(box / 2 + s[i].x * k).toFixed(1)},${(box / 2 - s[i].y * k).toFixed(1)}`).join(''),
        end: run.trail[run.trail.length - 1][i],
        r: look.px,
    }));
    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', background: 'radial-gradient(circle at 72% 50%, #1e1b4b 0%, #0b1026 55%, #050816 100%)', color: 'white', fontFamily: font ? 'Vietnam' : 'sans-serif', padding: 56 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 28 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#fcd34d' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', fontSize: card.headline.length > 46 ? 44 : 52, lineHeight: 1.12 }}>{card.headline}</div>
                        <div style={{ display: 'flex', fontSize: 32, marginTop: 24, color: '#fde68a' }}>{card.line}</div>
                    </div>
                    <div style={{ display: 'flex', fontSize: 26, color: '#c7d2fe', fontStyle: 'italic' }}>{ORBIT_MOTTO}</div>
                </div>
                <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} style={{ alignSelf: 'center' }}>
                    {paths.map((path, i) => (
                        <path key={`p${i}`} d={path.d} fill="none" stroke={path.color} strokeWidth={3} strokeOpacity={0.85} />
                    ))}
                    {paths.map((path, i) => (
                        <circle key={`c${i}`} cx={box / 2 + path.end.x * k} cy={box / 2 - path.end.y * k} r={path.r * 1.6} fill={path.color} />
                    ))}
                </svg>
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700, style: 'normal' }] : undefined }
    );
}
