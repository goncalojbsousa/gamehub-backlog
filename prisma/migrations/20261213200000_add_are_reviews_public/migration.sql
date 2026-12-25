-- Round 34: a review-privacy switch that is independent of the profile switch.
--
-- `isProfilePublic` hides the profile page (bio, backlog, review tab) behind a
-- private wall, but it says nothing about the reviews a person wrote on game
-- pages - those were always public. This column is the separate answer to
-- "do other people get to read my reviews?", so turning the profile private and
-- turning the reviews private are two decisions, not one.

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "areReviewsPublic" BOOLEAN NOT NULL DEFAULT true;
