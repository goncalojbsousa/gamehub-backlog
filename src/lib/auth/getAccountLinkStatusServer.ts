'use server'

import { auth } from "@/src/lib/auth/authConfig";
import { prisma } from '@/src/lib/prisma';


export const getAccountLinkStatus = async () => {
    const session = await auth();
    if (!session) {
        throw new Error("Unauthorized");
    }

    const uuid: string = session.user?.id || "";

    // SANITIZE INPUT
    const uuidRegExp: RegExp =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
    if (typeof uuid !== "string" || !uuidRegExp.test(uuid)) {
        throw new Error("Invalid UUID");
    }

    // CHECK IF USER HAS A GOOGLE ACCOUNT LINKED
    try {
        const account = await prisma.account.findFirst({
            where: {
                provider: 'google',
                userId: uuid
            }
        });
        return !!account;
    } catch (error) {
        console.error("Failed to check if user has google account linked", error)
        return false;
    }
}