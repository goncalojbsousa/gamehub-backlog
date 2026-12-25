-- Round 21: instant-play (PlayCombo) games become first-class for tracking and
-- reviewing. Instead of a parallel pair of tables, the existing ones gain a
-- source discriminator:
--   IGDB      -> gameId is the IGDB id, playComboId is NULL
--   PLAYCOMBO -> playComboId is the arcade slug, gameId is NULL
-- That keeps moderation, reports, profile statistics and the review queries
-- working unchanged while the two catalogues stay distinguishable.

CREATE TYPE "GameSource" AS ENUM ('IGDB', 'PLAYCOMBO');

-- Existing rows are all IGDB rows.
ALTER TABLE "UserGameStatus" ALTER COLUMN "gameId" DROP NOT NULL;
ALTER TABLE "UserGameStatus" ADD COLUMN "playComboId" VARCHAR(64);
ALTER TABLE "UserGameStatus" ADD COLUMN "source" "GameSource" NOT NULL DEFAULT 'IGDB';

ALTER TABLE "Review" ALTER COLUMN "gameId" DROP NOT NULL;
ALTER TABLE "Review" ADD COLUMN "playComboId" VARCHAR(64);
ALTER TABLE "Review" ADD COLUMN "source" "GameSource" NOT NULL DEFAULT 'IGDB';

-- One status / one review per user per arcade game. Partial, because Postgres
-- considers NULLs distinct, so a plain unique index would not constrain these.
CREATE UNIQUE INDEX "uq_user_playcombo_status"
  ON "UserGameStatus" ("userId", "playComboId")
  WHERE "playComboId" IS NOT NULL;

CREATE UNIQUE INDEX "uq_user_playcombo_review"
  ON "Review" ("userId", "playComboId")
  WHERE "playComboId" IS NOT NULL;

-- Looking up every review of one arcade game.
CREATE INDEX "idx_playcombo_reviews"
  ON "Review" ("playComboId")
  WHERE "playComboId" IS NOT NULL;

-- A row may not point at both catalogues at once.
ALTER TABLE "UserGameStatus" ADD CONSTRAINT "chk_user_game_status_source" CHECK (
  ("source" = 'IGDB'      AND "gameId" IS NOT NULL AND "playComboId" IS NULL) OR
  ("source" = 'PLAYCOMBO' AND "playComboId" IS NOT NULL AND "gameId" IS NULL)
);

ALTER TABLE "Review" ADD CONSTRAINT "chk_review_source" CHECK (
  ("source" = 'IGDB'      AND "gameId" IS NOT NULL AND "playComboId" IS NULL) OR
  ("source" = 'PLAYCOMBO' AND "playComboId" IS NOT NULL AND "gameId" IS NULL)
);
