/** The signed-in account as the passkey routes need it. */
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { addRefusal } from './rules';

export async function passkeyAccount() {
    const session = await auth();
    const user = session?.user as { id?: string; authAt?: number } | undefined;
    if (!user?.id) return null;
    const row = await prisma.user.findUnique({
        where: { id: user.id },
        select: { id: true, username: true, name: true, birthYear: true, passkeys: { orderBy: { createdAt: 'asc' } } },
    });
    if (!row) return null;
    return { ...row, refusal: addRefusal({ birthYear: row.birthYear, count: row.passkeys.length, authAt: user.authAt }) };
}
