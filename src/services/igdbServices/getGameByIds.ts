'use server'

import { safeGames } from './content-filter';
import { checkRateLimit } from "@/src/utils/rateLimit";
import { headers } from "next/headers";
import { fetchAllDeals } from "@/src/services/cheapsharkServices/getAllDeals";
import { getIgdbAccessToken } from './tokenManager';

interface Website {
    url: string;
    type: number;
}

interface Deal {
    steamAppID: string;
    salePrice: string;
}

export const fetchGameDetailsByIds = async (gameIds: number[]) => {
    // Early return if no game IDs provided
    if (!gameIds || gameIds.length === 0) {
        return [];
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

        const numberOfGames = gameIds.length;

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
                id,
                name, 
                cover.url,
                aggregated_rating,
                rating,
                total_rating, 
                websites.url,
                websites.type,
                themes.name,
                slug;
            where id = (${gameIds.join(', ')});
            limit ${numberOfGames};
          `,
        });

        if (!response.ok) {
            throw new Error('Failed to fetch game details from IGDB');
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
        console.log(`[DEBUG] Game IDs - Steam IDs found:`, steamIds.length, 'unique IDs');

        let prices: Record<string, string> = {};
        if (steamIds.length > 0) {
            try {
                const allDeals = await fetchAllDeals(steamIds);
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
            console.log(`[DEBUG] No Steam IDs found for game IDs`);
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
        console.error(`Error fetching game details for game IDs ${gameIds.join(', ')} from IGDB:`, error);
        return [];
    }
}