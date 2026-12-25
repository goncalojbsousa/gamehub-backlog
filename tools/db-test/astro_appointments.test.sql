-- A1–A5 · Hẹn giờ thiên văn: presence only near the moment (database clock), guesses only before
-- the deadline, boosts only on the event's Vietnam day for a body in it, ASTRO share links.
do $$
declare
  me uuid := gen_random_uuid();
  g uuid;
  pres bigint;
  v_seen timestamptz;
  n int;
  vn_today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', me) returning "id" into g;

  insert into "AstroEvent"("id", "kind", "at", "bodies", "big") values
    ('opposition-mars-20270219', 'opposition', now() + interval '5 minutes', array['earth','mars'], true),
    ('perihelion-20270103', 'perihelion', now() + interval '20 minutes', array['earth','sun'], false),
    ('parade-20270217', 'parade', now() + interval '30 days', array['mercury','earth','mars','jupiter'], true);

  -- Bad ids and bodies are refused.
  begin
    insert into "AstroEvent"("id", "kind", "at", "bodies") values ('x', 'parade', now(), array['earth']);
    raise exception 'event: bad id accepted';
  exception when check_violation then null; end;
  begin
    insert into "AstroEvent"("id", "kind", "at", "bodies") values ('parade-20270218', 'parade', now(), array['pluto']);
    raise exception 'event: bad body accepted';
  exception when check_violation then null; end;

  -- An event's moment is frozen.
  begin
    update "AstroEvent" set "at" = now() where "id" = 'opposition-mars-20270219';
    raise exception 'event: moment changed';
  exception when raise_exception then
    if sqlerrm <> 'astro_event.frozen' then raise; end if;
  end;

  -- "Tôi đã ở đó": within 10 minutes, seenAt is the database clock whatever is sent.
  insert into "AstroPresence"("eventId", "playerId", "groupId", "seenAt")
    values ('opposition-mars-20270219', me, g, now() - interval '3 hours') returning "id", "seenAt" into pres, v_seen;
  if v_seen <> now() then raise exception 'presence: client time kept (%)', v_seen; end if;
  begin
    insert into "AstroPresence"("eventId", "playerId") values ('perihelion-20270103', me);
    raise exception 'presence: 20 minutes early accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_presence.window' then raise; end if;
  end;
  begin
    update "AstroPresence" set "seenAt" = now() where "id" = pres;
    raise exception 'presence: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_presence.frozen' then raise; end if;
  end;
  insert into "AstroPresence"("eventId", "playerId") values ('opposition-mars-20270219', me) on conflict do nothing;
  select count(*) into n from "AstroPresence" where "playerId" = me;
  if n <> 1 then raise exception 'presence: expected one row, got %', n; end if;

  -- Challenge: open now, deadline later; guesses change until the deadline.
  insert into "AstroChallenge"("eventId", "planets", "opensAt", "deadline", "answerAt")
    values ('parade-20270217', array['mercury','earth','mars','jupiter'], now() - interval '1 day', now() + interval '10 days', now() + interval '30 days');
  insert into "AstroGuess"("eventId", "groupId", "playerId", "guessAt") values ('parade-20270217', g, me, now() + interval '29 days');
  insert into "AstroGuess"("eventId", "groupId", "playerId", "guessAt") values ('parade-20270217', g, me, now() + interval '31 days')
    on conflict ("eventId", "groupId") do update set "guessAt" = excluded."guessAt", "playerId" = excluded."playerId";
  select count(*) into n from "AstroGuess" where "groupId" = g;
  if n <> 1 then raise exception 'guess: expected one row per group, got %', n; end if;
  begin
    update "AstroGuess" set "guessAt" = now() + interval '3 years' where "groupId" = g;
    raise exception 'guess: absurd date accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_guess.range' then raise; end if;
  end;
  -- After the deadline nothing moves.
  update "AstroChallenge" set "deadline" = now() - interval '1 second', "opensAt" = now() - interval '2 days' where "eventId" = 'parade-20270217';
  begin
    update "AstroGuess" set "guessAt" = now() + interval '30 days' where "groupId" = g;
    raise exception 'guess: changed after the deadline';
  exception when raise_exception then
    if sqlerrm <> 'astro_guess.closed' then raise; end if;
  end;
  begin
    insert into "AstroChallenge"("eventId", "planets", "opensAt", "deadline", "answerAt")
      values ('perihelion-20270103', array['earth','mars'], now(), now() - interval '1 day', now());
    raise exception 'challenge: deadline before opening accepted';
  exception when check_violation then null; end;

  -- Boost: the event's Vietnam day, a big event, a body in it.
  insert into "GroupAstroBoost"("groupId", "day", "eventId", "stage")
    values (g, ((now() + interval '5 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'opposition-mars-20270219', 1);
  begin
    insert into "GroupAstroBoost"("groupId", "day", "eventId", "stage")
      values (g, ((now() + interval '5 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 1, 'opposition-mars-20270219', 1);
    raise exception 'boost: wrong day accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_boost.day' then raise; end if;
  end;
  delete from "GroupAstroBoost" where "groupId" = g;
  begin
    insert into "GroupAstroBoost"("groupId", "day", "eventId", "stage")
      values (g, ((now() + interval '5 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'opposition-mars-20270219', 2);
    raise exception 'boost: Moon stage on a Mars opposition accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_boost.body' then raise; end if;
  end;
  begin
    insert into "GroupAstroBoost"("groupId", "day", "eventId", "stage")
      values (g, ((now() + interval '20 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'perihelion-20270103', 1);
    raise exception 'boost: small event accepted';
  exception when raise_exception then
    if sqlerrm <> 'astro_boost.not_big' then raise; end if;
  end;
  begin
    insert into "GroupAstroBoost"("groupId", "day", "eventId", "stage", "factor")
      values (g, ((now() + interval '5 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'opposition-mars-20270219', 3, 3);
    raise exception 'boost: factor 3 accepted';
  exception when check_violation then null; end;

  -- ASTRO links name a presence row and no game.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('Astr0001', 'ASTRO', me, 'copy', pres);
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('Astr0002', 'ASTRO', me, 'copy');
    raise exception 'share: astro without moment accepted';
  exception when check_violation then null; end;

  -- The old random coordinates are still there, untouched.
  perform "posX", "posY", "posZ", "posChangedAt" from "FriendGroup" where "id" = g;

  -- A member who sent the guess leaves Game9K after the deadline: the group's guess stays.
  declare
    friend uuid := gen_random_uuid();
  begin
    insert into "Player"("id", "secretHash") values (friend, repeat('c', 64));
    update "AstroChallenge" set "deadline" = now() + interval '1 day' where "eventId" = 'parade-20270217';
    update "AstroGuess" set "playerId" = friend where "groupId" = g;
    update "AstroChallenge" set "deadline" = now() - interval '1 second' where "eventId" = 'parade-20270217';
    delete from "Player" where "id" = friend;
    select count(*) into n from "AstroGuess" where "groupId" = g and "playerId" is null;
    if n <> 1 then raise exception 'guess: lost when its sender left'; end if;
  end;

  -- Leaving: the group going away takes its guesses and boosts; the player its presences.
  delete from "FriendGroup" where "id" = g;
  select count(*) into n from "AstroGuess" where "groupId" = g;
  if n <> 0 then raise exception 'cascade: guesses left'; end if;
  delete from "Player" where "id" = me;
  select count(*) into n from "AstroPresence" where "playerId" = me;
  if n <> 0 then raise exception 'cascade: presences left'; end if;
  perform vn_today;
end $$;
