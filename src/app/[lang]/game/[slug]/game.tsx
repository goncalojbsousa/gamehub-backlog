'use client'

import { Footer } from "@/src/components/footer";
import { GameInfo } from "@/src/components/game-info";
import { GamePageContent } from "@/src/components/game-page-content";
import { MobileFold, type GameFold } from "@/src/components/mobile-fold";
import ScreenshotViewer from "@/src/components/game-screenshot-viewer";
import { Navbar } from "@/src/components/navbar/navbar";
import { ShareButtons } from "@/src/components/share-buttons";
import { GameReviews } from "@/src/components/game-reviews";
import { categories } from "@/src/constants/categories";
import { translateTaxonomy } from "@/src/constants/taxonomyLabels";
import { getScreenShotImageUrl } from "@/src/utils/utils";
import { useState, type ReactNode } from "react";
import { IoGameControllerOutline } from "react-icons/io5";
import { CiPlay1 } from "react-icons/ci";
import Link from "@/src/components/locale-link";
import { FaList, FaPause } from "react-icons/fa6";
import { useUser } from "@/src/context/userContext";
import { checkIsAuthenticated } from "@/src/lib/auth/checkIsAuthenticated";
import { useLanguage } from "@/src/context/languageContext";
import { AskChipButton } from "@/src/components/chip-talk/ask-chip-button";
import type { TalkMode } from "@/src/lib/chip/talk";

interface GamePageProps {
    game: Game;
    userGameStatus: UserGameStatus | null;
    /** The same game in Game9K's own catalogue: the page must not be a dead end (tester report 2026-12). */
    playHref?: string | null;
    /** Catalogue id of the same game, so Hỏi Chip can answer from the selection. */
    playId?: string | null;
    /** CHIP_TALK on the server (doc 39). */
    chipTalk?: TalkMode;
    /** "Game giáo dục" and "Bài khác của Chip", drawn on the server. */
    education?: ReactNode;
    news?: ReactNode;
}

