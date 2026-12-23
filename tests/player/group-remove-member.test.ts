// V-18 (docs/nghiep-vu/06-nhom-gia-dinh.md): the owner takes a member out of the group. Real server code on every migration.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let friends: typeof import('../../src/lib/friends/server');

before(async () => {
    process.env.AUTH_SECRET ??= 'test-only-secret';
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port: free } = s.address() as AddressInfo;
            s.close(() => resolve(free));
        });
    });
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    friends = await import('../../src/lib/friends/server');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

async function player(): Promise<string> {
    const userId = randomUUID();
    const id = randomUUID();
    await db.query(`insert into "User"(id, email) values ($1, $2)`, [userId, `${userId}@example.com`]);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [id, userId]);
    return id;
}
async function group(kind: 'FRIENDS' | 'FAMILY' = 'FRIENDS') {
    const [owner, deputy, member] = [await player(), await player(), await player()];
    const g = (await friends.createGroup(owner, 'Nhóm thử', 'Chủ', kind)).id;
    await db.query(`insert into "FriendGroupMember"("groupId", "playerId", nickname, role) values ($1, $2, 'Phó', 'DEPUTY'), ($1, $3, 'Bạn', 'MEMBER')`, [g, deputy, member]);
    return { g, owner, deputy, member };
}
const members = async (g: string) => (await db.query<{ p: string }>(`select "playerId" p from "FriendGroupMember" where "groupId" = $1`, [g])).rows.map((r) => r.p).sort();
const code = (expected: string) => (e: unknown) => (e as { code?: string }).code === expected;

test('the owner removes a member: gone from the group with what they sent, the old code no longer lets them in', async () => {
    for (const kind of ['FRIENDS', 'FAMILY'] as const) {
        const { g, owner, deputy, member } = await group(kind);
        await db.query(`insert into "GroupMoment"("groupId", "senderPlayerId", kind, "gameSlug", "chipPose", note) values ($1, $2, 'CHEER', 'g9k-2048', 'cheer', 'FUN')`, [g, member]);
        const invite = await friends.createInvite(g, owner);
        assert.deepEqual(await friends.removeMember(g, owner, member), { removed: true });
        assert.deepEqual(await members(g), [owner, deputy].sort());
        assert.equal((await db.query(`select 1 from "GroupMoment" where "groupId" = $1`, [g])).rows.length, 0);
        await assert.rejects(friends.groupBoard(g, member), code('friends.not_member'));
        await assert.rejects(friends.joinByCode(invite.code, member, 'Bạn'), code('friends.invite_invalid'));
        assert.equal((await db.query(`select 1 from "Player" where id = $1`, [member])).rows.length, 1, 'the player and their own play stay');
        // A new code works as before.
        assert.equal((await friends.joinByCode((await friends.createInvite(g, owner)).code, await player(), 'Mới')).groupId, g);
    }
});

test('nobody but the owner may: a deputy, a member, the owner of another group, oneself', async () => {
    const { g, owner, deputy, member } = await group();
    const other = await group();
    const before = await members(g);
    await assert.rejects(friends.removeMember(g, deputy, member), code('friends.forbidden'));
    await assert.rejects(friends.removeMember(g, member, deputy), code('friends.forbidden'));
    await assert.rejects(friends.removeMember(g, deputy, owner), code('friends.forbidden'));
    await assert.rejects(friends.removeMember(g, other.owner, member), code('friends.not_member'));
    await assert.rejects(friends.removeMember(g, owner, other.member), code('friends.not_member'));
    await assert.rejects(friends.removeMember(g, owner, owner), code('friends.invalid'));
    assert.deepEqual(await members(g), before);
    // The owner may take a deputy out too; a second press finds nobody.
    await friends.removeMember(g, owner, deputy);
    await assert.rejects(friends.removeMember(g, owner, deputy), code('friends.not_member'));
});

test('the route refuses a banned account and checks both ids before anything else', () => {
    const s = readFileSync('src/app/api/friends/[id]/members/[playerId]/route.ts', 'utf8');
    assert.ok(s.indexOf('refuseBanned()') < s.indexOf('removeMember(id'));
    assert.match(s, /!isUuid\(id\) \|\| !isUuid\(target\)/);
});
