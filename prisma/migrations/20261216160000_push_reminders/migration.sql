-- Push reminders (spec 04): opt-in only. One reminder a day for the daily
-- challenge at 19:00 Vietnam time, skipped once the challenge is done; never
-- to an under-18 account after 22:00. A device's subscription belongs to the
-- player that turned it on; turning it off deletes the row.

CREATE TABLE "PushSubscription" (
    "id"         UUID          NOT NULL DEFAULT gen_random_uuid(),
    "playerId"   UUID          NOT NULL,
    "endpoint"   VARCHAR(1000) NOT NULL,
    "p256dh"     VARCHAR(200)  NOT NULL,
    "auth"       VARCHAR(100)  NOT NULL,
    "locale"     VARCHAR(5)    NOT NULL DEFAULT 'vi',
    "lastSentOn" DATE,
    "failures"   SMALLINT      NOT NULL DEFAULT 0,
    "createdAt"  TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "PushSubscription_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PushSubscription_endpoint_key" UNIQUE ("endpoint"),
    CONSTRAINT "PushSubscription_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PushSubscription_endpoint_check" CHECK ("endpoint" LIKE 'https://%'),
    CONSTRAINT "PushSubscription_failures_check" CHECK ("failures" >= 0)
);
CREATE INDEX "idx_push_subscription_player" ON "PushSubscription"("playerId");

ALTER TABLE "PushSubscription" ENABLE ROW LEVEL SECURITY;