export const GamePage: React.FC<GamePageProps> = ({ game, userGameStatus, playHref, playId = null, chipTalk = 'rules', education = null, news }) => {
    const { isAuthenticated } = useUser();
    const { t, locale } = useLanguage();
    const [selectedScreenshot, setSelectedScreenshot] = useState(game.screenshots?.[0] || null);
    const [currentStatus, setCurrentStatus] = useState(userGameStatus?.status || '');
    const [isUpdating, setIsUpdating] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
    // A7: on phones the four blocks are an accordion, one open at a time.
    const [openFold, setOpenFold] = useState<GameFold | null>(game.summary || game.storyline ? 'about' : 'info');
    const toggleFold = (fold: GameFold) => setOpenFold((cur) => (cur === fold ? null : fold));

    const handleStatusUpdate = async (newStatus: string) => {
        if (isUpdating || !isAuthenticated) return;
        
        // If clicking the same status, remove it (set to empty)
        const statusToSet = currentStatus === newStatus ? '' : newStatus;
        
        setIsUpdating(true);
        setUpdatingStatus(newStatus); // Track which status is being updated
        
        try {
            if (statusToSet === '') {
                // Remove the game status
                const response = await fetch('/api/game/remove-status', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        gameId: game.id,
                    }),
                });

                if (response.ok) {
                    setCurrentStatus('');
                } else {
                    console.error('Failed to remove game status');
                }
            } else {
                // Update the game status
                const response = await fetch('/api/game/update-status', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        gameId: game.id,
                        status: statusToSet,
                    }),
                });

                if (response.ok) {
                    setCurrentStatus(statusToSet);
                } else {
                    console.error('Failed to update game status');
                }
            }
        } catch (error) {
            console.error('Error updating game status:', error);
        } finally {
            setIsUpdating(false);
            setUpdatingStatus(null); // Clear the updating status
        }
    };

    const mainStyle = selectedScreenshot ? {
        backgroundImage: `
            linear-gradient(to bottom, var(--gradient-start), var(--background)),
            url(${getScreenShotImageUrl(selectedScreenshot.url)})
        `,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    } : {};

    return (
        <main className="transition-colors duration-200 pt-16 sm:pt-32 lg:pt-16 relative min-h-screen" style={mainStyle}>
            <Navbar />
            <div className="relative z-10">
                {/* Hero Section */}
                <div className="relative bg-gradient-to-b from-black/20 to-transparent">
                    <div className="container mx-auto px-4 lg:px-8 py-4">
                        {/* Game Header */}
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                    <h1 className="text-3xl lg:text-4xl font-bold text-color_text leading-tight">
                                        {game.name}
                                    </h1>
                                    {game.version_title && (
                                        <span className="text-color_text_sec text-lg hidden md:inline">
                                            ({game.version_title})
                                        </span>
                                    )}
                                </div>
                                
                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                    <span className="px-3 py-1 bg-color_reverse_sec text-color_main rounded-full font-medium">
                                        {translateTaxonomy(categories[game.game_type] || '', locale) || t('game.unknownCategory')}
                                    </span>
                                    {game.first_release_date && (
                                        <span className="text-color_text_sec">
                                            {t('game.releasedYear', { year: new Date(game.first_release_date * 1000).getFullYear() })}
                                        </span>
                                    )}
                                </div>
                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                    {playHref ? (
                                        <Link
                                            href={playHref}
                                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-color_accent px-5 py-2.5 font-semibold text-white shadow-lg transition hover:brightness-110"
                                        >
                                            <CiPlay1 aria-hidden="true" />
                                            {t('play.nav')}
                                        </Link>
                                    ) : null}
                                    {/* Hỏi Chip (doc 39): only on the game page, never while playing. */}
                                    <AskChipButton
                                        source="game"
                                        mode={chipTalk}
                                        target={{ id: playId, name: game.name, genres: (game.genres ?? []).map((g) => g.name), key: `igdb-${game.slug || game.id}` }}
                                    />
                                </div>
                            </div>

                            {/* Status Selection Buttons */}
                            {isAuthenticated && (
                                <div className="flex flex-col gap-4">
                                    <div className="flex flex-wrap gap-3">
                                    {/* Played Button */}
                                    <button
                                        onClick={() => handleStatusUpdate('Played')}
                                        disabled={isUpdating}
                                        className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition duration-200 font-medium ${
                                            currentStatus === 'Played'
                                                ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg scale-105'
                                                : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover hover:border-color_reverse_sec'
                                        } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        title={currentStatus === 'Played' ? t('status.remove') : `${t('status.set')} ${t('status.played')}`}
                                    >
                                        {updatingStatus === 'Played' ? (
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                                        ) : (
                                            <IoGameControllerOutline className="w-5 h-5" />
                                        )}
                                        <span className="text-sm hidden xl:inline">{t('status.played')}</span>
                                    </button>

                                    {/* Playing Button */}
                                    <button
                                        onClick={() => handleStatusUpdate('Playing')}
                                        disabled={isUpdating}
                                        className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition duration-200 font-medium ${
                                            currentStatus === 'Playing'
                                                ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg scale-105'
                                                : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover hover:border-color_reverse_sec'
                                        } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        title={currentStatus === 'Playing' ? t('status.remove') : `${t('status.set')} ${t('status.playing')}`}
                                    >
                                        {updatingStatus === 'Playing' ? (
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                                        ) : (
                                            <CiPlay1 className="w-5 h-5" />
                                        )}
                                        <span className="text-sm hidden xl:inline">{t('status.playing')}</span>
                                    </button>

                                    {/* Dropped Button */}
                                    <button
                                        onClick={() => handleStatusUpdate('Dropped')}
                                        disabled={isUpdating}
                                        className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition duration-200 font-medium ${
                                            currentStatus === 'Dropped'
                                                ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg scale-105'
                                                : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover hover:border-color_reverse_sec'
                                        } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        title={currentStatus === 'Dropped' ? t('status.remove') : `${t('status.set')} ${t('status.dropped')}`}
                                    >
                                        {updatingStatus === 'Dropped' ? (
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                                        ) : (
                                            <FaPause className="w-5 h-5" />
                                        )}
                                        <span className="text-sm hidden xl:inline">{t('status.dropped')}</span>
                                    </button>

                                    {/* Plan to Play Button */}
                                    <button
                                        onClick={() => handleStatusUpdate('Plan to play')}
                                        disabled={isUpdating}
                                        className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition duration-200 font-medium ${
                                            currentStatus === 'Plan to play'
                                                ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg scale-105'
                                                : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover hover:border-color_reverse_sec'
                                        } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        title={currentStatus === 'Plan to play' ? t('status.remove') : `${t('status.set')} ${t('status.planToPlay')}`}
                                    >
                                        {updatingStatus === 'Plan to play' ? (
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                                        ) : (
                                            <FaList className="w-5 h-5" />
                                        )}
                                        <span className="text-sm hidden xl:inline">{t('status.planToPlay')}</span>
                                    </button>
                                </div>

                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="container mx-auto px-4 lg:px-8 py-4">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-8">
                        {/* Game Info Sidebar */}
                        <div className="lg:col-span-1">
                            <MobileFold id="info" title={t('gamepage.foldInfo')} open={openFold === 'info'} onToggle={() => toggleFold('info')}>
                                <GameInfo game={game} />
                            </MobileFold>
                            <div className="mt-6 hidden lg:block">{education}</div>
                        </div>

                        {/* Main Content Area */}
                        <div className="lg:col-span-3">
                            {/* Screenshots Section */}
                            {selectedScreenshot && (
                                <div className="mb-8">
                                    <ScreenshotViewer
                                        screenshots={game.screenshots}
                                        selectedScreenshot={selectedScreenshot}
                                        onSelectScreenshot={setSelectedScreenshot}
                                    />
                                </div>
                            )}
                            
                            {/* Game Content */}
                            <GamePageContent game={game} openFold={openFold} onToggleFold={toggleFold} />
                            
                            {/* Reviews Section */}
                            <GameReviews target={{ source: 'IGDB', gameId: game.id }} />
                            <div className="mt-8 lg:hidden">{education}</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="mt-16">
                <Footer news={news} />
            </div>

        </main>
    );
}