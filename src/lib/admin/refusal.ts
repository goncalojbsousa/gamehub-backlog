/** 401 without an account, 403 for an account that is not an admin, null for an admin. */
export function adminRefusal(userId: string | null | undefined, role: string | null | undefined): 401 | 403 | null {
    if (!userId) return 401;
    return role === 'ADMIN' ? null : 403;
}
