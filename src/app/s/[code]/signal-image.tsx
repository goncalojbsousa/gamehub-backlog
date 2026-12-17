import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import { CHAPTERS } from '@/src/lib/four-signals/campaign';
import { SIGNALS_MOTTO, SIGNALS_TITLE, type SignalCard } from '@/src/lib/four-signals/copy';

/**
 * "Bốn tín hiệu" · the picture of a word card (1200×630): the four corners around the "?", the
 * shared word lit, the others faint (the card never reveals words the sharer has not decoded).
 */
export async function signalImage(card: SignalCard, size: { width: number; height: number }) {
    const text = `GAME9K ${card.headline} ${SIGNALS_TITLE} ${SIGNALS_MOTTO} ${CHAPTERS.map((c) => c.word).join(' ')} Chương ?·0123456789`;
    const font = await loadFont(text);
    const box = (n: number) => {
        const c = CHAPTERS[n - 1];
        const lit = n === card.chapter;
        return (
            <div
                key={c.n}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 210,
                    height: 92,
                    borderRadius: 18,
                    border: lit ? '3px solid #fde68a' : '2px dashed rgba(255,255,255,0.25)',
                    background: lit ? 'rgba(253,230,138,0.14)' : 'rgba(255,255,255,0.04)',
                    color: lit ? '#fde68a' : 'rgba(255,255,255,0.3)',
                }}
            >
                <span style={{ fontSize: 18 }}>{`Chương ${c.n}`}</span>
                <span style={{ fontSize: lit ? 30 : 24, marginTop: 4 }}>{lit ? c.word : '· · ·'}</span>
            </div>
        );
    };
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    background: 'radial-gradient(circle at 72% 50%, #1e1b4b 0%, #0b1026 55%, #030712 100%)',
                    color: 'white',
                    fontFamily: font ? 'Vietnam' : 'sans-serif',
                    padding: 56,
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 28 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#a5b4fc' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', fontSize: 30, color: '#c7d2fe' }}>{SIGNALS_TITLE}</div>
                        <div style={{ display: 'flex', fontSize: card.headline.length > 36 ? 48 : 56, lineHeight: 1.12, marginTop: 10 }}>{card.headline}</div>
                        <div style={{ display: 'flex', fontSize: 30, marginTop: 24, color: '#fde68a', fontStyle: 'italic' }}>{`“${SIGNALS_MOTTO}”`}</div>
                    </div>
                    <div style={{ display: 'flex', fontSize: 26, color: '#e0e7ff' }}>21/12 – 17/01 · game9k</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', width: 470, alignSelf: 'center', height: 420 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        {box(1)}
                        {box(2)}
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 120,
                            height: 120,
                            borderRadius: 60,
                            border: '3px dashed rgba(165,180,252,0.6)',
                            fontSize: 72,
                            color: '#a5b4fc',
                        }}
                    >
                        ?
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        {box(3)}
                        {box(4)}
                    </div>
                </div>
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, style: 'normal' }] : [] }
    );
}
