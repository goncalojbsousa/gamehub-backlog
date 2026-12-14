'use server';

import { UserProvider } from '@/src/context/userContext';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';

/**
 * Server-side user data initialization for the root layout.
 *
 * Perf contract (see docs/async-first-loading.md): ONE `auth()` for the whole
 * tree. The session callback reads the DB, and the previous version ran it
 * five times - `auth()` plus four helper server actions, strictly one after
 * another - on every page of the site. The session object already carries
 * name/username/image, so only the role (not in the session payload) needs
 * its own query.
 *
 * Auth data is provided pre-fetched, so the client never flashes a logged-out
 * state for a signed-in visitor.
 */
export default async function UserDataFetcher({ children }: { children: React.ReactNode }) {
    const session = await auth();
    const isAuthenticated = Boolean(session?.user);

    let username = '';
    let usernameSlug = '';
    let userImage = '';
    let userRole = '';

    if (isAuthenticated && session?.user) {
        try {
            // Straight from the session - populated by the session callback -
            // instead of three more auth() calls through helper actions.
            username = session.user.name ?? '';
            usernameSlug = session.user.username ?? '';
            userImage = session.user.image ?? '';

            // The one field the session payload does not carry: a single query,
            // with the same UUID guard the old helper had.
            const uuid: string = session.user.id || '';
            const uuidRegExp: RegExp =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
            if (typeof uuid !== 'string' || !uuidRegExp.test(uuid)) {
                throw new Error('Invalid UUID');
            }
            const user = await prisma.user.findUnique({
                where: { id: uuid },
                select: { role: true },
            });
            userRole = user?.role ?? '';

            // Additional verification: if we can't fetch data, treat as not authenticated
            if (!username && !usernameSlug) {
                console.log('User authenticated but without valid data, treating as not authenticated');
                return (
                    <UserProvider
                        initialData={{
                            isAuthenticated: false,
                            username: '',
                            usernameSlug: '',
                            userImage: '',
                            userRole: '',
                        }}
                    >
                        {children}
                    </UserProvider>
                );
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            // If there's an error fetching data, treat as not authenticated
            return (
                <UserProvider
                    initialData={{
                        isAuthenticated: false,
                        username: '',
                        usernameSlug: '',
                        userImage: '',
                        userRole: '',
                    }}
                >
                    {children}
                </UserProvider>
            );
        }
    }

    // Return UserProvider with fetched or default data
    return (
        <UserProvider
            initialData={{
                isAuthenticated,
                username,
                usernameSlug,
                userImage,
                userRole,
            }}
        >
            {children}
        </UserProvider>
    );
}
