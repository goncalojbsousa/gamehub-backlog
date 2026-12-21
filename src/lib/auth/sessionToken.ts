/**
 * Keeps the session token in step with the database.
 *
 * Kept apart from `authConfig.ts` so it can be tested without Auth.js or a
 * database: the caller passes the lookup.
 */

export type TokenUser = {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    username: string | null;
    role: string | null;
};

type Token = Record<string, unknown>;

/**
 * Copies the account's current fields onto the token.
 *
 * Returns `null` when the account no longer exists, which tells Auth.js to
 * clear the cookie. Without this a browser that still held the cookie of a
 * deleted account counted as signed in: the sign-in page sent it straight
 * back and the button seemed to do nothing, while every API answered 401.
 *
 * If the lookup itself fails the token is kept as it is: a database hiccup
 * must not sign anybody out.
 */
export async function syncToken<T extends Token>(
    token: T,
    id: string | undefined,
    find: (id: string) => Promise<TokenUser | null>,
): Promise<T | null> {
    if (!id) return token;
    let db: TokenUser | null;
    try {
        db = await find(id);
    } catch (e) {
        console.error('jwt callback DB fetch error:', e);
        return token;
    }
    if (!db) return null;
    return {
        ...token,
        id: db.id,
        name: db.name,
        email: db.email,
        // Some adapters place image in picture; keep that name.
        picture: db.image,
        username: db.username,
        role: db.role,
    };
}
