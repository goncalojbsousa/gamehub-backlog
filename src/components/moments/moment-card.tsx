'use client';

/**
 * Khoảnh khắc Game9K: the card, drawn from data on the viewer's device (doc 48 §2). No picture is
 * stored anywhere: the game's cover comes through cardImageUrl like every game card, Chip is one
 * of the brand SVGs, a scene is drawn again by the small renderers below. The same card is the
 * sender's preview and what each member sees once.
 */

import { GameCover } from '@/src/components/play/game-cover';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { chipPoseSrc, type ChipPose, type MomentGame, type MomentKind, type MomentNote, type MomentScene, type Scene2048, type SceneGomoku } from '@/src/lib/moments/shared';

export interface CardData {
    kind: MomentKind;
    game: MomentGame;
    nickname: string;
    score: number | null;
    isRecord: boolean;
    chipPose: ChipPose | null;
    scene: MomentScene | null;
    note: MomentNote;
}

const TILE: Record<number, string> = {
    0: 'bg-color_hover',
    2: 'bg-amber-50 text-stone-800',
    4: 'bg-amber-100 text-stone-800',
    8: 'bg-orange-300 text-stone-900',
    16: 'bg-orange-400 text-stone-900',
    32: 'bg-orange-500 text-white',
    64: 'bg-red-500 text-white',
    128: 'bg-yellow-300 text-stone-900',
    256: 'bg-yellow-400 text-stone-900',
    512: 'bg-yellow-500 text-stone-900',
    1024: 'bg-lime-400 text-stone-900',
    2048: 'bg-emerald-500 text-white',
};

function Board2048({ scene }: { scene: Scene2048 }) {
    return (
        <div role="img" aria-label="2048" className="grid aspect-square w-full max-w-[15rem] grid-cols-4 gap-1.5 rounded-xl bg-stone-300 p-1.5 dark:bg-stone-700">
            {scene.g.map((v, i) => (
                <span key={i} className={`flex items-center justify-center rounded-md text-sm font-bold tabular-nums sm:text-base ${TILE[v] ?? 'bg-emerald-700 text-white'}`}>
                    {v || ''}
                </span>
            ))}
        </div>
    );
}

function BoardGomoku({ scene }: { scene: SceneGomoku }) {
    const win = new Set(scene.w ?? []);
    const cells = scene.b.split('');
    const u = 10;
    const w = scene.c * u;
    const h = scene.r * u;
    return (
        <svg role="img" aria-label="Gomoku" viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[15rem] rounded-xl bg-amber-100 dark:bg-amber-200" style={{ aspectRatio: `${scene.c} / ${scene.r}` }}>
            <g className="stroke-amber-700/40" strokeWidth={0.4}>
                {Array.from({ length: scene.r }, (_, i) => (
                    <line key={`r${i}`} x1={u / 2} x2={w - u / 2} y1={u * i + u / 2} y2={u * i + u / 2} />
                ))}
                {Array.from({ length: scene.c }, (_, i) => (
                    <line key={`c${i}`} y1={u / 2} y2={h - u / 2} x1={u * i + u / 2} x2={u * i + u / 2} />
                ))}
            </g>
            {cells.map((v, i) => {
                if (v === '.') return null;
                const cx = (i % scene.c) * u + u / 2;
                const cy = Math.floor(i / scene.c) * u + u / 2;
                const r = u * 0.34;
                const hot = win.has(i);
                return v === 'x' ? (
                    <g key={i} className={hot ? 'stroke-red-600' : 'stroke-blue-700'} strokeWidth={hot ? 1.8 : 1.3} strokeLinecap="round">
                        <line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} />
                        <line x1={cx + r} y1={cy - r} x2={cx - r} y2={cy + r} />
                    </g>
                ) : (
                    <circle key={i} cx={cx} cy={cy} r={r} fill="none" className={hot ? 'stroke-red-600' : 'stroke-stone-800'} strokeWidth={hot ? 1.8 : 1.3} />
                );
            })}
        </svg>
    );
}

export function SceneView({ gameSlug, scene }: { gameSlug: string; scene: MomentScene }) {
    if (gameSlug === 'g9k-2048' && 'g' in scene) return <Board2048 scene={scene} />;
    if (gameSlug === 'g9k-co-caro' && 'b' in scene) return <BoardGomoku scene={scene} />;
    return null;
}

export function MomentCard({ data, className = '' }: { data: CardData; className?: string }) {
    const { t, locale } = useLanguage();
    return (
        <figure className={`overflow-hidden rounded-2xl border border-border_detail bg-color_main shadow-lg ${className}`}>
            <div className="relative">
                <GameCover title={data.game.title} src={data.game.image} width={400} height={225} decoding="async" className="aspect-[16/9] w-full object-cover" draggable={false} />
                <span className="absolute left-2 top-2 max-w-[85%] truncate rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
                    {data.nickname} · {data.game.title}
                </span>
            </div>
            <div className="flex flex-col items-center gap-3 px-4 py-5 text-center">
                {data.kind === 'SCORE' && data.score !== null ? (
                    <>
                        <p className="text-4xl font-black tabular-nums text-color_text sm:text-5xl">{t('moment.points', { score: data.score.toLocaleString(locale) })}</p>
                        {data.isRecord ? (
                            <p className="rounded-full bg-amber-300 px-3 py-1 text-sm font-semibold text-stone-900">★ {t('moment.record', { name: data.nickname })}</p>
                        ) : null}
                    </>
                ) : null}
                {data.kind === 'CHEER' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={chipPoseSrc(data.chipPose ?? 'cheer')} alt="Chip" width={128} height={128} className="h-28 w-28 sm:h-32 sm:w-32" draggable={false} />
                ) : null}
                {data.kind === 'SCENE' && data.scene ? <SceneView gameSlug={data.game.id} scene={data.scene} /> : null}
                <figcaption className="text-lg font-semibold text-color_text">“{t(`moment.note.${data.note}` as TranslationKey)}”</figcaption>
            </div>
        </figure>
    );
}
