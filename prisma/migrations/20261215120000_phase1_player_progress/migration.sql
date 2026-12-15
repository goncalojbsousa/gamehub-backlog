-- Phase 1 · anonymous-first player identity and progress
--
-- Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md (Vietnamese).
--
-- Every piece of progress is keyed by "Player"."id": a UUID the DEVICE generates
-- on the first visit and keeps in IndexedDB. A guest is a Player with no user.
-- Signing in either links the guest to the account (the UUID is kept) or, when
-- the account already has a player, merges the guest into it
-- (app_private.link_player / app_private.merge_player below).
--
-- Access model: the Next.js server talks to this database through Prisma as the
-- table owner. Nothing here is meant for the Supabase Data API, so every new
-- table has RLS enabled with NO policies and no grants to anon/authenticated,
-- and the functions live in a schema the Data API does not expose.

-- ─── 0. Private schema for server-only functions ─────────────────────────────
CREATE SCHEMA IF NOT EXISTS app_private;
REVOKE ALL ON SCHEMA app_private FROM PUBLIC;

-- ─── 1. Account-level fields (D3) ────────────────────────────────────────────
ALTER TABLE "User"
    ADD COLUMN "birthYear"      SMALLINT,
    ADD COLUMN "birthYearSetAt" TIMESTAMPTZ,
    ADD CONSTRAINT "User_birthYear_check" CHECK ("birthYear" IS NULL OR "birthYear" BETWEEN 1900 AND 2100);

