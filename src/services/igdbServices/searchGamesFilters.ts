'use server'

import { safeGames } from './content-filter';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { headers } from 'next/headers';
import { getIgdbAccessToken } from './tokenManager';
import { optional } from '@/src/lib/within';
import { fetchAllDeals } from '@/src/services/cheapsharkServices/getAllDeals';

interface Website {
    url: string;
    type: number;
}

interface Deal {
    steamAppID: string;
    salePrice: string;
}

/**
 * 
 * @param query Search term that the user introduced
 * @param filters Object containing arrays of selected filters
 * @returns {Game[]} Array of games
 */
export const fetchGamesBySearchFilter = async (
    query: string,
    filters: {
        genres?: string[],
        themes?: string[],
        platforms?: string[],
        perspectives?: string[],
        gameModes?: string[]
    }
): Promise<Game[]> => {

    if (!/^[\p{L}\p{N} áàâãéèêíïóôõöúçñ:_\-']{1,100}$/u.test(query)) {
        throw new Error('Invalid query');
    }

    // GET CLIENT IP
    const headersList = await headers();
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';

    if (typeof clientIp !== 'string') {
        throw new Error('Access temporarily blocked. Try again later.');
    }

    if (clientIp === 'unknown') {
        throw new Error('Access temporarily blocked. Try again later.');
    }

    if (!(await checkRateLimit(clientIp))) {
        throw new Error('Limit rate exceeded. Try again later.');
    }

    try {
        const IGDB_API_URL = `${process.env.IGDB_API_URL}v4/games`;
        const origin = process.env.NEXTAUTH_URL;
        const clientID = process.env.IGDB_CLIENT;
        const token = await getIgdbAccessToken();
        const authorization = 'Bearer ' + token;

        if (!origin || !clientID || !authorization) {
            throw new Error('Token or Origin not defined');
        }

        let whereClause = 'cover != null';

        const addFilterCondition = (field: string, values: string[] | undefined) => {
            if (values && values.length > 0) {
                const valuesString = values.map(v => `"${v}"`).join(',');
                whereClause += ` & ${field}.name = (${valuesString})`;
            }
        };

        addFilterCondition('genres', filters.genres);
        addFilterCondition('themes', filters.themes);
        addFilterCondition('platforms', filters.platforms);
        addFilterCondition('player_perspectives', filters.perspectives);
        addFilterCondition('game_modes', filters.gameModes);

        const response = await fetch(IGDB_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Origin': origin,
                'Client-ID': clientID,
                'Authorization': authorization,
            },
            body: `
                search "${query}";
                fields 
                    name,
                    cover.url,
                    genres.name,
                    themes.name,
                    platforms.name,
                    player_perspectives.name,
                    game_modes.name,
                    total_rating, aggregated_rating, rating,
                    game_type,
                    first_release_date,
                    websites.url,
                    websites.type,
                    slug;
                where ${whereClause};
                limit 20;
            `,
            signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch games from IGDB');
        }

        const data: Game[] = safeGames<Game>(await response.json());

        // EXTRACT STEAM APP IDS
        const steamIds = data.flatMap((game: Game) => {
            const steamSite = game.websites?.find((site: Website) => site.type === 13);
            if (steamSite) {
                // MATCH THE STEAM APP ID FROM THE URL
                const match = steamSite.url.match(/\/(app|bundle)\/(\d+)/i);

                // RETURN THE STEAM APP ID ONLY
                return match ? match[2].toLowerCase() : [];
            }
            return [];
        });

        // Add debug logging
        console.log(`[DEBUG] Search results - Steam IDs found:`, steamIds.length, 'unique IDs');

        let prices: Record<string, string> = {};
        if (steamIds.length > 0) {
            try {
                const allDeals = await optional(2500, fetchAllDeals(steamIds), []); // prices are an extra
                console.log(`[DEBUG] Found ${allDeals.length} deals for ${steamIds.length} Steam IDs`);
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
            console.log(`[DEBUG] No Steam IDs found for search results`);
        }


        // ADD PRICES TO GAME DATA
        const enhancedData = data.map((game: Game) => {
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

        return enhancedData;

    } catch (error) {
        console.error('Error fetching games from IGDB:', error);
        throw new Error('An error occurred while searching for games. Please try again later.');
    }
}