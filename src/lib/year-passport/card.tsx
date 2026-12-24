/**
 * Hộ chiếu Game9K as a picture (next/og, doc 138): 1080×1920 for a story, 1080×1080 for a post, and the
 * 1200×630 preview of a public link. Drawn from a YearPassport only, which carries no id, email,
 * birth year or play time; `name` is the self-chosen name of a public profile, or null.
 * Vietnamese, like every link preview (crawlers send no language).
 */

import { ImageResponse } from 'next/og';
import { STAGE_COLORS } from '@/src/components/journey/hub/model';
import vi from '@/src/constants/i18n/vi';
import { levelTitleKey } from '@/src/lib/gamification/rules';
import { gameLookup } from '@/src/lib/catalog/studio';
import { STAGES } from '@/src/lib/journey/stages';
import { loadFont, loadImage, loadSvg } from '@/src/lib/og/assets';
import { shareCover } from '@/src/lib/og/cover';
import { OgLogo } from '@/src/lib/og/logo';
import { requestBase } from '@/src/lib/share/meta';
import type { YearPassport } from './window';

export type PassportShape = 'story' | 'square' | 'og';
const SIZES: Record<PassportShape, { width: number; height: number }> = {
    story: { width: 1080, height: 1920 },
    square: { width: 1080, height: 1080 },
    og: { width: 1200, height: 630 },
};

const nf = (n: number) => n.toLocaleString('vi-VN');
const CALL = 'Chơi ngay, không cần cài đặt';
const GOLD = '#FBBF24';
const INK = '#7C2D12';

export function passportHeadline(p: YearPassport, name: string | null): string {
    return name ? `Hộ chiếu Game9K ${p.year} của ${name}` : `Hộ chiếu Game9K ${p.year}`;
}

/** The numbers worth showing: never a row of zeros. */
export function passportStats(p: YearPassport): Array<[string, string]> {
    const all: Array<[number, string]> = [
        [p.gamesPlayed, 'game đã chơi'],
        [p.planets.length, 'hành tinh'],
        [p.challengeDays, 'ngày thử thách'],
        [p.longestStreak, 'ngày chuỗi dài nhất'],
        [p.records, 'lần vượt kỷ lục của mình'],
        [p.rounds, 'lượt chơi'],
    ];
    return all.filter(([n]) => n > 0).slice(0, 4).map(([n, label]) => [nf(n), label]);
}

/** Link-preview words of a PASSPORT share. */
export function passportCopy(p: YearPassport, name: string | null): { title: string; description: string } {
    const facts = passportStats(p).map(([n, label]) => `${n} ${label}`).join(' · ');
    return { title: passportHeadline(p, name), description: `${facts ? `${facts}. ` : ''}Chơi game trên Game9K để có hộ chiếu của bạn, không cần cài đặt.` };
}

