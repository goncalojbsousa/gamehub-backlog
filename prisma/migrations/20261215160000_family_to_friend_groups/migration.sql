-- C3: every FamilyLink becomes a two-member friend group called "Gia đình"
-- (spec 02 §C3). Members are the accounts' primary (LINKED) players; an
-- account without one gets it here, as ensurePrimaryPlayer would. Pending
-- FamilyInvites are dropped (people make a new code). The family tables stay
-- until Phase 2 cleanup. Idempotent: a link already moved is skipped.
DO $$
DECLARE
    v_link   record;
    v_parent uuid;
    v_child  uuid;
    v_group  uuid;
BEGIN
    FOR v_link IN SELECT * FROM "FamilyLink" ORDER BY "createdAt" LOOP
        CONTINUE WHEN NOT EXISTS (SELECT 1 FROM "User" WHERE "id" = v_link."parentId")
                   OR NOT EXISTS (SELECT 1 FROM "User" WHERE "id" = v_link."playerId");

        SELECT "id" INTO v_parent FROM "Player" WHERE "userId" = v_link."parentId" AND "status" = 'LINKED' LIMIT 1;
        IF v_parent IS NULL THEN
            v_parent := gen_random_uuid();
            INSERT INTO "Player" ("id", "status", "userId", "linkedAt") VALUES (v_parent, 'LINKED', v_link."parentId", now());
        END IF;
        SELECT "id" INTO v_child FROM "Player" WHERE "userId" = v_link."playerId" AND "status" = 'LINKED' LIMIT 1;
        IF v_child IS NULL THEN
            v_child := gen_random_uuid();
            INSERT INTO "Player" ("id", "status", "userId", "linkedAt") VALUES (v_child, 'LINKED', v_link."playerId", now());
        END IF;

        -- Already moved (re-run) or either side at the 5-group cap: skip.
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM "FriendGroupMember" a JOIN "FriendGroupMember" b ON a."groupId" = b."groupId"
             JOIN "FriendGroup" g ON g."id" = a."groupId"
             WHERE a."playerId" = v_parent AND b."playerId" = v_child AND g."name" = 'Gia đình');
        CONTINUE WHEN (SELECT count(*) FROM "FriendGroupMember" WHERE "playerId" = v_parent) >= 5
                   OR (SELECT count(*) FROM "FriendGroupMember" WHERE "playerId" = v_child) >= 5;

        INSERT INTO "FriendGroup" ("name", "ownerPlayerId", "createdAt")
        VALUES ('Gia đình', v_parent, v_link."createdAt") RETURNING "id" INTO v_group;
        INSERT INTO "FriendGroupMember" ("groupId", "playerId", "role", "nickname", "sharePaused", "joinedAt") VALUES
            (v_group, v_parent, 'OWNER',  left(v_link."parentNickname", 24), false, v_link."createdAt"),
            (v_group, v_child,  'MEMBER', left(v_link."playerNickname", 24), v_link."sharePaused", v_link."createdAt" + interval '1 millisecond');
    END LOOP;

    DELETE FROM "FamilyInvite";
END $$;
