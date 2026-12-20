'use client'

import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { GameCard } from "@/src/components/game-card";
import { AdminProfileIndicator } from "@/src/components/admin-profile-indicator";
import { UserReviews } from "@/src/components/user-reviews";
import Image from "next/image";
import { useState, useMemo, useEffect, useCallback } from "react";
import { LoadingIcon } from "@/src/components/svg/loading";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { IoGameControllerOutline } from "react-icons/io5";
import { CiPlay1 } from "react-icons/ci";
import { FaList, FaPause } from "react-icons/fa6";
import { IoGrid, IoApps } from "react-icons/io5";
import { getCoverImageUrl } from "@/src/utils/utils";
import { useUser } from "@/src/context/userContext";
import { isGoogleImage } from "@/src/utils/imageUtils";
import type { UserReview } from "@/src/lib/getUserReviews";
import { useGameStatusOptimized } from "@/src/hooks/useGameStatusOptimized";
import { useGameStatusContext } from "@/src/context/gameStatusContext";
import { useLanguage } from "@/src/context/languageContext";
import { GAME_STATUSES, gameStatusLabel, gameStatusKey } from "@/src/constants/gameStatus";
import { targetKey } from '@/src/lib/gameTarget';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import type { PlayComboCategoryId } from '@/src/data/playcombo';
import { GameControlerIcon } from '@/src/components/svg/game-controler';
import { FiAlertTriangle } from 'react-icons/fi';
import { ProfileHighlights } from './profile-highlights';
import dynamic from 'next/dynamic';
import { useOptionalPlayer } from '@/src/context/playerContext';

// Nuôi Chip (doc 45, đợt 2): the owner's Chip box, loaded after the page, never for visitors.
const ProfileChip = dynamic(() => import('@/src/components/chip/profile-chip').then((m) => m.ProfileChip), { ssr: false });
import { GroupBadgesView } from '@/src/app/[lang]/gamification/group-badges/badges-view';
import type { GroupBadgeItem } from '@/src/app/[lang]/gamification/group-badges/data';
import type { ProfileHighlights as ProfileHighlightsData } from '@/src/lib/player/pins';

interface UserProps {
    userId: string;
    userImage: string;
    name: string;
    userName: string;
    joinDate: string | Date;
    isBanned?: boolean;
    bio?: string;
    isProfilePublic?: boolean;
    isPrivateProfile?: boolean;
    /**
     * DB-only facts already resolved during SSR: the header numbers and the
     * status chips are painted with them immediately, while the heavy grid
     * (IGDB details) keeps loading asynchronously after hydration.
     */
    initialStatusCounts?: Record<string, number>;
    initialReviewCount?: number;
    /** B1: level, streak, games played and pinned records (server-resolved). */
    highlights?: ProfileHighlightsData | null;
    /** S7: group badges, public profiles only, without group names (doc 20 §3.2). */
    groupBadges?: GroupBadgeItem[] | null;
}

/** The arcade fields the profile grid needs, shaped like IGDB card data. */
interface PlayComboCardData {
    id: string;
    title: string;
    image: string;
    category: PlayComboCategoryId;
    url?: string;
    description?: string;
}

interface GameProps {
    id: string | number;
    status: string;
    gameDetails: Game | null;
    playComboGame?: PlayComboCardData | null;
}

