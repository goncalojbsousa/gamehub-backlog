/** S4 · What every expert write answers, and how a rule the database refused becomes one. */
import { Prisma } from '@prisma/client';
import type { ErrorCode } from './rules';

export type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorCode; status: number };
export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (error: ErrorCode, status = 409): Result<never> => ({ ok: false, error, status });

/** A rule the database refused (a trigger or a check), as a plain conflict. */
export async function guarded<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
    try {
        return await run();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('open_change');
        if (error instanceof Prisma.PrismaClientKnownRequestError || error instanceof Prisma.PrismaClientUnknownRequestError) {
            console.warn('[expert] refused by the database:', error.message.split('\n').pop());
            return fail('invalid');
        }
        throw error;
    }
}
