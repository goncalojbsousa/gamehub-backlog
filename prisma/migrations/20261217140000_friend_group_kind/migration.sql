-- Friends and family are two menus: a group says which one it belongs to.
-- The groups moved from the old family corner were all called "Gia đình".
ALTER TABLE "FriendGroup"
    ADD COLUMN "kind" VARCHAR(7) NOT NULL DEFAULT 'FRIENDS',
    ADD CONSTRAINT "FriendGroup_kind_check" CHECK ("kind" IN ('FRIENDS', 'FAMILY'));

UPDATE "FriendGroup" SET "kind" = 'FAMILY' WHERE "name" = 'Gia đình';
