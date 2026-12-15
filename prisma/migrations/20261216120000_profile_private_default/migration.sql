-- D4: a new account's profile starts private; the player turns it on in
-- settings. Existing accounts keep the choice they have.
ALTER TABLE "User" ALTER COLUMN "isProfilePublic" SET DEFAULT false;
