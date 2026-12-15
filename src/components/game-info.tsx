import { useMemo, useState, useEffect } from "react";
import { convertUnixToDate, getCoverImageUrl } from "@/src/utils/utils";
import { RatingCircle } from "@/src/components/rating-circle";
import { ShareButtons } from "@/src/components/share-buttons";
import Image from "next/image";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { GameRatingStars } from "@/src/components/game-rating-stars";
import { useLanguage } from "@/src/context/languageContext";
import { translateTaxonomy } from "@/src/constants/taxonomyLabels";

interface GameInfoProps {
    game: Game;
}

export const GameInfo: React.FC<GameInfoProps> = ({ game }) => {
    const { t, locale } = useLanguage();

    const [isLanguageExpanded, setIsLanguageExpanded] = useState(false);
    const [languageFilter, setLanguageFilter] = useState("");
    const [hasUserReviews, setHasUserReviews] = useState<boolean | null>(null);

    const toggleLanguageExpansion = () => {
        setIsLanguageExpanded(!isLanguageExpanded);
    };

    const filteredLanguages = useMemo(() => {
        return game.language_supports?.filter(language_support =>
            language_support.language.native_name.toLowerCase().includes(languageFilter.toLowerCase())
        ) || [];
    }, [game.language_supports, languageFilter]);

    useEffect(() => {
        let isMounted = true;
        const loadHasReviews = async () => {
            try {
                const res = await fetch(`/api/game/getGameRating?gameId=${game.id}`);
                if (res.ok) {
                    const data = await res.json();
                    if (isMounted) setHasUserReviews(!!data?.hasReviews);
                } else {
                    if (isMounted) setHasUserReviews(false);
                }
            } catch {
                if (isMounted) setHasUserReviews(false);
            }
        };
        loadHasReviews();
        return () => { isMounted = false; };
    }, [game.id]);

    return (
        <div className="space-y-6">
            {/* Game Cover */}
            {game.cover && (
                <div className="bg-color_sec rounded-xl overflow-hidden shadow-lg border border-border_detail">
                    <Image
                        src={game.cover ? "https:" + getCoverImageUrl(game.cover.url) : "/cover.webp"}
                        alt={game.name}
                        width={1280}
                        height={720}
                        className="w-full h-auto"
                        draggable={false}
                    />
                </div>
            )}

            {/* Ratings Section */}
            {(game.total_rating || game.aggregated_rating || game.rating) && (
                <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                    <h3 className="text-color_text font-semibold mb-4 text-lg">{t('gameinfo.ratings')}</h3>
                    <div className="space-y-4">
                        {/* IGDB Ratings */}
                        <div className="flex justify-center items-center space-x-6">
                            {game.total_rating && (
                                <div className="relative group">
                                    <RatingCircle score={Math.round(game.total_rating)} size={50} />
                                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none pointer-coarse:hidden">
                                        <div role="tooltip" className="bg-color_main text-color_text text-xs px-2 py-1 rounded whitespace-nowrap border border-border_detail shadow-lg">
                                            {t('gameinfo.igdbCommunity')}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {game.aggregated_rating && (
                                <div className="relative group">
                                    <RatingCircle score={Math.round(game.aggregated_rating)} size={50} />
                                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none pointer-coarse:hidden">
                                        <div role="tooltip" className="bg-color_main text-color_text text-xs px-2 py-1 rounded whitespace-nowrap border border-border_detail shadow-lg">
                                            {t('gameinfo.igdbCritics')}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {game.rating && (
                                <div className="relative group">
                                    <RatingCircle score={Math.round(game.rating)} size={50} />
                                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none pointer-coarse:hidden">
                                        <div role="tooltip" className="bg-color_main text-color_text text-xs px-2 py-1 rounded whitespace-nowrap border border-border_detail shadow-lg">
                                            {t('gameinfo.igdbRating')}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* User Reviews Rating (only if there are site reviews) */}
                        {hasUserReviews && (
                            <div className="border-t border-border_detail pt-4">
                                <div className="flex items-center justify-center">
                                    <GameRatingStars target={{ source: 'IGDB', gameId: game.id }} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* User Reviews Rating Only (only if there are site reviews) */}
            {!game.total_rating && !game.aggregated_rating && !game.rating && hasUserReviews && (
                <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                    <h3 className="text-color_text font-semibold mb-4 text-lg">{t('gameinfo.userReviews')}</h3>
                    <div className="flex items-center justify-center">
                        <GameRatingStars target={{ source: 'IGDB', gameId: game.id }} />
                    </div>
                </div>
            )}

            {/* Game Details */}
            <div className="bg-color_sec rounded-xl p-6 shadow-lg space-y-6 border border-border_detail">
                <h3 className="text-color_text font-semibold text-lg">{t('gameinfo.gameDetails')}</h3>
                
                {/* Genres */}
                {game.genres && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.genres')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {game.genres.map((genre, index) => (
                                <span key={index} className="px-3 py-1 bg-color_main text-color_text text-sm rounded-full border border-border_detail">
                                    {translateTaxonomy(genre.name, locale)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Themes */}
                {game.themes && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.themes')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {game.themes.map((theme, index) => (
                                <span key={index} className="px-3 py-1 bg-color_main text-color_text text-sm rounded-full border border-border_detail">
                                    {translateTaxonomy(theme.name, locale)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Player Perspectives */}
                {game.player_perspectives && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.perspective')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {game.player_perspectives.map((player_perspective, index) => (
                                <span key={index} className="px-3 py-1 bg-color_main text-color_text text-sm rounded-full border border-border_detail">
                                    {translateTaxonomy(player_perspective.name, locale)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Game Modes */}
                {game.game_modes && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.gameModes')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {game.game_modes.map((game_mode, index) => (
                                <span key={index} className="px-3 py-1 bg-color_main text-color_text text-sm rounded-full border border-border_detail">
                                    {translateTaxonomy(game_mode.name, locale)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Release Date */}
                {game.first_release_date && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.releaseDate')}</h4>
                        <p className="text-color_text_sec">{convertUnixToDate(game.first_release_date, locale)}</p>
                    </div>
                )}

                {/* Platforms */}
                {game.platforms && (
                    <div>
                        <h4 className="text-color_text font-medium mb-2">{t('gameinfo.platforms')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {game.platforms.map((platform, index) => (
                                <span key={index} className="px-3 py-1 bg-color_main text-color_text text-sm rounded-full border border-border_detail">
                                    {translateTaxonomy(platform.name, locale)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Language Support */}
            {game.language_supports && (
                <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                    <div
                        className="flex items-center justify-between cursor-pointer hover:bg-color_hover p-2 rounded-lg transition-colors duration-200 -m-2"
                        onClick={toggleLanguageExpansion}
                    >
                        <h3 className="text-color_text font-semibold text-lg">{t('gameinfo.languageSupport')}</h3>
                        <span className="text-color_text_sec text-xl">{isLanguageExpanded ? '▼' : '▶'}</span>
                    </div>
                    {isLanguageExpanded && (
                        <div className="mt-4 space-y-4">
                            <div className="relative">
                                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 fill-color_icons" />
                                <input
                                    type="text"
                                    placeholder={t('gameinfo.filterLanguages')}
                                    value={languageFilter}
                                    onChange={(e) => setLanguageFilter(e.target.value)}
                                    className="w-full p-3 pl-10 rounded-lg bg-color_main border border-border_detail text-color_text placeholder-color_text_sec focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:ring-2 focus:ring-color_reverse_sec"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
                                {filteredLanguages.map((language_support, index) => (
                                    <div key={index} className="flex flex-col p-3 border border-border_detail rounded-lg hover:bg-color_hover transition-colors duration-200">
                                        <p className="font-medium text-color_text">
                                            {language_support.language.native_name}
                                        </p>
                                        <p className="text-sm text-color_text_sec">
                                            {translateTaxonomy(language_support.language_support_type.name, locale)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            {filteredLanguages.length === 0 && (
                                <p className="text-center text-color_text_sec py-4">{t('gameinfo.noLanguages')}</p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Involved Companies */}
            {game.involved_companies && game.involved_companies.length > 0 && (
                <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                    <h3 className="text-color_text font-semibold text-lg mb-4">{t('gameinfo.involvedCompanies')}</h3>
                    <div className="space-y-4">
                        {game.involved_companies.map(involved_companie => (
                            involved_companie.company.logo?.url && (
                                <div key={involved_companie.company.id} className="flex items-center p-3 hover:bg-color_hover rounded-lg transition-colors duration-200">
                                    <Image
                                        className="w-16 h-16 rounded-lg mr-4 object-cover"
                                        width={64}
                                        height={64}
                                        src={"https:" + getCoverImageUrl(involved_companie.company.logo.url)}
                                        alt={involved_companie.company.name} 
                                    />
                                    <div className="flex-1">
                                        <p className="text-color_text font-medium">{involved_companie.company.name}</p>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {involved_companie.developer && (
                                                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">{t('gameinfo.developer')}</span>
                                            )}
                                            {involved_companie.porting && (
                                                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">{t('gameinfo.porting')}</span>
                                            )}
                                            {involved_companie.publisher && (
                                                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">{t('gameinfo.publisher')}</span>
                                            )}
                                            {involved_companie.supporting && (
                                                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">{t('gameinfo.supporting')}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                </div>
            )}

            {/* Share Section */}
            <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail">
                <h3 className="text-color_text font-semibold text-lg mb-4">{t('gameinfo.shareThisGame')}</h3>
                <ShareButtons 
                    title={game.name}
                    url={typeof window !== 'undefined' ? window.location.href : ''}
                    description={game.summary}
                />
            </div>
        </div>
    )
};