'use server'

import { safeGames } from './content-filter';
import { fetchAllDeals } from '../cheapsharkServices/getAllDeals';
import { getIgdbAccessToken } from './tokenManager';
import { optional } from '@/src/lib/within';

/**
 * Supported list types for fetching games
 * Defines different categories of games that can be retrieved
 */
type ListType = 'popular' | 'recent' | 'popular2024' | 'upcoming';

/**
 * Interface for website information from IGDB
 * Contains URL and type information for game websites
 */
interface Website {
    url: string;
    type: number; // IGDB website type (13 = Steam)
}

/**
 * Interface for game deals from CheapShark
 * Contains Steam app ID and sale price information
 */
interface Deal {
    steamAppID: string;
    salePrice: string;
}

/** The same games with their lowest current Steam price, where there is one. */
export async function attachPrices(games: Game[]): Promise<Game[]> {
    // Extract Steam app IDs from game websites for price lookup
    const steamIds = games.flatMap((game: Game) => {
        const steamSite = game.websites?.find((site: Website) => site.type === 13);
        if (steamSite) {
            // Extract Steam app ID from the URL using regex
            const match = steamSite.url.match(/\/(app|bundle)\/(\d+)/i);
            return match ? match[2].toLowerCase() : [];
        }
        return [];
    });

    // Debug logging for Steam ID extraction
    console.log(`[DEBUG] Games list - Steam IDs found:`, steamIds.length, 'unique IDs');

    // Fetch pricing data from CheapShark for Steam games
    let prices: Record<string, string> = {};
    if (steamIds.length > 0) {
        try {
            const allDeals = await optional(6000, fetchAllDeals(steamIds), []);
            console.log(`[DEBUG] Found ${allDeals.length} deals for ${steamIds.length} Steam IDs`);
            
            // Create price lookup map, keeping the lowest price for each game
            prices = allDeals.reduce((acc: Record<string, string>, deal: Deal) => {
                const steamAppID = deal.steamAppID.toLowerCase();
                if (!acc[steamAppID] || parseFloat(deal.salePrice) < parseFloat(acc[steamAppID])) {
                    acc[steamAppID] = deal.salePrice;
                }
                return acc;
            }, {});
        } catch (error) {
            console.error('Error fetching deals from CheapShark:', error);
            // Continue without prices if deals fetch fails
        }
    } else {
        console.log(`[DEBUG] No Steam IDs found for games list`);
    }

    // Enhance game data with pricing information
    return games.map((game: Game) => {
        const steamSite = game.websites?.find((site: Website) => site.type === 13);
        if (steamSite) {
            const match = steamSite.url.match(/\/app\/(\d+)/i);
            if (match) {
                const steamId = match[1].toLowerCase();
                if (prices[steamId]) {
                    return { ...game, price: prices[steamId] };
                }
            }
        }
        return game;
    });
}

/**
 * Fetches games list from IGDB API with optional price data from CheapShark
 * Supports multiple list types and includes rate limiting and error handling
 * 
 * @param listTypes - Array of list types to fetch (popular, recent, etc.)
 * @param limit - Total number of games to fetch (distributed across list types)
 * @param withPrices - Look up Steam prices too; a long list leaves them to the page that shows it
 * @returns Promise resolving to grouped game data with pricing information
 */
export const fetchGamesList = async (listTypes: ListType[], limit: number = 20, withPrices = true) => {
    // Skip rate limiting for server-side requests
    // Rate limiting should only apply to client-side API calls

    try {
        // IGDB API configuration
        const IGDB_API_URL = `${process.env.IGDB_API_URL}v4/games`;
        const origin = process.env.NEXTAUTH_URL;
        const clientID = process.env.IGDB_CLIENT;
        const token = await getIgdbAccessToken();
        const authorization = 'Bearer ' + token;

        // Validate required environment variables
        if (!origin || !clientID || !authorization) {
            throw new Error('Token or Origin not defined');
        }

        // Calculate date ranges for different list types
        const currentYear = new Date().getFullYear();
        const currentDate = Math.floor(Date.now() / 1000); // Current date in UNIX timestamp
        const oneYearAgo = currentDate - (10 * 365 * 24 * 60 * 60); // UNIX timestamp for one year ago (365 days)

        // Fetch games data for all requested list types in parallel
        const responses = await Promise.all(
            listTypes.map((listType) => {
                let query = '';
                
                // Build IGDB query based on list type
                switch (listType) {
                    case 'popular2024':
                        // Games from current year sorted by rating count
                        query = `
                            fields name, slug, cover.url, genres.name, themes.name, first_release_date, platforms.name, total_rating, aggregated_rating, rating, total_rating, websites.url, websites.type, screenshots.url;
                            where cover.url != null
                                & first_release_date >= ${new Date(currentYear, 0, 1).getTime() / 1000} 
                                & first_release_date < ${new Date(currentYear + 1, 0, 1).getTime() / 1000};
                            sort total_rating_count desc;
                            limit ${limit / listTypes.length};
                        `;
                        break;
                    case 'recent':
                        // Games released in the last year
                        query = `
                            fields name, slug, cover.url, genres.name, themes.name, first_release_date, platforms.name, total_rating, aggregated_rating, rating, total_rating, websites.url, websites.type, screenshots.url;
                            where first_release_date < ${Math.floor(Date.now() / 1000)}
                                & first_release_date > ${Math.floor(Date.now() / 1000) - (365 * 24 * 60 * 60)}
                                & cover.url != null
                                & slug != null;
                            sort first_release_date desc;
                            limit ${limit / listTypes.length};
                            `;
                        break;
                    case 'popular':
                        // Popular games from the last 10 years
                        query = `
                            fields name, slug, cover.url, genres.name, themes.name, first_release_date, platforms.name, total_rating, aggregated_rating, rating, total_rating, websites.url, websites.type, screenshots.url;
                            where first_release_date > ${oneYearAgo};
                            sort total_rating_count desc;
                            limit ${limit / listTypes.length};
                        `;
                        break;
                    case 'upcoming':
                        // Upcoming games sorted by hype
                        query = `
                            fields name, slug, cover.url, genres.name, themes.name, first_release_date, platforms.name, total_rating, aggregated_rating, rating, total_rating, websites.url, websites.type, screenshots.url, hypes;
                            where first_release_date > ${Math.floor(Date.now() / 1000)}
                                & cover.url != null
                                & hypes > 2;
                            sort hypes desc;
                            limit ${limit / listTypes.length};
                        `;
                        break;
                    default:
                        throw new Error('Invalid list type');
                }

                // Make API request to IGDB
                return fetch(IGDB_API_URL, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Origin': origin,
                        'Client-ID' : clientID,
                        'Authorization' : authorization,
                    },
                    body: query,
                    signal: AbortSignal.timeout(8000),
                }).then((response) => {
                    // An error body is an object, not a list: do not let it through as games.
                    if (!response.ok) throw new Error(`IGDB answered ${response.status}`);
                    return response.json();
                });
            })
        );

        // Process and flatten the responses
        const data: Game[] = responses;
        const flattenedData: Game[] = safeGames(data.flat());

        const enhancedData = withPrices ? await attachPrices(flattenedData) : flattenedData;

        // Group games into chunks for pagination/display
        const groupSize = 12;
        const groupedData = [];
        
        for (let i = 0; i < enhancedData.length; i += groupSize) {
            groupedData.push(enhancedData.slice(i, i + groupSize));
        }
        
        return groupedData;

    } catch (error) {
        console.error('Error fetching games list from IGDB:', error);
        throw new Error('An error occurred while fetching games list. Please try again later.');
    }
};