-- ─── 2. Player: the anonymous UUID that owns all progress ────────────────────
CREATE TABLE "Player" (
    "id"           UUID        NOT NULL,           -- generated on the device, never by the server
    "status"       VARCHAR(10) NOT NULL DEFAULT 'GUEST', -- GUEST | LINKED | MERGED
    "userId"       UUID,                           -- set once linked or merged
    "mergedIntoId" UUID,                           -- MERGED only: the account's primary player
    "secretHash"   CHAR(64),                       -- sha256(device secret), hex; guests only
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    "lastSeenAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    "linkedAt"     TIMESTAMPTZ,
    "mergedAt"     TIMESTAMPTZ,

    CONSTRAINT "Player_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Player_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Player_mergedIntoId_fkey" FOREIGN KEY ("mergedIntoId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Player_status_check" CHECK (
        ("status" = 'GUEST'  AND "userId" IS NULL AND "mergedIntoId" IS NULL AND "secretHash" IS NOT NULL)
     OR ("status" = 'LINKED' AND "userId" IS NOT NULL AND "mergedIntoId" IS NULL AND "secretHash" IS NULL)
     OR ("status" = 'MERGED' AND "userId" IS NOT NULL AND "mergedIntoId" IS NOT NULL
                             AND "mergedIntoId" <> "id" AND "secretHash" IS NULL)
    ),
    CONSTRAINT "Player_secretHash_check" CHECK ("secretHash" IS NULL OR "secretHash" ~ '^[0-9a-f]{64}$')
);
-- One primary (LINKED) player per account; merged guests point at it.
CREATE UNIQUE INDEX "Player_one_linked_per_user" ON "Player"("userId") WHERE "status" = 'LINKED';
CREATE INDEX "idx_player_user" ON "Player"("userId");
CREATE INDEX "idx_player_merged_into" ON "Player"("mergedIntoId");
-- Guest clean-up job scans idle guests.
CREATE INDEX "idx_player_guest_last_seen" ON "Player"("lastSeenAt") WHERE "status" = 'GUEST';

-- ─── 3. Curation data the progress rules depend on (A2, A5, B2, E3) ──────────
CREATE TABLE "GameCuration" (
    "gameSlug"       VARCHAR(64) NOT NULL,          -- playcombo-games.json "id"
    "shelf"          VARCHAR(10) NOT NULL DEFAULT 'TRIAL', -- FEATURED | SHELF | TRIAL | REMOVED | HIDDEN
    "ageRating"      VARCHAR(4)  NOT NULL DEFAULT 'ALL',   -- ALL | 12+ | 16+ | 18+
    "primarySkill"   VARCHAR(10),                   -- MEMORY | LOGIC | REFLEX | LANGUAGE | MATH | CREATIVITY
    "secondarySkill" VARCHAR(10),
    "scoreOrder"     VARCHAR(4)  NOT NULL DEFAULT 'DESC',  -- DESC: higher is better; ASC: lower (times)
    "hasResultSdk"   BOOLEAN     NOT NULL DEFAULT false,   -- game reports end-of-round + score (A4)
    "panelScore"     SMALLINT,                      -- P: curation panel score 0-100 (fallback sort, A5)
    "hiddenReason"   VARCHAR(200),
    "updatedAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedById"    UUID,

    CONSTRAINT "GameCuration_pkey" PRIMARY KEY ("gameSlug"),
    CONSTRAINT "GameCuration_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameCuration_shelf_check" CHECK ("shelf" IN ('FEATURED','SHELF','TRIAL','REMOVED','HIDDEN')),
    CONSTRAINT "GameCuration_age_check" CHECK ("ageRating" IN ('ALL','12+','16+','18+')),
    CONSTRAINT "GameCuration_skill_check" CHECK (
        ("primarySkill"   IS NULL OR "primarySkill"   IN ('MEMORY','LOGIC','REFLEX','LANGUAGE','MATH','CREATIVITY'))
    AND ("secondarySkill" IS NULL OR "secondarySkill" IN ('MEMORY','LOGIC','REFLEX','LANGUAGE','MATH','CREATIVITY'))
    AND ("secondarySkill" IS NULL OR "secondarySkill" <> "primarySkill")
    ),
    CONSTRAINT "GameCuration_scoreOrder_check" CHECK ("scoreOrder" IN ('DESC','ASC')),
    CONSTRAINT "GameCuration_panel_check" CHECK ("panelScore" IS NULL OR "panelScore" BETWEEN 0 AND 100)
);
CREATE INDEX "idx_game_curation_updated_by" ON "GameCuration"("updatedById");

-- Nightly quality score Q per game (E3). Q = 0.35E + 0.15D + 0.15S + 0.15T + 0.10P + 0.10M.
CREATE TABLE "GameQualitySnapshot" (
    "gameSlug"       VARCHAR(64) NOT NULL,
    "computedOn"     DATE        NOT NULL,
    "q"              SMALLINT    NOT NULL,
    "e"              SMALLINT    NOT NULL,
    "d"              SMALLINT    NOT NULL,
    "s"              SMALLINT    NOT NULL,
    "t"              SMALLINT    NOT NULL,
    "p"              SMALLINT    NOT NULL,
    "m"              SMALLINT    NOT NULL,
    "sampleSessions" INTEGER     NOT NULL,
    "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "GameQualitySnapshot_pkey" PRIMARY KEY ("gameSlug", "computedOn"),
    CONSTRAINT "GameQualitySnapshot_range_check" CHECK (
        "q" BETWEEN 0 AND 100 AND "e" BETWEEN 0 AND 100 AND "d" BETWEEN 0 AND 100 AND "s" BETWEEN 0 AND 100
    AND "t" BETWEEN 0 AND 100 AND "p" BETWEEN 0 AND 100 AND "m" BETWEEN 0 AND 100 AND "sampleSessions" >= 0)
);

-- ─── 4. Raw play events (append-only, synced from the IndexedDB outbox) ──────
CREATE TABLE "PlayEvent" (
    "id"             BIGINT      GENERATED ALWAYS AS IDENTITY,
    "clientEventId"  UUID        NOT NULL,          -- UUIDv7 made on the device: the idempotency key
    "playerId"       UUID        NOT NULL,          -- current owner (re-keyed on merge)
    "originPlayerId" UUID        NOT NULL,          -- player that recorded it; never changes
    "type"           VARCHAR(12) NOT NULL,          -- GAME_LOAD | ROUND_START | ROUND_END | PLAY_TIME
    "gameSlug"       VARCHAR(64) NOT NULL,
    "score"          BIGINT,                        -- ROUND_END only
    "durationMs"     INTEGER,                       -- load time, round length or play-time chunk
    "day"            DATE        NOT NULL,          -- Vietnam calendar day of occurredAt (server-computed)
    "occurredAt"     TIMESTAMPTZ NOT NULL,          -- device clock, corrected by the server when implausible
    "receivedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
    "flags"          SMALLINT    NOT NULL DEFAULT 0, -- 1 clock corrected · 2 score implausible · 4 over daily cap

    CONSTRAINT "PlayEvent_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PlayEvent_clientEventId_key" UNIQUE ("clientEventId"),
    CONSTRAINT "PlayEvent_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayEvent_type_check" CHECK ("type" IN ('GAME_LOAD','ROUND_START','ROUND_END','PLAY_TIME')),
    CONSTRAINT "PlayEvent_duration_check" CHECK ("durationMs" IS NULL OR "durationMs" BETWEEN 0 AND 3600000),
    CONSTRAINT "PlayEvent_score_check" CHECK ("score" IS NULL OR "type" = 'ROUND_END')
);
CREATE INDEX "idx_play_event_player_time" ON "PlayEvent"("playerId", "occurredAt" DESC);
CREATE INDEX "idx_play_event_game_day" ON "PlayEvent"("gameSlug", "day");

-- First-party product analytics (share funnel, prompts, K factor). No ad tracking.
CREATE TABLE "TrackEvent" (
    "id"            BIGINT      GENERATED ALWAYS AS IDENTITY,
    "clientEventId" UUID        NOT NULL,
    "playerId"      UUID        NOT NULL,
    "name"          VARCHAR(40) NOT NULL,
    "props"         JSONB       NOT NULL DEFAULT '{}'::jsonb,
    "day"           DATE        NOT NULL,
    "occurredAt"    TIMESTAMPTZ NOT NULL,
    "receivedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "TrackEvent_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "TrackEvent_clientEventId_key" UNIQUE ("clientEventId"),
    CONSTRAINT "TrackEvent_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TrackEvent_name_check" CHECK ("name" ~ '^[a-z][a-z0-9_]{1,39}$'),
    CONSTRAINT "TrackEvent_props_check" CHECK (jsonb_typeof("props") = 'object' AND pg_column_size("props") <= 2048)
);
CREATE INDEX "idx_track_event_name_day" ON "TrackEvent"("name", "day");
CREATE INDEX "idx_track_event_player_time" ON "TrackEvent"("playerId", "occurredAt" DESC);

-- ─── 5. Projections (rebuildable from PlayEvent) ─────────────────────────────
CREATE TABLE "PlayerGameStat" (
    "playerId"      UUID        NOT NULL,
    "gameSlug"      VARCHAR(64) NOT NULL,
    "rounds"        INTEGER     NOT NULL DEFAULT 0,
    "playMs"        BIGINT      NOT NULL DEFAULT 0,
    "bestScore"     BIGINT,
    "bestScoreAt"   TIMESTAMPTZ,
    "firstPlayedAt" TIMESTAMPTZ NOT NULL,
    "lastPlayedAt"  TIMESTAMPTZ NOT NULL,
    "favorite"      BOOLEAN     NOT NULL DEFAULT false,
    "pinned"        BOOLEAN     NOT NULL DEFAULT false, -- shown on the public profile (B1), max 3
    "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "PlayerGameStat_pkey" PRIMARY KEY ("playerId", "gameSlug"),
    CONSTRAINT "PlayerGameStat_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayerGameStat_counts_check" CHECK ("rounds" >= 0 AND "playMs" >= 0)
);

-- Per game per Vietnam day: Nghị định 147 limit of 60 minutes per game per day (D3).
CREATE TABLE "PlayerGameDay" (
    "playerId"  UUID        NOT NULL,
    "gameSlug"  VARCHAR(64) NOT NULL,
    "day"       DATE        NOT NULL,
    "rounds"    INTEGER     NOT NULL DEFAULT 0,
    "playMs"    BIGINT      NOT NULL DEFAULT 0,
    "bestScore" BIGINT,

    CONSTRAINT "PlayerGameDay_pkey" PRIMARY KEY ("playerId", "day", "gameSlug"),
    CONSTRAINT "PlayerGameDay_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayerGameDay_counts_check" CHECK ("rounds" >= 0 AND "playMs" >= 0)
);

-- Per Vietnam day: streak (B3), daily total for the 180-minute limit (D3), weekly recap (B5).
CREATE TABLE "PlayerDay" (
    "playerId"        UUID        NOT NULL,
    "day"             DATE        NOT NULL,
    "rounds"          INTEGER     NOT NULL DEFAULT 0,
    "playMs"          BIGINT      NOT NULL DEFAULT 0,
    "challengeDoneAt" TIMESTAMPTZ,

    CONSTRAINT "PlayerDay_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "PlayerDay_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayerDay_counts_check" CHECK ("rounds" >= 0 AND "playMs" >= 0)
);

-- XP total and streak snapshot (B3, B4). Replaces GamificationProfile (HP is dropped).
CREATE TABLE "PlayerProgress" (
    "playerId"      UUID        NOT NULL,
    "totalXp"       INTEGER     NOT NULL DEFAULT 0,
    "currentStreak" INTEGER     NOT NULL DEFAULT 0,
    "longestStreak" INTEGER     NOT NULL DEFAULT 0,
    "lastActiveDay" DATE,
    "streakStartDay" DATE,                     -- first day of the current run (milestone keys)
    "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "PlayerProgress_pkey" PRIMARY KEY ("playerId"),
    CONSTRAINT "PlayerProgress_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Weekly skill score per player (B2), recomputed nightly.
CREATE TABLE "PlayerSkillSnapshot" (
    "playerId"  UUID        NOT NULL,
    "skill"     VARCHAR(10) NOT NULL,
    "weekStart" DATE        NOT NULL, -- Monday, Vietnam calendar
    "score"     SMALLINT    NOT NULL,
    "samples"   INTEGER     NOT NULL,

    CONSTRAINT "PlayerSkillSnapshot_pkey" PRIMARY KEY ("playerId", "skill", "weekStart"),
    CONSTRAINT "PlayerSkillSnapshot_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlayerSkillSnapshot_skill_check" CHECK ("skill" IN ('MEMORY','LOGIC','REFLEX','LANGUAGE','MATH','CREATIVITY')),
    CONSTRAINT "PlayerSkillSnapshot_score_check" CHECK ("score" BETWEEN 0 AND 100 AND "samples" >= 0)
);

-- The XP ledger now belongs to a player. userId stays for rows written before
-- Phase 1 and is filled for linked players, so existing queries keep working.
ALTER TABLE "XpLedgerEntry" ADD COLUMN "playerId" UUID;
ALTER TABLE "XpLedgerEntry" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "XpLedgerEntry"
    ADD CONSTRAINT "XpLedgerEntry_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "XpLedgerEntry_owner_check" CHECK ("userId" IS NOT NULL OR "playerId" IS NOT NULL);
CREATE INDEX "idx_xp_ledger_player_created" ON "XpLedgerEntry"("playerId", "createdAt");
-- Daily caps of the Phase 1 events. For those events "utcDay" holds the
-- Vietnam calendar day (the column name predates Phase 1).
CREATE INDEX "idx_xp_ledger_player_event_day" ON "XpLedgerEntry"("playerId", "eventType", "utcDay");

-- ─── 6. Daily challenge (B3) ─────────────────────────────────────────────────
CREATE TABLE "DailyChallenge" (
    "day"         DATE        NOT NULL,
    "gameSlug"    VARCHAR(64) NOT NULL,
    "goal"        VARCHAR(12) NOT NULL,  -- SCORE | ROUNDS | PLAY_MINUTES
    "target"      BIGINT      NOT NULL,
    "skill"       VARCHAR(10),
    "createdById" UUID,
    "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "DailyChallenge_pkey" PRIMARY KEY ("day"),
    CONSTRAINT "DailyChallenge_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "DailyChallenge_goal_check" CHECK ("goal" IN ('SCORE','ROUNDS','PLAY_MINUTES') AND "target" > 0),
    CONSTRAINT "DailyChallenge_skill_check" CHECK ("skill" IS NULL OR "skill" IN ('MEMORY','LOGIC','REFLEX','LANGUAGE','MATH','CREATIVITY'))
);
CREATE INDEX "idx_daily_challenge_created_by" ON "DailyChallenge"("createdById");

-- ─── 7. Sharing, referral and challenge links (C1, C2) ───────────────────────
CREATE TABLE "ShareLink" (
    "code"            VARCHAR(12) NOT NULL,  -- random base62, one per share action per channel
    "kind"            VARCHAR(10) NOT NULL,  -- GAME | RESULT | CHALLENGE | RECAP | PLAN
    "creatorPlayerId" UUID        NOT NULL,
    "channel"         VARCHAR(10) NOT NULL,  -- zalo | messenger | facebook | tiktok | copy | native | qr
    "gameSlug"        VARCHAR(64),
    "score"           BIGINT,
    "openCount"       INTEGER     NOT NULL DEFAULT 0,
    "createdAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),
    "expiresAt"       TIMESTAMPTZ,           -- CHALLENGE: createdAt + 7 days

    CONSTRAINT "ShareLink_pkey" PRIMARY KEY ("code"),
    CONSTRAINT "ShareLink_creatorPlayerId_fkey" FOREIGN KEY ("creatorPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ShareLink_code_check" CHECK ("code" ~ '^[A-Za-z0-9]{8,12}$'),
    CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN ('GAME','RESULT','CHALLENGE','RECAP','PLAN')),
    CONSTRAINT "ShareLink_channel_check" CHECK ("channel" IN ('zalo','messenger','facebook','tiktok','copy','native','qr')),
    CONSTRAINT "ShareLink_challenge_check" CHECK ("kind" <> 'CHALLENGE' OR ("gameSlug" IS NOT NULL AND "expiresAt" IS NOT NULL))
);
CREATE INDEX "idx_share_link_creator" ON "ShareLink"("creatorPlayerId", "createdAt" DESC);

-- One row per NEW player who arrived through a link (first touch only).
CREATE TABLE "Referral" (
    "id"              BIGINT      GENERATED ALWAYS AS IDENTITY,
    "shareCode"       VARCHAR(12) NOT NULL,
    "inviteePlayerId" UUID        NOT NULL,
    "status"          VARCHAR(20) NOT NULL DEFAULT 'VISITED',
    "visitedAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),
    "firstPlayAt"     TIMESTAMPTZ,
    "qualifiedAt"     TIMESTAMPTZ,           -- invitee came back on a later day (D2 return)
    "rewardGrantedAt" TIMESTAMPTZ,

    CONSTRAINT "Referral_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Referral_inviteePlayerId_key" UNIQUE ("inviteePlayerId"),
    CONSTRAINT "Referral_shareCode_fkey" FOREIGN KEY ("shareCode") REFERENCES "ShareLink"("code") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Referral_inviteePlayerId_fkey" FOREIGN KEY ("inviteePlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Referral_status_check" CHECK ("status" IN
        ('VISITED','PLAYED','QUALIFIED','REJECTED_SELF','REJECTED_EXISTING','REJECTED_CAP'))
);
CREATE INDEX "idx_referral_share_code" ON "Referral"("shareCode");
CREATE INDEX "idx_referral_status_visited" ON "Referral"("status", "visitedAt");

CREATE TABLE "ChallengeAttempt" (
    "shareCode" VARCHAR(12) NOT NULL,
    "playerId"  UUID        NOT NULL,
    "bestScore" BIGINT,
    "rounds"    INTEGER     NOT NULL DEFAULT 0,
    "firstAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    "lastAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "ChallengeAttempt_pkey" PRIMARY KEY ("shareCode", "playerId"),
    CONSTRAINT "ChallengeAttempt_shareCode_fkey" FOREIGN KEY ("shareCode") REFERENCES "ShareLink"("code") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChallengeAttempt_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_challenge_attempt_player" ON "ChallengeAttempt"("playerId");

-- ─── 8. Friend groups (C3, replaces the family corner) ───────────────────────
CREATE TABLE "FriendGroup" (
    "id"            UUID        NOT NULL DEFAULT gen_random_uuid(),
    "name"          VARCHAR(40) NOT NULL,
    "ownerPlayerId" UUID        NOT NULL,
    "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "FriendGroup_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FriendGroup_ownerPlayerId_fkey" FOREIGN KEY ("ownerPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_friend_group_owner" ON "FriendGroup"("ownerPlayerId");

CREATE TABLE "FriendGroupMember" (
    "groupId"     UUID        NOT NULL,
    "playerId"    UUID        NOT NULL,
    "role"        VARCHAR(6)  NOT NULL DEFAULT 'MEMBER', -- OWNER | MEMBER
    "nickname"    VARCHAR(24) NOT NULL,                  -- self-chosen, never the real name by default
    "sharePaused" BOOLEAN     NOT NULL DEFAULT false,
    "joinedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "FriendGroupMember_pkey" PRIMARY KEY ("groupId", "playerId"),
    CONSTRAINT "FriendGroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FriendGroupMember_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FriendGroupMember_role_check" CHECK ("role" IN ('OWNER','MEMBER'))
);
CREATE INDEX "idx_friend_group_member_player" ON "FriendGroupMember"("playerId");

-- Same idea as FamilyInvite: only the SHA-256 of the code is stored.
CREATE TABLE "FriendGroupInvite" (
    "id"               UUID        NOT NULL DEFAULT gen_random_uuid(),
    "groupId"          UUID        NOT NULL,
    "codeHash"         CHAR(64)    NOT NULL,
    "issuedByPlayerId" UUID        NOT NULL,
    "maxUses"          SMALLINT    NOT NULL DEFAULT 49,
    "uses"             SMALLINT    NOT NULL DEFAULT 0,
    "expiresAt"        TIMESTAMPTZ NOT NULL,
    "revokedAt"        TIMESTAMPTZ,
    "createdAt"        TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "FriendGroupInvite_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FriendGroupInvite_codeHash_key" UNIQUE ("codeHash"),
    CONSTRAINT "FriendGroupInvite_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FriendGroupInvite_issuedByPlayerId_fkey" FOREIGN KEY ("issuedByPlayerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FriendGroupInvite_uses_check" CHECK ("maxUses" BETWEEN 1 AND 49 AND "uses" BETWEEN 0 AND "maxUses")
);
CREATE INDEX "idx_friend_group_invite_group" ON "FriendGroupInvite"("groupId");
CREATE INDEX "idx_friend_group_invite_issuer" ON "FriendGroupInvite"("issuedByPlayerId");

-- ─── 9. Server-only functions ────────────────────────────────────────────────

-- Better of two scores for a game, honouring GameCuration.scoreOrder (NULLs lose).
CREATE OR REPLACE FUNCTION app_private.best_score(p_order TEXT, a BIGINT, b BIGINT)
RETURNS BIGINT LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT CASE
        WHEN a IS NULL THEN b
        WHEN b IS NULL THEN a
        WHEN coalesce(p_order, 'DESC') = 'ASC' THEN least(a, b)
        ELSE greatest(a, b)
    END
$$;

-- Recompute XP total and streaks from the ledger and PlayerDay.
-- Streak rule (B3): a day counts when the player finished a round or the daily
-- challenge. One missed day per ISO week is bridged automatically (a free rest
-- day; it never adds to the count and is never sold).
CREATE OR REPLACE FUNCTION app_private.recompute_progress(p_player UUID)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_today   DATE := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_day     DATE;
    v_prev    DATE;
    v_cur     INTEGER := 0;
    v_longest INTEGER := 0;
    v_rests   TEXT[]  := '{}';
    v_start   DATE;
    v_xp      INTEGER;
BEGIN
    FOR v_day IN
        SELECT "day" FROM public."PlayerDay"
         WHERE "playerId" = p_player AND ("rounds" > 0 OR "challengeDoneAt" IS NOT NULL)
         ORDER BY "day"
    LOOP
        IF v_prev IS NULL OR v_day > v_prev + 2 THEN
            v_cur := 1;
            v_start := v_day;
        ELSIF v_day = v_prev + 1 THEN
            v_cur := v_cur + 1;
        ELSIF NOT (to_char(v_prev + 1, 'IYYY-IW') = ANY (v_rests)) THEN
            v_rests := v_rests || to_char(v_prev + 1, 'IYYY-IW');
            v_cur := v_cur + 1;
        ELSE
            v_cur := 1;
            v_start := v_day;
        END IF;
        v_longest := greatest(v_longest, v_cur);
        v_prev := v_day;
    END LOOP;

    -- Still alive today? Yesterday played, or yesterday is this week's rest day.
    IF v_prev IS NULL
       OR (v_prev < v_today - 1
           AND NOT (v_prev = v_today - 2 AND NOT (to_char(v_today - 1, 'IYYY-IW') = ANY (v_rests)))) THEN
        v_cur := 0;
        v_start := NULL;
    END IF;

    SELECT coalesce(sum("xp"), 0) INTO v_xp FROM public."XpLedgerEntry" WHERE "playerId" = p_player;

    INSERT INTO public."PlayerProgress" AS t
        ("playerId", "totalXp", "currentStreak", "longestStreak", "lastActiveDay", "streakStartDay", "updatedAt")
    VALUES (p_player, v_xp, v_cur, v_longest, v_prev, v_start, now())
    ON CONFLICT ("playerId") DO UPDATE SET
        "totalXp"        = excluded."totalXp",
        "currentStreak"  = excluded."currentStreak",
        "longestStreak"  = greatest(t."longestStreak", excluded."longestStreak"),
        "lastActiveDay"  = excluded."lastActiveDay",
        "streakStartDay" = excluded."streakStartDay",
        "updatedAt"     = now();
END;
$$;

-- Move everything a guest owns into an account's primary player. Idempotent:
-- merging an already-merged guest into the same target is a no-op.
-- Nothing is deleted from append-only tables: events are re-keyed, duplicate
-- once-per-game XP is offset by a compensating ledger row.
CREATE OR REPLACE FUNCTION app_private.merge_player(p_from UUID, p_into UUID)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_from public."Player"%ROWTYPE;
    v_into public."Player"%ROWTYPE;
BEGIN
    IF p_from = p_into THEN
        RETURN;
    END IF;

    -- Lock both rows in a fixed order so two concurrent merges cannot deadlock.
    PERFORM 1 FROM public."Player" WHERE "id" IN (p_from, p_into) ORDER BY "id" FOR UPDATE;
    SELECT * INTO v_from FROM public."Player" WHERE "id" = p_from;
    SELECT * INTO v_into FROM public."Player" WHERE "id" = p_into;

    IF v_from."id" IS NULL OR v_into."id" IS NULL THEN
        RAISE EXCEPTION 'player_not_found' USING ERRCODE = 'P0002';
    END IF;
    IF v_from."status" = 'MERGED' AND v_from."mergedIntoId" = p_into THEN
        RETURN;
    END IF;
    IF v_from."status" <> 'GUEST' THEN
        RAISE EXCEPTION 'source_not_guest' USING ERRCODE = '42501';
    END IF;
    IF v_into."status" <> 'LINKED' THEN
        RAISE EXCEPTION 'target_not_linked' USING ERRCODE = '42501';
    END IF;

    -- Raw events: re-key, keep originPlayerId.
    UPDATE public."PlayEvent"  SET "playerId" = p_into WHERE "playerId" = p_from;
    UPDATE public."TrackEvent" SET "playerId" = p_into WHERE "playerId" = p_from;

    -- Per-game totals: sums, best score by the game's order, earliest/latest times.
    INSERT INTO public."PlayerGameStat" AS t
        ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt",
         "firstPlayedAt", "lastPlayedAt", "favorite", "pinned", "updatedAt")
    SELECT p_into, s."gameSlug", s."rounds", s."playMs", s."bestScore", s."bestScoreAt",
           s."firstPlayedAt", s."lastPlayedAt", s."favorite", false, now()
      FROM public."PlayerGameStat" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "gameSlug") DO UPDATE SET
        "rounds"        = t."rounds" + excluded."rounds",
        "playMs"        = t."playMs" + excluded."playMs",
        "bestScore"     = app_private.best_score(
                            (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                            t."bestScore", excluded."bestScore"),
        "bestScoreAt"   = CASE
                            WHEN excluded."bestScore" IS NULL THEN t."bestScoreAt"
                            WHEN t."bestScore" IS NULL THEN excluded."bestScoreAt"
                            WHEN t."bestScore" = excluded."bestScore" THEN least(t."bestScoreAt", excluded."bestScoreAt")
                            WHEN app_private.best_score(
                                   (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                                   t."bestScore", excluded."bestScore") = t."bestScore" THEN t."bestScoreAt"
                            ELSE excluded."bestScoreAt"
                          END,
        "firstPlayedAt" = least(t."firstPlayedAt", excluded."firstPlayedAt"),
        "lastPlayedAt"  = greatest(t."lastPlayedAt", excluded."lastPlayedAt"),
        "favorite"      = t."favorite" OR excluded."favorite",
        "updatedAt"     = now();
    DELETE FROM public."PlayerGameStat" WHERE "playerId" = p_from;

    INSERT INTO public."PlayerGameDay" AS t ("playerId", "gameSlug", "day", "rounds", "playMs", "bestScore")
    SELECT p_into, s."gameSlug", s."day", s."rounds", s."playMs", s."bestScore"
      FROM public."PlayerGameDay" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "day", "gameSlug") DO UPDATE SET
        "rounds"    = t."rounds" + excluded."rounds",
        "playMs"    = t."playMs" + excluded."playMs",
        "bestScore" = app_private.best_score(
                        (SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = t."gameSlug"),
                        t."bestScore", excluded."bestScore");
    DELETE FROM public."PlayerGameDay" WHERE "playerId" = p_from;

    INSERT INTO public."PlayerDay" AS t ("playerId", "day", "rounds", "playMs", "challengeDoneAt")
    SELECT p_into, s."day", s."rounds", s."playMs", s."challengeDoneAt"
      FROM public."PlayerDay" s
     WHERE s."playerId" = p_from
    ON CONFLICT ("playerId", "day") DO UPDATE SET
        "rounds"          = t."rounds" + excluded."rounds",
        "playMs"          = t."playMs" + excluded."playMs",
        "challengeDoneAt" = least(t."challengeDoneAt", excluded."challengeDoneAt");
    DELETE FROM public."PlayerDay" WHERE "playerId" = p_from;

    -- XP: re-key. Daily caps are not clawed back; a once-per-game reward earned
    -- on both players is offset once (append-only, so a negative row).
    UPDATE public."XpLedgerEntry" SET "playerId" = p_into, "userId" = v_into."userId" WHERE "playerId" = p_from;
    INSERT INTO public."XpLedgerEntry"
        ("userId", "playerId", "eventType", "xp", "source", "gameId", "playComboId", "utcDay", "idempotencyKey")
    SELECT v_into."userId", p_into, 'MERGE_DEDUP', -d."xp", d."source", d."gameId", d."playComboId",
           (now() AT TIME ZONE 'UTC')::date, 'merge-dedup:' || d."id"
      FROM public."XpLedgerEntry" d
     WHERE d."playerId" = p_into
       AND d."eventType" IN ('GAME_COMPLETED', 'REVIEW_CREATED', 'FIRST_RECORD')
       AND EXISTS (
            SELECT 1 FROM public."XpLedgerEntry" k
             WHERE k."playerId" = p_into
               AND k."eventType" = d."eventType"
               AND k."source" IS NOT DISTINCT FROM d."source"
               AND k."gameId" IS NOT DISTINCT FROM d."gameId"
               AND k."playComboId" IS NOT DISTINCT FROM d."playComboId"
               AND (k."createdAt", k."id") < (d."createdAt", d."id"))
    ON CONFLICT ("idempotencyKey") DO NOTHING;

    -- Links the guest created now belong to the account.
    UPDATE public."ShareLink" SET "creatorPlayerId" = p_into WHERE "creatorPlayerId" = p_from;

    -- Self-invites revealed by the merge (inviter and invitee are one account).
    -- Checked first: it is the more specific reason.
    UPDATE public."Referral" r
       SET "status" = 'REJECTED_SELF'
      FROM public."ShareLink" s
     WHERE r."shareCode" = s."code"
       AND s."creatorPlayerId" = p_into
       AND (r."inviteePlayerId" IN (p_from, p_into)
            OR r."inviteePlayerId" IN (SELECT p."id" FROM public."Player" p WHERE p."mergedIntoId" = p_into))
       AND r."status" NOT LIKE 'REJECTED%';

    -- Referral where the guest was the invitee: an account that existed before
    -- the visit means the "new" player was not new.
    UPDATE public."Referral" r
       SET "status" = 'REJECTED_EXISTING'
     WHERE r."inviteePlayerId" = p_from
       AND v_into."createdAt" < r."visitedAt"
       AND r."status" NOT LIKE 'REJECTED%';
    INSERT INTO public."ChallengeAttempt" AS t ("shareCode", "playerId", "bestScore", "rounds", "firstAt", "lastAt")
    SELECT a."shareCode", p_into, a."bestScore", a."rounds", a."firstAt", a."lastAt"
      FROM public."ChallengeAttempt" a
     WHERE a."playerId" = p_from
    ON CONFLICT ("shareCode", "playerId") DO UPDATE SET
        "bestScore" = app_private.best_score(
                        (SELECT c."scoreOrder" FROM public."ShareLink" l
                           JOIN public."GameCuration" c ON c."gameSlug" = l."gameSlug"
                          WHERE l."code" = t."shareCode"),
                        t."bestScore", excluded."bestScore"),
        "rounds"    = t."rounds" + excluded."rounds",
        "firstAt"   = least(t."firstAt", excluded."firstAt"),
        "lastAt"    = greatest(t."lastAt", excluded."lastAt");
    DELETE FROM public."ChallengeAttempt" WHERE "playerId" = p_from;

    -- Groups need a signed-in player, so a guest normally has none; kept for safety.
    INSERT INTO public."FriendGroupMember" ("groupId", "playerId", "role", "nickname", "sharePaused", "joinedAt")
    SELECT m."groupId", p_into, m."role", m."nickname", m."sharePaused", m."joinedAt"
      FROM public."FriendGroupMember" m
     WHERE m."playerId" = p_from
    ON CONFLICT ("groupId", "playerId") DO NOTHING;
    DELETE FROM public."FriendGroupMember" WHERE "playerId" = p_from;
    UPDATE public."FriendGroup" SET "ownerPlayerId" = p_into WHERE "ownerPlayerId" = p_from;
    UPDATE public."FriendGroupInvite" SET "issuedByPlayerId" = p_into WHERE "issuedByPlayerId" = p_from;

    -- Derived per-player data is rebuilt, not merged.
    DELETE FROM public."PlayerSkillSnapshot" WHERE "playerId" = p_from;
    DELETE FROM public."PlayerProgress" WHERE "playerId" = p_from;

    UPDATE public."Player"
       SET "status" = 'MERGED', "mergedIntoId" = p_into, "userId" = v_into."userId",
           "secretHash" = NULL, "mergedAt" = now()
     WHERE "id" = p_from;

    PERFORM app_private.recompute_progress(p_into);
END;
$$;

-- Called by the server right after a successful sign-in, once it has checked
-- the device's proof of the guest (sha256(secret) = Player.secretHash).
-- Returns the player id the device must use from now on.
CREATE OR REPLACE FUNCTION app_private.link_player(p_player UUID, p_user UUID)
RETURNS UUID LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_player  public."Player"%ROWTYPE;
    v_primary UUID;
BEGIN
    -- Serialise sign-ins of one account (two devices at once).
    PERFORM pg_advisory_xact_lock(hashtextextended('game9k.link:' || p_user::text, 0));

    SELECT * INTO v_player FROM public."Player" WHERE "id" = p_player FOR UPDATE;
    IF v_player."id" IS NULL THEN
        RAISE EXCEPTION 'player_not_found' USING ERRCODE = 'P0002';
    END IF;

    IF v_player."status" = 'LINKED' THEN
        IF v_player."userId" = p_user THEN RETURN p_player; END IF;
        RAISE EXCEPTION 'player_owned_by_other_user' USING ERRCODE = '42501';
    ELSIF v_player."status" = 'MERGED' THEN
        IF v_player."userId" = p_user THEN RETURN v_player."mergedIntoId"; END IF;
        RAISE EXCEPTION 'player_owned_by_other_user' USING ERRCODE = '42501';
    END IF;

    SELECT "id" INTO v_primary FROM public."Player" WHERE "userId" = p_user AND "status" = 'LINKED';

    IF v_primary IS NULL THEN
        -- First player of this account: the guest UUID becomes the account's UUID.
        UPDATE public."Player"
           SET "status" = 'LINKED', "userId" = p_user, "secretHash" = NULL, "linkedAt" = now()
         WHERE "id" = p_player;
        -- XP rows written before Phase 1 only carry userId.
        UPDATE public."XpLedgerEntry" SET "playerId" = p_player WHERE "userId" = p_user AND "playerId" IS NULL;
        PERFORM app_private.recompute_progress(p_player);
        RETURN p_player;
    END IF;

    PERFORM app_private.merge_player(p_player, v_primary);
    RETURN v_primary;
END;
$$;

-- Award one XP event: idempotent by key, capped per player/event/day.
-- Returns true when a row was written.
CREATE OR REPLACE FUNCTION app_private.award_xp(
    p_player UUID, p_user UUID, p_type TEXT, p_xp INTEGER, p_day DATE,
    p_slug TEXT, p_key TEXT, p_daily_cap INTEGER)
RETURNS BOOLEAN LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_rows INTEGER;
BEGIN
    IF p_daily_cap IS NOT NULL AND (
        SELECT count(*) FROM public."XpLedgerEntry"
         WHERE "playerId" = p_player AND "eventType" = p_type AND "utcDay" = p_day) >= p_daily_cap THEN
        RETURN false;
    END IF;
    INSERT INTO public."XpLedgerEntry"
        ("userId", "playerId", "eventType", "xp", "source", "playComboId", "utcDay", "idempotencyKey")
    VALUES (p_user, p_player, p_type, p_xp,
            CASE WHEN p_slug IS NULL THEN NULL ELSE 'PLAYCOMBO'::public."GameSource" END,
            p_slug, p_day, p_key)
    ON CONFLICT ("idempotencyKey") DO NOTHING;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    RETURN v_rows > 0;
END;
$$;

-- Ingest one sync batch for one player (POST /api/player/sync).
--
-- The route has already validated the SHAPE of every event (zod) and that the
-- game exists in the catalogue; this function owns the RULES, atomically:
--   · idempotency on clientEventId (a duplicate is "accepted", not re-applied)
--   · origin check: an event may come from the player or a guest merged into it
--   · device clock correction (flag 1) and the 24 h/day play-time ceiling (flag 4)
--   · projections: PlayerGameStat, PlayerGameDay, PlayerDay
--   · XP (spec 02 §0.3), the daily challenge (B3), referral progress (C1)
-- Returns {accepted: [ids], rejected: [{clientEventId, reason, permanent}]}.
CREATE OR REPLACE FUNCTION app_private.ingest_events(p_player UUID, p_events JSONB)
RETURNS JSONB LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_player    public."Player"%ROWTYPE;
    v_now       TIMESTAMPTZ := now();
    v_e         JSONB;
    v_id        UUID;
    v_origin    UUID;
    v_type      TEXT;
    v_slug      TEXT;
    v_score     BIGINT;
    v_dur       INTEGER;
    v_at        TIMESTAMPTZ;
    v_day       DATE;
    v_flags     SMALLINT;
    v_rows      INTEGER;
    v_order     TEXT;
    v_prev_best BIGINT;
    v_has_stat  BOOLEAN;
    v_day_ms    BIGINT;
    v_ch        public."DailyChallenge"%ROWTYPE;
    v_gd        public."PlayerGameDay"%ROWTYPE;
    v_done      BOOLEAN;
    v_prog      public."PlayerProgress"%ROWTYPE;
    v_m         INTEGER;
    v_awarded   BOOLEAN := false;
    v_accepted  JSONB := '[]'::jsonb;
    v_rejected  JSONB := '[]'::jsonb;
BEGIN
    -- One batch per player at a time: projections are read-modify-write.
    SELECT * INTO v_player FROM public."Player" WHERE "id" = p_player FOR UPDATE;
    IF v_player."id" IS NULL OR v_player."status" = 'MERGED' THEN
        RAISE EXCEPTION 'player_not_writable' USING ERRCODE = '42501';
    END IF;
    UPDATE public."Player" SET "lastSeenAt" = v_now WHERE "id" = p_player;

    FOR v_e IN SELECT value FROM jsonb_array_elements(p_events) LOOP
        v_id     := (v_e->>'clientEventId')::uuid;
        v_origin := (v_e->>'originPlayerId')::uuid;

        IF v_origin <> p_player AND NOT EXISTS (
            SELECT 1 FROM public."Player" WHERE "id" = v_origin AND "mergedIntoId" = p_player) THEN
            v_rejected := v_rejected || jsonb_build_object('clientEventId', v_id, 'reason', 'foreign_origin', 'permanent', true);
            CONTINUE;
        END IF;

        v_at := (v_e->>'occurredAt')::timestamptz;
        v_flags := 0;
        IF v_at > v_now + interval '5 minutes' OR v_at < v_now - interval '30 days' THEN
            v_at := v_now;
            v_flags := 1;
        END IF;
        v_day := (v_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

        IF v_e->>'kind' = 'track' THEN
            INSERT INTO public."TrackEvent" ("clientEventId", "playerId", "name", "props", "day", "occurredAt")
            VALUES (v_id, p_player, v_e->>'name', coalesce(v_e->'props', '{}'::jsonb), v_day, v_at)
            ON CONFLICT ("clientEventId") DO NOTHING;
            v_accepted := v_accepted || to_jsonb(v_id);
            CONTINUE;
        END IF;

        v_type  := v_e->>'type';
        v_slug  := v_e->>'gameSlug';
        v_score := CASE WHEN v_type = 'ROUND_END' THEN (v_e->>'score')::bigint END;
        v_dur   := (v_e->>'durationMs')::integer;

        IF v_type = 'PLAY_TIME' THEN
            SELECT "playMs" INTO v_day_ms FROM public."PlayerDay" WHERE "playerId" = p_player AND "day" = v_day;
            IF coalesce(v_day_ms, 0) + coalesce(v_dur, 0) > 86400000 THEN
                v_flags := v_flags | 4;
            END IF;
        END IF;

        INSERT INTO public."PlayEvent"
            ("clientEventId", "playerId", "originPlayerId", "type", "gameSlug", "score", "durationMs", "day", "occurredAt", "flags")
        VALUES (v_id, p_player, v_origin, v_type, v_slug, v_score, v_dur, v_day, v_at, v_flags)
        ON CONFLICT ("clientEventId") DO NOTHING;
        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_accepted := v_accepted || to_jsonb(v_id);
        -- Duplicate (already applied) or over the daily ceiling (kept, not counted).
        IF v_rows = 0 OR (v_flags & 4) <> 0 THEN
            CONTINUE;
        END IF;

        SELECT c."scoreOrder" INTO v_order FROM public."GameCuration" c WHERE c."gameSlug" = v_slug;
        v_order := coalesce(v_order, 'DESC');
        SELECT s."bestScore" INTO v_prev_best FROM public."PlayerGameStat" s
         WHERE s."playerId" = p_player AND s."gameSlug" = v_slug;
        v_has_stat := FOUND;

        INSERT INTO public."PlayerGameStat" AS t
            ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt", "firstPlayedAt", "lastPlayedAt")
        VALUES (p_player, v_slug,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_score, CASE WHEN v_score IS NOT NULL THEN v_at END, v_at, v_at)
        ON CONFLICT ("playerId", "gameSlug") DO UPDATE SET
            "rounds"        = t."rounds" + excluded."rounds",
            "playMs"        = t."playMs" + excluded."playMs",
            "bestScore"     = app_private.best_score(v_order, t."bestScore", excluded."bestScore"),
            "bestScoreAt"   = CASE
                                WHEN excluded."bestScore" IS NOT NULL
                                 AND (t."bestScore" IS NULL
                                      OR app_private.best_score(v_order, t."bestScore", excluded."bestScore") <> t."bestScore")
                                THEN excluded."bestScoreAt" ELSE t."bestScoreAt" END,
            "firstPlayedAt" = least(t."firstPlayedAt", excluded."firstPlayedAt"),
            "lastPlayedAt"  = greatest(t."lastPlayedAt", excluded."lastPlayedAt"),
            "updatedAt"     = now();

        INSERT INTO public."PlayerGameDay" AS t ("playerId", "gameSlug", "day", "rounds", "playMs", "bestScore")
        VALUES (p_player, v_slug, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_score)
        ON CONFLICT ("playerId", "day", "gameSlug") DO UPDATE SET
            "rounds"    = t."rounds" + excluded."rounds",
            "playMs"    = t."playMs" + excluded."playMs",
            "bestScore" = app_private.best_score(v_order, t."bestScore", excluded."bestScore")
        RETURNING * INTO v_gd;

        INSERT INTO public."PlayerDay" AS t ("playerId", "day", "rounds", "playMs")
        VALUES (p_player, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END)
        ON CONFLICT ("playerId", "day") DO UPDATE SET
            "rounds" = t."rounds" + excluded."rounds",
            "playMs" = t."playMs" + excluded."playMs";

        -- XP (spec 02 §0.3). Keys carry the player or the event, so a retry or a
        -- merge never pays twice.
        IF NOT v_has_stat THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'NEW_GAME_TRIED', 5, v_day, v_slug,
                                              'newgame:' || p_player || ':' || v_slug, 5) OR v_awarded;
        END IF;
        IF v_type = 'ROUND_END' THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'ROUND_FINISHED', 2, v_day, v_slug,
                                              'round:' || v_id, 20) OR v_awarded;
            IF v_score IS NOT NULL AND v_prev_best IS NOT NULL
               AND app_private.best_score(v_order, v_prev_best, v_score) <> v_prev_best THEN
                v_awarded := app_private.award_xp(p_player, v_player."userId", 'PERSONAL_BEST', 5, v_day, v_slug,
                                                  'pb:' || v_id, 5) OR v_awarded;
            END IF;
            -- C1: the invitee finished a first round.
            UPDATE public."Referral" SET "status" = 'PLAYED', "firstPlayAt" = v_at
             WHERE "inviteePlayerId" = p_player AND "status" = 'VISITED';
        END IF;
        -- C1: back on a later Vietnam day = qualified (unlocks the inviter's reward).
        UPDATE public."Referral" SET "status" = 'QUALIFIED', "qualifiedAt" = v_at
         WHERE "inviteePlayerId" = p_player AND "status" = 'PLAYED'
           AND v_day > ("visitedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

        -- B3: daily challenge for this game and day.
        SELECT * INTO v_ch FROM public."DailyChallenge" WHERE "day" = v_day AND "gameSlug" = v_slug;
        IF FOUND THEN
            v_done := CASE v_ch."goal"
                WHEN 'SCORE'        THEN v_score IS NOT NULL
                                         AND app_private.best_score(v_order, v_score, v_ch."target") = v_score
                WHEN 'ROUNDS'       THEN v_gd."rounds" >= v_ch."target"
                WHEN 'PLAY_MINUTES' THEN v_gd."playMs" >= v_ch."target" * 60000
                ELSE false END;
            IF v_done THEN
                UPDATE public."PlayerDay" SET "challengeDoneAt" = v_at
                 WHERE "playerId" = p_player AND "day" = v_day AND "challengeDoneAt" IS NULL;
                GET DIAGNOSTICS v_rows = ROW_COUNT;
                IF v_rows > 0 THEN
                    v_awarded := app_private.award_xp(p_player, v_player."userId", 'DAILY_CHALLENGE_DONE', 20, v_day, v_slug,
                                                      'daily:' || p_player || ':' || v_day, 1) OR v_awarded;
                END IF;
            END IF;
        END IF;
    END LOOP;

    PERFORM app_private.recompute_progress(p_player);

    -- Streak milestones, once per milestone per run of days.
    SELECT * INTO v_prog FROM public."PlayerProgress" WHERE "playerId" = p_player;
    IF v_prog."streakStartDay" IS NOT NULL THEN
        FOREACH v_m IN ARRAY ARRAY[7, 30, 100] LOOP
            IF v_prog."currentStreak" >= v_m THEN
                IF app_private.award_xp(p_player, v_player."userId", 'STREAK_MILESTONE', 30,
                                        (v_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, NULL,
                                        'streak:' || p_player || ':' || v_m || ':' || v_prog."streakStartDay", NULL) THEN
                    v_awarded := true;
                    PERFORM app_private.recompute_progress(p_player);
                END IF;
            END IF;
        END LOOP;
    END IF;

    RETURN jsonb_build_object('accepted', v_accepted, 'rejected', v_rejected);
END;
$$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app_private FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON SCHEMA app_private FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app_private FROM anon, authenticated';
    END IF;
END $$;

-- ─── 10. Backfill: every existing account gets its primary player ────────────
INSERT INTO "Player" ("id", "status", "userId", "createdAt", "lastSeenAt", "linkedAt")
SELECT gen_random_uuid(), 'LINKED', u."id", u."createdAt", now(), now()
  FROM "User" u
 WHERE NOT EXISTS (SELECT 1 FROM "Player" p WHERE p."userId" = u."id" AND p."status" = 'LINKED');

UPDATE "XpLedgerEntry" x
   SET "playerId" = p."id"
  FROM "Player" p
 WHERE p."userId" = x."userId" AND p."status" = 'LINKED' AND x."playerId" IS NULL;

-- Keep the streaks players already earned under the old rules.
INSERT INTO "PlayerProgress" ("playerId", "totalXp", "currentStreak", "longestStreak", "lastActiveDay")
SELECT p."id", g."totalXp", g."currentStreak", g."longestStreak", g."lastActiveDay"
  FROM "GamificationProfile" g
  JOIN "Player" p ON p."userId" = g."userId" AND p."status" = 'LINKED'
ON CONFLICT ("playerId") DO NOTHING;

-- ─── 11. Lock the new tables away from the Data API ──────────────────────────
ALTER TABLE "Player"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameCuration"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameQualitySnapshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayEvent"           ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TrackEvent"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayerGameStat"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayerGameDay"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayerDay"           ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayerProgress"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlayerSkillSnapshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyChallenge"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ShareLink"           ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Referral"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ChallengeAttempt"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FriendGroup"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FriendGroupMember"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FriendGroupInvite"   ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE $grant$
            REVOKE ALL ON "Player", "GameCuration", "GameQualitySnapshot", "PlayEvent", "TrackEvent",
                          "PlayerGameStat", "PlayerGameDay", "PlayerDay", "PlayerProgress",
                          "PlayerSkillSnapshot", "DailyChallenge", "ShareLink", "Referral",
                          "ChallengeAttempt", "FriendGroup", "FriendGroupMember", "FriendGroupInvite"
              FROM anon, authenticated
        $grant$;
    END IF;
END $$;
