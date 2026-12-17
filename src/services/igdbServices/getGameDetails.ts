'use server'

import { safeGames } from './content-filter';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { headers } from 'next/headers';
import { fetchAllDeals } from '../cheapsharkServices/getAllDeals';
import { fetchAllStores } from '../cheapsharkServices/getAllStores';
import { getIgdbAccessToken } from './tokenManager';
import { unstable_cache } from 'next/cache';
import { optional } from '@/src/lib/within';

interface Website {
    url: string;
    type: number;
}

interface Deal {
    steamAppID: string;
    salePrice: string;
    storeID?: string;
}

export const fetchGameDetails = async (query: string) => {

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

    // IGDB slugs only: the value goes into the query text and into a cache key.
    if (!/^[a-z0-9-]{1,200}$/i.test(query)) return [];
    return loadGameDetails(query);
};

/** One game's facts change rarely: kept for an hour. A failure throws, so it is never stored. */
const loadGameDetails = unstable_cache(async (query: string) => {
    try {
        const IGDB_API_URL = `${process.env.IGDB_API_URL}v4/games`;
        const origin = process.env.NEXTAUTH_URL;
        const clientID = process.env.IGDB_CLIENT;
        const token = await getIgdbAccessToken();
        const authorization = 'Bearer ' + token;

        if (!origin || !clientID || !authorization) {
            throw new Error('Token or Origin not defined');
        }
        
        const response = await fetch(IGDB_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Origin': origin,
                'Client-ID' : clientID,
                'Authorization' : authorization,
            },
            body: `
            fields 
                name, 
                cover.url, 
                summary, 
                storyline,

                genres.name, 
                game_type,
                themes.name,
                language_supports.language.native_name,
                language_supports.language_support_type.name,
                age_ratings.rating_cover_url,
                age_ratings.synopsis,
                age_ratings.rating_category,

                aggregated_rating,
                rating,
                total_rating, 

                first_release_date,
                release_dates.human, 
                platforms.name, 
                screenshots.url,
                player_perspectives.name,
                game_modes.name,
                version_title,

                involved_companies.company.name,
                involved_companies.company.logo.url,
                involved_companies.developer,
                involved_companies.porting,
                involved_companies.publisher,
                involved_companies.supporting,

                game_localizations.name,
                game_engines.name,

                game_status,
                
                language_supports,

                similar_games.name,
                similar_games.slug,
                similar_games.genres.name,
                similar_games.cover.url,
                similar_games.themes.name,

                bundles.name,
                bundles.slug,
                bundles.genres.name,
                bundles.cover.url,

                dlcs.name,
                dlcs.slug,
                dlcs.genres.name,
                dlcs.cover.url,

                expanded_games.name,
                expanded_games.slug,
                expanded_games.genres.name,
                expanded_games.cover.url,

                expansions.name,
                expansions.slug,
                expansions.genres.name,
                expansions.cover.url,

                forks.name,
                forks.slug,
                forks.genres.name,
                forks.cover.url,

                parent_game.name,
                parent_game.slug,
                parent_game.genres.name,
                parent_game.cover.url,

                remakes.name,
                remakes.slug,
                remakes.genres.name,
                remakes.cover.url,

                remasters.name,
                remasters.slug,
                remasters.genres.name,
                remasters.cover.url,

                standalone_expansions.name,
                standalone_expansions.slug,
                standalone_expansions.genres.name,
                standalone_expansions.cover.url,

                websites.url,
                websites.type,

                version_title,
                involved_companies;
            where slug = "${query}";
        `,
            signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch game details from IGDB');
        }

        // Adult and horror games are not shown at all (content-filter.ts): an empty answer is "not found".
        const data = safeGames<Game>(await response.json());

        // EXTRACT STEAM APP IDS
        const steamId = data.flatMap((game: Game) => {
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
        console.log(`[DEBUG] Game: ${data[0]?.name || 'Unknown'}, Steam IDs found:`, steamId);

        // Only fetch deals if we have valid Steam IDs
        // Prices and store names are extras, asked for together and within a
        // time limit: the game page must not wait for CheapShark.
        let deals: Deal[] = [];
        const stores = optional(3000, fetchAllStores(), []);
        if (steamId.length > 0) {
            deals = await optional(3000, fetchAllDeals(steamId), []);
            console.log(`[DEBUG] Found ${deals.length} deals for Steam IDs:`, steamId);
        } else {
            console.log(`[DEBUG] No Steam IDs found for game: ${data[0]?.name || 'Unknown'}`);
        }

        const allStores = await stores;

        if (data.length === 1) {
            // ADD STORE INFO TO DEAL
            data[0].deals = deals.map((deal: Deal) => {
                const store = allStores.find(store => store.storeID === deal.storeID);
                return {
                    ...deal,
                    store: store ? {
                        storeName: store.storeName,
                        isActive: store.isActive,
                        images: store.images,
                    } : null
                };
                // Deal has no `store`: the game page reads it all the same.
            }) as unknown as Game['deals'];
        }

        return data;

    } catch (error) {
        console.error('Error fetching game from IGDB:', error);
        throw new Error('An error occurred while fetching game. Please try again later.');
    }
}, ['igdb-game-details-v2-safe'], { revalidate: 3600 });
