/**
 * S4 · The six-digit signing code, shared by the two forms an expert signs: the
 * verification form (doc 17) and the knowledge check (doc 76). A code belongs
 * to one person and one form; only its SHA-256 is stored.
 */
import { prisma } from '@/src/lib/prisma';
import type { Viewer } from './auth';
import { hashSignCode, newSignCode } from './codes';
import { sendSignCode } from './mailer';
import { fail, ok, type Result } from './result';
import { SIGN_CODES_PER_HOUR, SIGN_CODE_TRIES, SIGN_CODE_TTL_MS } from './rules';

export type SignTarget = { verificationId: string } | { knowledgeCheckId: string };
const formId = (t: SignTarget) => ('verificationId' in t ? t.verificationId : t.knowledgeCheckId);

/** Emails a fresh code to the person's own account address; older codes for the same form end. */
export async function issueSignCode(v: Viewer, target: SignTarget, game: { gameTitle: string; buildVersion: string }): Promise<Result<{ minutes: number }>> {
    const hour = new Date(Date.now() - 60 * 60_000);
    if ((await prisma.expertSignCode.count({ where: { userId: v.id, createdAt: { gte: hour } } })) >= SIGN_CODES_PER_HOUR) return fail('invalid', 429);
    const code = newSignCode();
    const now = new Date();
    await prisma.$transaction([
        // A new code ends the older ones of the same person for the same form.
        prisma.expertSignCode.updateMany({ where: { ...target, userId: v.id, usedAt: null }, data: { attempts: SIGN_CODE_TRIES } }),
        prisma.expertSignCode.create({ data: { ...target, userId: v.id, codeHash: hashSignCode(formId(target), v.id, code), createdAt: now, expiresAt: new Date(now.getTime() + SIGN_CODE_TTL_MS) } }),
    ]);
    const minutes = SIGN_CODE_TTL_MS / 60_000;
    const sent = await sendSignCode({ to: v.email, code, ...game, minutes, form: 'knowledgeCheckId' in target ? 'knowledge' : 'verification' });
    return sent ? ok({ minutes }) : fail('mail', 503);
}

/** The id of the person's live code for this form when `code` matches it; a miss counts as a try. */
export async function matchSignCode(v: Viewer, target: SignTarget, code: string, now: Date): Promise<string | null> {
    const live = await prisma.expertSignCode.findFirst({
        where: { ...target, userId: v.id, usedAt: null, expiresAt: { gt: now }, attempts: { lt: SIGN_CODE_TRIES } },
        orderBy: { createdAt: 'desc' },
    });
    if (!live) return null;
    if (live.codeHash === hashSignCode(formId(target), v.id, code)) return live.id;
    await prisma.expertSignCode.update({ where: { id: live.id }, data: { attempts: { increment: 1 } } });
    return null;
}