export const ProfilePage: React.FC<UserProps> = ({ userImage, name, userName, joinDate, userId, isBanned = false, bio, isProfilePublic = true, isPrivateProfile = false, initialStatusCounts, initialReviewCount, highlights, groupBadges }) => {
    const { userRole } = useUser();
    const viewer = useOptionalPlayer()?.identity;
    const isOwner = viewer?.kind === 'account' && viewer.userId === userId;
    const { t, locale } = useLanguage();
    const [imageError, setImageError] = useState(false);
    const [activeTab, setActiveTab] = useState<'games' | 'reviews'>('games');
    
    const validUserImage = !imageError ? (userImage || "/placeholder-user.webp") : "/placeholder-user.webp";
    
    // Helper function to format the date safely
    const formatJoinDate = (date: string | Date) => {
        try {
            const dateObj = typeof date === 'string' ? new Date(date) : date;
            if (isNaN(dateObj.getTime())) {
                return t('profile.unknown');
            }
            return dateObj.toLocaleDateString(locale, {
                year: 'numeric',
                month: 'long'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return t('profile.unknown');
        }
    };
    /**
     * 'all' by default, not 'Played'.
     *
     * The page has always *counted* every status (the tab read "Game (6)"), but
     * the grid underneath only ever asked the API for one status - so a visitor
     * with 2 Played, 2 Playing and 1 Plan to play saw the number 6 above a grid
     * of 2 and no way to reach the rest. The filter is still there, in front of
     * the one chip that adds up now, plus an explicit "all" chip.
     */
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOption, setSortOption] = useState("rating_desc");
    const [games, setGames] = useState<GameProps[]>([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
  // A failed fetch used to leave the grid on its last contents with nothing but
  // a console line, so the visitor could not tell a broken request from an
  // empty library. Track it and offer a retry instead.
  const [loadError, setLoadError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
    // Seeded from the SSR props when available: the header counts and chips
    // are correct in the very first paint; getInitialData confirms them when
    // the heavy grid payload arrives.
    const [hasGames, setHasGames] = useState<boolean | null>(
        () => (initialStatusCounts ? Object.values(initialStatusCounts).some((v) => v > 0) : null)
    );
    const [userGameStats, setUserGameStats] = useState<Record<string, number>>(
        () => initialStatusCounts ?? {}
    );
    const [reviewCount, setReviewCount] = useState<number>(() => initialReviewCount ?? 0);

    // Tracking targets from both catalogues: IGDB ids and arcade slugs. The
    // profile shows one grid, so both are fetched through the same hook.
    const gameIds = games
        .map(game => game.gameDetails?.id)
        .filter((id): id is number => typeof id === 'number');
    const playComboIds = games
        .map(game => game.playComboGame?.id)
        .filter((id): id is string => typeof id === 'string');

    const { gameStatuses } = useGameStatusOptimized(gameIds, playComboIds);
    const { invalidateStatuses } = useGameStatusContext();

    /**
     * The counts in the header are the reason this page exists, and they were
     * frozen at whatever the first request returned: changing a status on a card
     * moved the game between tabs without moving the numbers. A write now drops
     * the status cache and re-reads, so the total, the per-status chips and the
     * grid come from the same snapshot again.
     */
    const refreshAfterStatusChange = useCallback(() => {
        invalidateStatuses();
        setReloadToken((token) => token + 1);
    }, [invalidateStatuses]);

    // Prefetched reviews and game details to avoid extra IGDB call on tab switch
    const [initialReviews, setInitialReviews] = useState<UserReview[] | null>(null);
    const [initialReviewsPagination, setInitialReviewsPagination] = useState<{
        currentPage: number;
        totalPages: number;
        totalReviews: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    } | null>(null);
    const [initialGameDetailsById, setInitialGameDetailsById] = useState<Record<number, Game> | null>(null);
    const [initialSortBy, setInitialSortBy] = useState<string>('createdAt');
    const [initialSortOrder, setInitialSortOrder] = useState<'asc' | 'desc'>('desc');
    const [isInitialLoading, setIsInitialLoading] = useState(true);

    // Reset image error when userImage changes
    useEffect(() => {
        setImageError(false);
    }, [userImage]);

    // Initial load: fetch games + reviews, and make a single IGDB call on backend
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);
                const params = new URLSearchParams({
                    userId,
                    status: 'all',
                    gamePage: String(currentPage),
                    gameLimit: '48',
                    reviewPage: '1',
                    reviewLimit: '10',
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                });
                const res = await fetch(`/api/profile/initial-data?${params.toString()}`);
                if (!res.ok) {
                    throw new Error('Failed to load initial profile data');
                }
                const data = await res.json();

                // Status counts and review counts
                setUserGameStats(data.statusCounts || {});
                setReviewCount(data.reviews?.pagination?.totalReviews || 0);
                const counts: Record<string, number> = data.statusCounts || {};
                setHasGames(Object.values(counts).some((v) => v > 0));

                // Games
                setGames((data.games?.items || []) as GameProps[]);
                setTotalPages(data.games?.pagination?.totalPages || 1);
                if (data.games?.selectedStatus && data.games.selectedStatus !== selectedCategory) {
                    setSelectedCategory(data.games.selectedStatus);
                }

                // Prefetch reviews and game details for reviews list
                setInitialReviews(data.reviews?.items || []);
                setInitialReviewsPagination(data.reviews?.pagination || null);
                setInitialGameDetailsById(data.gameDetailsById || null);
                setInitialSortBy(data.reviews?.sortBy || 'createdAt');
                setInitialSortOrder((data.reviews?.sortOrder || 'desc'));
                setLoadError(false);
            } catch (error) {
                console.error('Error loading initial profile data:', error);
                setLoadError(true);
            } finally {
                setLoading(false);
                // Mark initial loading complete so subsequent filter changes trigger fetch
                setIsInitialLoading(false);
            }
        };
        loadInitialData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, reloadToken]);

    const fetchGames = useCallback(async () => {
        setLoading(true);
        try {
            // One hop (browser → API route). This used to go browser → server
            // action → self-HTTP → the same route: two server hops per filter
            // click for identical JSON.
            const res = await fetch(
                `/api/game/user-statuses?userId=${encodeURIComponent(userId)}&status=${encodeURIComponent(selectedCategory)}&page=${currentPage}`
            );
            if (!res.ok) throw new Error(`Failed to fetch games: ${res.status}`);
            const data = await res.json();
            setGames(data.games);
            setTotalPages(data.totalPages);
            setLoadError(false);
        } catch (error) {
            console.error("Error fetching games:", error);
            setLoadError(true);
        }
        setLoading(false);
    }, [userId, selectedCategory, currentPage]);

    useEffect(() => {
        // Only fetch on user-driven changes after initial data has been loaded
        if (isInitialLoading) return;
        fetchGames();
    }, [fetchGames, isInitialLoading]);

    const handleCategoryClick = (category: string) => {
        setSelectedCategory(category);
        setCurrentPage(1);
    };

    /** Re-runs the loaders after a failure - the banner's retry button. */
    const handleRetry = () => {
        setLoadError(false);
        setLoading(true);
        setReloadToken((token) => token + 1);
    };


    const clearAllFilters = () => {
        setSearchTerm("");
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    // The grid carries both catalogues, so the search and the labels have to
    // read whichever payload the row actually has.
    const gameTitle = (game: GameProps) =>
        game.playComboGame?.title ?? game.gameDetails?.name ?? '';
    const filteredGames = games.filter(game =>
        gameTitle(game).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const categories = GAME_STATUSES;

    /**
     * One number, computed once, used by the hero stat, the tab label and the
     * "all" chip. They used to each sum `userGameStats` inline, which is how the
     * tab could promise 6 while the grid showed 2.
     */
    const totalGames = Object.values(userGameStats).reduce((sum, count) => sum + count, 0);

    /**
     * The grid in "all" mode is grouped by status, in the catalogue's order
     * (Played, Playing, Dropped, Plan to play), so the visitor can see *why* the
     * count is what it is. Rows already arrive status-filtered from the API, so
     * this only reorders; it never hides anything.
     */
    const renderOrder = (list: GameProps[]) => {
        const rank = (status: string) => {
            const index = (GAME_STATUSES as readonly string[]).indexOf(status);
            return index === -1 ? GAME_STATUSES.length : index;
        };
        return [...list].sort((a, b) => rank(a.status) - rank(b.status));
    };

    const visibleGames = selectedCategory === 'all' ? renderOrder(filteredGames) : filteredGames;

    // Maps the stored (English) status value to a translated label, keeping the
    // database contract untouched while the UI follows the selected language.
    const statusLabel = (status: string) => gameStatusLabel(status, t);

    // Background style similar to home page
    const mainStyle = {
        backgroundImage: `
            linear-gradient(to bottom, var(--gradient-start), var(--background)),
            url(/login-bg.webp)
        `,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    };

    return (
        <div className="min-h-screen flex flex-col">
            <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative flex-1 bg-background" style={mainStyle}>
                <Navbar />

                {/* Hero Section */}
                <div className="relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="container mx-auto px-4 lg:px-8 py-8">
                        {/* Admin Profile Indicator */}
                        <AdminProfileIndicator isPrivate={isPrivateProfile} isAdmin={userRole === 'ADMIN'} />
                        
                        {/* Profile Header */}
                        <div data-clarity-mask="true" className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail relative overflow-hidden mb-8 animate-slide-in-up">
                            {/* Background Image Overlay */}
                            {!loading && games.length > 0 && games[0]?.gameDetails?.screenshots?.[0]?.url && (
                                <div className="absolute top-0 right-0 w-1/3 h-full opacity-10">
                                    <div
                                        className="absolute top-0 right-0 w-full h-full bg-cover bg-center rounded-xl"
                                        style={{
                                            backgroundImage: `url(${getCoverImageUrl(`https://${games[0].gameDetails.screenshots[0].url}`)})`,
                                        }}
                                    ></div>
                                </div>
                            )}
                            
                            {/* Content */}
                            <div className="relative z-10">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div
                                            className={highlights?.guideFrame ? 'relative shrink-0 rounded-full bg-linear-to-br from-amber-300 via-fuchsia-500 to-violet-600 p-1.5' : 'relative shrink-0'}
                                            title={highlights?.guideFrame ? t('profile.guideFrame') : undefined}
                                        >
                                            <Image
                                                src={validUserImage}
                                                alt={t('a11y.userProfileImage', { name })}
                                                width={120}
                                                height={120}
                                                className="w-24 h-24 lg:w-32 lg:h-32 rounded-full object-cover border-4 border-color_reverse_sec shadow-lg"
                                                draggable={false}
                                                onError={(e) => {
                                                    // Silently handle image loading errors without console logging
                                                    setImageError(true);
                                                    e.currentTarget.src = "/placeholder-user.webp";
                                                }}
                                                unoptimized={isGoogleImage(userImage)}
                                            />
                                        </div>
                                                                                    <div>
                                                <h1 className="text-3xl lg:text-4xl font-bold text-color_text mb-2">
                                                    {name}
                                                </h1>
                                                <p className="text-lg text-color_text_sec mb-2">@{userName}</p>
                                                <p className="text-sm text-color_text_sec">
                                                    {t('profile.memberSince', { date: formatJoinDate(joinDate) })}
                                                </p>
                                                {bio && (
                                                    <p className="text-sm text-color_text_sec mt-2 max-w-md">
                                                        {bio}
                                                    </p>
                                                )}
                                                {isBanned && (
                                                                                                     <div className="mt-3 p-3 bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                                   <div className="flex items-center gap-2">
                                                     <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                                                     </svg>
                                                     <span className="text-red-800 dark:text-red-300 font-medium">{t('profile.suspended')}</span>
                                                   </div>
                                                   <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                                                     {t('profile.suspendedText')}
                                                   </p>
                                                 </div>
                                                )}
                                            </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex gap-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-color_text">
                                                {totalGames}
                                            </div>
                                            <div className="text-sm text-color_text_sec">{t('profile.games')}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-color_text">{reviewCount}</div>
                                            <div className="text-sm text-color_text_sec">{t('profile.reviews')}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Main Content */}
            <div className="relative z-10">
                <div className="container mx-auto px-4 lg:px-8 py-4">
                    {isOwner ? <ProfileChip /> : null}
                    {highlights ? <ProfileHighlights data={highlights} /> : null}
                    {isProfilePublic && groupBadges?.length ? <GroupBadgesView items={groupBadges} className="mb-8 shadow-lg" /> : null}

                    {/* Tabs and Filters */}
                    <div className="mb-8">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            {/* Tabs */}
                            <div className="bg-color_sec rounded-xl p-2 shadow-lg border border-border_detail inline-flex">
                                <button
                                    onClick={() => setActiveTab('games')}
                                    className={`px-6 py-3 rounded-lg font-medium transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                                        activeTab === 'games'
                                            ? 'bg-color_reverse_sec text-color_main shadow-md'
                                            : 'text-color_text hover:text-color_reverse_sec'
                                    }`}
                                >
                                    {t('profile.games')} ({totalGames})
                                </button>
                                <button
                                    onClick={() => setActiveTab('reviews')}
                                    className={`px-6 py-3 rounded-lg font-medium transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                                        activeTab === 'reviews'
                                            ? 'bg-color_reverse_sec text-color_main shadow-md'
                                            : 'text-color_text hover:text-color_reverse_sec'
                                    }`}
                                >
                                    {t('profile.reviews')} ({reviewCount})
                                </button>
                            </div>

                            {/* Inline Filters - Only show for games tab */}
                            {activeTab === 'games' && hasGames === true && (
                                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center w-full lg:w-auto">
                                    {/* Search Input */}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder={t('profile.searchPlaceholder')}
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full sm:w-64 p-3 pl-10 rounded-lg bg-color_main border border-border_detail transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:border-input_detail text-color_text placeholder-color_text_sec"
                                        />
                                        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 fill-color_icons w-4 h-4" />
                                    </div>

                                    {/* Game Status Buttons. "All" leads, because the
                                        count above it is a total - clicking the
                                        number and getting one status was the bug. */}
                                    <div className="flex gap-2 flex-wrap">
                                        <button
                                            onClick={() => handleCategoryClick('all')}
                                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent text-sm font-medium ${
                                                selectedCategory === 'all'
                                                    ? 'bg-color_reverse_sec text-color_main shadow-md'
                                                    : 'bg-color_main text-color_text hover:bg-color_hover border border-border_detail'
                                            }`}
                                            title={t('profile.allStatuses')}
                                        >
                                            <IoApps className="w-4 h-4" />
                                            <span className="hidden xs:inline">{t('profile.allStatuses')}</span>
                                            <span className="bg-color_accent text-color_main text-xs font-bold rounded-full px-2 py-1 min-w-[20px] text-center">
                                                {totalGames}
                                            </span>
                                        </button>
                                        {categories.map(category => (
                                            <button
                                                key={category}
                                                onClick={() => handleCategoryClick(category)}
                                                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent text-sm font-medium ${
                                                    selectedCategory === category 
                                                        ? 'bg-color_reverse_sec text-color_main shadow-md' 
                                                        : 'bg-color_main text-color_text hover:bg-color_hover border border-border_detail'
                                                }`}
                                            >
                                                {/* Status Icons */}
                                                {category === 'Played' && <IoGameControllerOutline className="w-4 h-4" />}
                                                {category === 'Playing' && <CiPlay1 className="w-4 h-4" />}
                                                {category === 'Dropped' && <FaPause className="w-4 h-4" />}
                                                {category === 'Plan to play' && <FaList className="w-4 h-4" />}
                                                
                                                <span className="hidden xs:inline">{statusLabel(category)}</span>
                                                
                                                {userGameStats[category] && (
                                                    <span className="bg-color_accent text-color_main text-xs font-bold rounded-full px-2 py-1 min-w-[20px] text-center">
                                                        {userGameStats[category]}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {activeTab === 'games' && (
                        <div className="flex flex-col gap-8">

                        {/* Games Results */}
                        {hasGames === false && !loading ? (
                            <div className="flex-1">
                                <div className="flex justify-center items-center min-h-[400px]">
                                    <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail text-center max-w-md">
                                        <div className="mb-4 text-color_icons"><GameControlerIcon className="w-16 h-16" /></div>
                                        <h3 className="text-xl font-bold text-color_text mb-2">{t('profile.noGamesYetTitle')}</h3>
                                        <p className="text-color_text_sec">
                                            {t('profile.noGamesYetText')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : loadError && !loading ? (
                            <div className="flex-1">
                                <div className="flex justify-center items-center min-h-[400px]">
                                    <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail text-center max-w-md">
                                        <div className="mb-4 text-color_error"><FiAlertTriangle className="w-16 h-16" /></div>
                                        <h3 className="text-xl font-bold text-color_text mb-2">{t('reviews.errorTitle')}</h3>
                                        <p className="text-color_text_sec mb-6">{t('error.profileLoad')}</p>
                                        <button
                                            onClick={handleRetry}
                                            className="px-6 py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                        >
                                            {t('error.retry')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (hasGames === true || loading) ? (
                            <div className="flex-1">

                            {/* Games Grid */}
                            {loading ? (
                                <div className="flex justify-center items-center min-h-[400px]">
                                    <div className="flex flex-col items-center gap-4">
                                        <LoadingIcon className="fill-color_icons w-12 h-12 animate-spin" />
                                        <p className="text-color_text_sec">{t('profile.loadingGames')}</p>
                                    </div>
                                </div>
                            ) : filteredGames.length === 0 ? (
                                <div className="flex justify-center items-center min-h-[400px]">
                                    <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail text-center max-w-md">
                                        <div className="mb-4 text-color_icons"><GameControlerIcon className="w-16 h-16" /></div>
                                        <h3 className="text-xl font-bold text-color_text mb-2">{t('profile.noGamesFoundTitle')}</h3>
                                        <p className="text-color_text_sec mb-4">
                                            {searchTerm
                                                ? t('profile.noGamesFoundSearch', {
                                                      term: searchTerm,
                                                      category: selectedCategory === 'all'
                                                          ? t('profile.allStatuses').toLowerCase()
                                                          : statusLabel(selectedCategory).toLowerCase(),
                                                  })
                                                : t('profile.noGamesInCategory', {
                                                      category: selectedCategory === 'all'
                                                          ? t('profile.allStatuses').toLowerCase()
                                                          : statusLabel(selectedCategory).toLowerCase(),
                                                  })
                                            }
                                        </p>
                                        {searchTerm && (
                                            <button
                                                onClick={() => setSearchTerm("")}
                                                className="px-6 py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                            >
                                                {t('search.clear')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-slide-in-up">
                                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                                        {visibleGames.map((game, index) => {
                                            // Arcade rows render with the arcade card; IGDB rows with GameCard.
                                            if (game.playComboGame) {
                                                const playTarget = {
                                                    source: 'PLAYCOMBO' as const,
                                                    playComboId: game.playComboGame.id,
                                                };
                                                return (
                                                    <PlayComboCard
                                                        key={game.playComboGame.id || `play-${index}`}
                                                        game={{
                                                            ...game.playComboGame,
                                                            url: game.playComboGame.url ?? '',
                                                            description: game.playComboGame.description ?? '',
                                                        }}
                                                        status={gameStatuses[targetKey(playTarget)] ?? game.status}
                                                        onStatusChange={refreshAfterStatusChange}
                                                    />
                                                );
                                            }

                                            if (!game.gameDetails) return null;

                                            // Use status from context if available, otherwise use the status from the data
                                            const statusKey = targetKey({ source: 'IGDB', gameId: game.gameDetails.id });
                                            const userGameStatus = gameStatuses[statusKey]
                                                ? { status: gameStatuses[statusKey] }
                                                : { status: game.status };

                                            return (
                                                <GameCard
                                                    key={game.id || `game-${index}`}
                                                    game={game.gameDetails}
                                                    userGameStatus={userGameStatus}
                                                    onStatusChange={refreshAfterStatusChange}
                                                />
                                            );
                                        })}
                                    </div>

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="flex justify-center items-center mt-12">
                                            <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                                                <div className="flex items-center gap-4">
                                                    <button
                                                        onClick={() => handlePageChange(currentPage - 1)}
                                                        disabled={currentPage === 1}
                                                        className="px-4 py-2 bg-color_main text-color_text rounded-lg hover:bg-color_hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                                    >
                                                        {t('profile.previous')}
                                                    </button>
                                                    <span className="text-color_text font-medium">
                                                        {t('profile.pageOf', { page: currentPage, total: totalPages })}
                                                    </span>
                                                    <button
                                                        onClick={() => handlePageChange(currentPage + 1)}
                                                        disabled={currentPage === totalPages}
                                                        className="px-4 py-2 bg-color_main text-color_text rounded-lg hover:bg-color_hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                                    >
                                                        {t('profile.next')}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        ) : null}
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="animate-slide-in-up">
                            <UserReviews
                                userId={userId}
                                username={userName}
                                initialReviews={initialReviews || undefined}
                                initialPagination={initialReviewsPagination || undefined}
                                initialGameDetailsById={initialGameDetailsById || undefined}
                                initialPage={1}
                                initialSortBy={initialSortBy}
                                initialSortOrder={initialSortOrder}
                            />
                        </div>
                    )}
                </div>
            </div>
            </main>
            
            <div className="mt-16">
                <Footer />
            </div>
        </div>
    );
};