export async function passportImage(p: YearPassport, name: string | null, shape: PassportShape): Promise<ImageResponse> {
    const size = SIZES[shape];
    const base = await requestBase();
    const top = p.topGames[0] ?? null;
    const game = top ? (await gameLookup()).get(top.slug) : undefined;
    const picture = game ? shareCover(game.image) : null;
    const rank = `Cấp ${p.level} · ${(vi as Record<string, string>)[levelTitleKey(p.level)]}`;
    const headline = passportHeadline(p, name);
    const stats = passportStats(p);
    const best = top?.best ? `Kỷ lục của mình: ${nf(top.best)}` : top ? `${nf(top.rounds)} lượt chơi` : '';
    const [cover, chip, font] = await Promise.all([
        picture ? loadImage(new URL(picture.url, base).toString()) : null,
        Promise.all(p.garage.chip.map((f) => loadSvg(`/brand/chip-items/${f}`, base))),
        loadFont(`GAME9K HỘ CHIẾU ${headline} ${rank} ${stats.flat().join(' ')} Game chơi nhiều nhất ${top?.title ?? ''} ${best} ${CALL} 0123456789.,:·★`),
    ]);

    const story = shape === 'story';
    // The book: everything inside is a share of its width.
    const w = story ? 600 : shape === 'square' ? 470 : 370;
    const h = Math.round(w * 1.36);
    const chipW = Math.round(w * 0.62);
    const book = (
        <div style={{ position: 'relative', display: 'flex', width: w + 70, height: h + 30, flexShrink: 0 }}>
            {/* A postcard looks out of the edge. */}
            <div style={{ position: 'absolute', left: w * 0.42, top: h * 0.16, width: w * 0.66, height: w * 0.44, background: '#FFFDF7', border: `${Math.round(w * 0.018)}px solid #E8DFCA`, borderRadius: 10, transform: 'rotate(7deg)', display: 'flex' }}>
                <div style={{ display: 'flex', flex: 1, background: 'linear-gradient(180deg, #A9DBEE 0%, #FDF3DC 60%, #5DB3B0 61%, #5DB3B0 100%)' }} />
            </div>
            <div
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 10,
                    width: w,
                    height: h,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: `${w * 0.09}px ${w * 0.06}px`,
                    borderRadius: `${w * 0.03}px ${w * 0.07}px ${w * 0.07}px ${w * 0.03}px`,
                    background: 'linear-gradient(120deg, #17296b 0%, #2447b8 45%, #1b358c 100%)',
                    boxShadow: '0 30px 70px rgba(0,0,0,0.45)',
                    color: GOLD,
                }}
            >
                {/* The spine. */}
                <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.045, height: h, background: '#12205a', borderRadius: `${w * 0.03}px 0 0 ${w * 0.03}px`, display: 'flex' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <OgLogo height={Math.round(w * 0.1)} />
                    <div style={{ display: 'flex', fontSize: w * 0.085, marginTop: w * 0.04, letterSpacing: w * 0.012 }}>HỘ CHIẾU</div>
                </div>
                <div style={{ display: 'flex', position: 'relative', width: chipW, height: chipW, borderRadius: chipW / 2, border: `${w * 0.012}px solid ${GOLD}`, background: 'rgba(255,255,255,0.10)' }}>
                    {chip.map((src, i) =>
                        // eslint-disable-next-line @next/next/no-img-element
                        src ? <img key={i} src={src} alt="" width={chipW * 0.8} height={chipW * 0.84} style={{ position: 'absolute', left: chipW * 0.09, top: chipW * 0.06 }} /> : null,
                    )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ display: 'flex', fontSize: w * 0.17, lineHeight: 1 }}>{String(p.year)}</div>
                    <div style={{ display: 'flex', fontSize: w * 0.054, marginTop: w * 0.025, color: '#FFF7ED' }}>{rank}</div>
                </div>
            </div>
        </div>
    );

    const tile = story ? 442 : shape === 'square' ? 436 : 262;
    const big = story ? 92 : shape === 'square' ? 60 : 52;
    const numbers = (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: story ? 20 : 14 }}>
            {stats.map(([n, label]) => (
                <div key={label} style={{ display: 'flex', flexDirection: 'column', width: tile, padding: story ? '22px 28px' : '14px 18px', borderRadius: 22, background: '#FFF7ED', color: INK }}>
                    <span style={{ fontSize: big, lineHeight: 1, color: '#C2410C' }}>{n}</span>
                    <span style={{ fontSize: story ? 32 : 22, marginTop: 8 }}>{label}</span>
                </div>
            ))}
        </div>
    );
    const dot = story ? 62 : 34;
    const planets = p.planets.length ? (
        <div style={{ display: 'flex', gap: story ? 20 : 10 }}>
            {STAGES.filter((s) => p.planets.includes(s.n)).map((s) => {
                const [a, b, c] = STAGE_COLORS[s.id];
                return <div key={s.id} style={{ display: 'flex', width: dot, height: dot, borderRadius: dot / 2, background: `radial-gradient(circle at 32% 30%, ${a} 0%, ${b} 55%, ${c} 100%)` }} />;
            })}
        </div>
    ) : null;
    const favourite = top ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: story ? 28 : 18 }}>
            {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" width={story ? 210 : 116} height={story ? 158 : 88} style={{ borderRadius: 18, objectFit: 'cover' }} />
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span style={{ fontSize: story ? 30 : 20, color: '#BFDBFE' }}>Game chơi nhiều nhất</span>
                <span style={{ fontSize: story ? 44 : 28, lineHeight: 1.15, marginTop: 4 }}>{top.title.length > 34 ? `${top.title.slice(0, 33).trimEnd()}…` : top.title}</span>
                <span style={{ fontSize: story ? 30 : 20, color: '#FDE68A', marginTop: 4 }}>{best}</span>
            </div>
        </div>
    ) : null;

    const page = {
        width: '100%',
        height: '100%',
        display: 'flex',
        color: 'white',
        fontFamily: font ? 'Vietnam' : 'sans-serif',
        background: 'radial-gradient(circle at 50% 30%, #3b4bb0 0%, #1e1b4b 55%, #0b1026 100%)',
    } as const;
    const title = <div style={{ display: 'flex', fontSize: story ? 60 : shape === 'square' ? 50 : 40, lineHeight: 1.15 }}>{headline}</div>;
    const call = <div style={{ display: 'flex', fontSize: story ? 38 : 26, color: '#FDE68A' }}>{CALL}</div>;
    const options = { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700 as const, style: 'normal' as const }] : undefined };

    if (story) {
        return new ImageResponse(
            (
                <div style={{ ...page, flexDirection: 'column', justifyContent: 'space-between', padding: '96px 88px 100px' }}>
                    {title}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>{book}</div>
                    {numbers}
                    {planets}
                    {favourite}
                    {call}
                </div>
            ),
            options,
        );
    }
    if (shape === 'square') {
        return new ImageResponse(
            (
                <div style={{ ...page, flexDirection: 'column', justifyContent: 'space-between', padding: '56px 48px' }}>
                    {title}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {book}
                        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 26 }}>
                            {numbers}
                            {planets}
                        </div>
                    </div>
                    {favourite}
                    {call}
                </div>
            ),
            options,
        );
    }
    return new ImageResponse(
        (
            <div style={{ ...page, alignItems: 'center', gap: 24, padding: '40px 48px' }}>
                {book}
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 24 }}>
                    {title}
                    {numbers}
                    {call}
                </div>
            </div>
        ),
        options,
    );
}
