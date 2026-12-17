-- P0 launchpad gates: new defaults, the play-time pair, the sample floor,
-- launch numbers from play and SDK events, rule numbers and the feedback thread.
do $$
declare
  six jsonb := '{"crashFreePct":99.5,"loadSec":3,"firstRoundPct":90,"likePct":85,"d1Pct":14,"d7Pct":5}';
  th_old jsonb := '{"crashFreePct":99,"loadSec":5,"firstRoundPct":85,"likePct":80,"d1Pct":12,"d7Pct":4}';
  th jsonb := '{"crashFreePct":99,"loadSec":5,"firstRoundPct":85,"likePct":80,"d1Pct":12,"d7Pct":4,"playMin":3,"over3Pct":25}';
  d record;
begin
  -- 1. Defaults moved from 30/12 to 12/4.
  select * into d from "ExpertLaunchDefaults" where id = 1;
  if d."d1Pct" <> 12 or d."d7Pct" <> 4 then raise exception 'P0-1 defaults %/%', d."d1Pct", d."d7Pct"; end if;

  -- 2. Play-time pair: one of the two is enough, neither fails, old thresholds do not ask.
  if not app_private.expert_metrics_pass(six || '{"playMin":3.4,"over3Pct":10}', th) then raise exception 'P0-2 average alone should pass'; end if;
  if not app_private.expert_metrics_pass(six || '{"playMin":1.5,"over3Pct":31}', th) then raise exception 'P0-2 share alone should pass'; end if;
  if app_private.expert_metrics_pass(six || '{"playMin":2.9,"over3Pct":24}', th) then raise exception 'P0-2 both short passed'; end if;
  if app_private.expert_metrics_pass(six, th) then raise exception 'P0-2 missing play time passed'; end if;
  if not app_private.expert_metrics_pass(six, th_old) then raise exception 'P0-2 old thresholds now ask for play time'; end if;
  if app_private.expert_metrics_pass(jsonb_set(six, '{d1Pct}', '11') || '{"playMin":4}', th) then raise exception 'P0-2 low D1 passed'; end if;

  -- Expanding needs 300 plays.
  begin
    insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", plays)
      values ('p0-game', 'EXPAND', 'Đủ số nhưng ít lượt', six || '{"playMin":4}', th, current_date - 8, current_date, 120);
    raise exception 'P0-2 expand on 120 plays';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", plays)
      values ('p0-game', 'EXPAND', 'Không đủ thời gian chơi', six || '{"playMin":2,"over3Pct":12}', th, current_date - 8, current_date, 400);
    raise exception 'P0-2 expand with short play';
  exception when check_violation then null; end;
  insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", plays)
    values ('p0-game', 'EXPAND', 'Mọi chỉ số đạt', six || '{"playMin":2,"over3Pct":27}', th, current_date - 8, current_date, 400);
  -- Fix-and-retry needs no sample.
  insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", plays)
    values ('p0-game', 'FIX_RETRY', 'Còn sớm, sửa trước', six, th, current_date - 2, current_date, 12);
end $$;

-- 2 + 3. Launch numbers.
do $$
declare
  pa uuid := gen_random_uuid(); pb uuid := gen_random_uuid(); pc uuid := gen_random_uuid(); pd uuid := gen_random_uuid();
  r record;
begin
  insert into "Player"("id", "secretHash") values (pa, repeat('a', 64)), (pb, repeat('b', 64)), (pc, repeat('c', 64)), (pd, repeat('d', 64));
  -- Four plays with time: a twice (4 min, 1 min), b 5 min, c 30 s. d only opened the game.
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values
    (pa, 'p0-game', '2026-12-01', 2, 240000), (pa, 'p0-game', '2026-12-02', 1, 60000),
    (pb, 'p0-game', '2026-12-01', 3, 300000),
    (pc, 'p0-game', '2026-12-01', 0, 30000),
    (pa, 'other', '2026-12-01', 9, 900000);
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (gen_random_uuid(), pa, pa, 'GAME_LOAD', 'p0-game', 2000, '2026-12-01', '2026-12-01T03:00:00Z'),
    (gen_random_uuid(), pd, pd, 'GAME_LOAD', 'p0-game', 9000, '2026-12-01', '2026-12-01T03:00:00Z'),
    -- Rounds of 60 s and 120 s for a; a start with no end for b is not a round.
    (gen_random_uuid(), pa, pa, 'ROUND_START', 'p0-game', null, '2026-12-01', '2026-12-01T03:01:00Z'),
    (gen_random_uuid(), pa, pa, 'ROUND_END',   'p0-game', null, '2026-12-01', '2026-12-01T03:02:00Z'),
    (gen_random_uuid(), pa, pa, 'ROUND_START', 'p0-game', null, '2026-12-01', '2026-12-01T03:03:00Z'),
    (gen_random_uuid(), pa, pa, 'ROUND_END',   'p0-game', null, '2026-12-01', '2026-12-01T03:05:00Z'),
    (gen_random_uuid(), pb, pb, 'ROUND_START', 'p0-game', null, '2026-12-01', '2026-12-01T04:00:00Z');
  -- SDK: a and b were ready after 1.2 s / 1.8 s; b's play had an error; c never spoke the SDK.
  insert into "TrackEvent"("clientEventId", "playerId", name, props, day, "occurredAt") values
    (gen_random_uuid(), pa, 'game_ready', '{"gameSlug":"p0-game","ms":1200}', '2026-12-01', '2026-12-01T03:00:01Z'),
    (gen_random_uuid(), pb, 'game_ready', '{"gameSlug":"p0-game","ms":1800}', '2026-12-01', '2026-12-01T04:00:01Z'),
    (gen_random_uuid(), pb, 'game_error', '{"gameSlug":"p0-game","kind":"TypeError"}', '2026-12-01', '2026-12-01T04:01:00Z'),
    (gen_random_uuid(), pb, 'game_ready', '{"gameSlug":"other","ms":99999}', '2026-12-01', '2026-12-01T04:00:01Z');

  select * into r from app_private.game_launch_stats(array['p0-game', 'none'], '2026-12-01', '2026-12-14') where slug = 'p0-game';
  if r.plays <> 5 then raise exception 'P0-3 plays %', r.plays; end if;               -- a×2, b, c, d
  if r.players <> 4 then raise exception 'P0-3 players %', r.players; end if;
  -- (240 + 60 + 300 + 30) s / 4 players = 157.5 s = 2.6 min
  if r.play_min <> 2.6 then raise exception 'P0-3 minutes per player %', r.play_min; end if;
  if r.over3_pct <> 40 then raise exception 'P0-3 over 3 minutes %', r.over3_pct; end if; -- 2 of 5
  if r.round_median_sec <> 90 then raise exception 'P0-3 round median %', r.round_median_sec; end if;
  if r.ready_n <> 2 or r.ready_median_ms <> 1500 then raise exception 'P0-3 ready % / %', r.ready_n, r.ready_median_ms; end if;
  if r.sdk_plays <> 2 or r.error_plays <> 1 then raise exception 'P0-3 sdk % / errors %', r.sdk_plays, r.error_plays; end if;

  select * into r from app_private.game_launch_stats(array['none'], '2026-12-01', '2026-12-14');
  if r.plays <> 0 or r.play_min is not null or r.over3_pct is not null or r.ready_median_ms is not null then raise exception 'P0-3 empty game has numbers'; end if;
end $$;

-- 5. Rule numbers and the feedback thread.
do $$
declare s uuid; g uuid; u uuid; m int;
begin
  insert into "User"(id, email) values (gen_random_uuid(), 'qa-p0@example.com') returning id into u;
  insert into "Studio"(name, "contactEmail") values ('Studio P0', 'p0@example.com') returning id into s;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description)
    values (s, 'Game P0', 'https://example.com/p0', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;

  begin
    update "GameSubmission" set status = 'CHANGES', "reviewerNote" = 'Âm thanh vẫn kêu sau lớp phủ.' where id = g;
    raise exception 'P0-5 sent back without a rule';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set status = 'CHANGES', "reviewerNote" = 'x', "ruleCodes" = '{G9K-0}' where id = g;
    raise exception 'P0-5 rule G9K-0 accepted';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set status = 'CHANGES', "reviewerNote" = 'x', "ruleCodes" = '{"G9K-1;x"}' where id = g;
    raise exception 'P0-5 odd rule code accepted';
  exception when check_violation then null; end;
  update "GameSubmission" set status = 'CHANGES', "reviewerNote" = 'Âm thanh vẫn kêu sau lớp phủ.', "ruleCodes" = '{G9K-7,G9K-12}' where id = g;

  insert into "SubmissionMessage"("submissionId", "authorId", side, kind, body, "ruleCodes")
    values (g, u, 'TEAM', 'VERDICT', 'Âm thanh vẫn kêu sau lớp phủ.', '{G9K-7}');
  insert into "SubmissionMessage"("submissionId", "authorId", side, body) values (g, u, 'STUDIO', 'Đã tắt tiếng khi mở lớp phủ, nhờ xem lại.');
  begin
    insert into "SubmissionMessage"("submissionId", side, kind, body) values (g, 'TEAM', 'VERDICT', 'Không có số quy tắc');
    raise exception 'P0-5 verdict without rule';
  exception when check_violation then null; end;
  begin
    insert into "SubmissionMessage"("submissionId", side, kind, body) values (g, 'STUDIO', 'VERDICT', 'Studio tự trượt');
    raise exception 'P0-5 studio verdict';
  exception when check_violation then null; end;
  begin
    insert into "SubmissionMessage"("submissionId", side, body, "ruleCodes") values (g, 'STUDIO', 'Trích quy tắc', '{G9K-1}');
    raise exception 'P0-5 studio cites a rule';
  exception when check_violation then null; end;
  begin
    insert into "SubmissionMessage"("submissionId", side, kind, body) values (g, 'TEAM', 'RESUBMIT', 'Gửi lại thay studio');
    raise exception 'P0-5 team resubmit';
  exception when check_violation then null; end;
  begin
    insert into "SubmissionMessage"("submissionId", side, body) values (g, 'STUDIO', '   ');
    raise exception 'P0-5 empty message';
  exception when check_violation then null; end;

  -- Resubmitting clears the codes; the thread stays.
  update "GameSubmission" set status = 'SUBMITTED', "ruleCodes" = '{}' where id = g;
  insert into "SubmissionMessage"("submissionId", side, kind, body) values (g, 'STUDIO', 'RESUBMIT', 'Bản mới đã gửi');
  select count(*) into m from "SubmissionMessage" where "submissionId" = g;
  if m <> 3 then raise exception 'P0-5 thread has % messages', m; end if;

  -- Deleting the studio takes the thread with the submission; deleting the user keeps the message.
  delete from "User" where id = u;
  if exists (select 1 from "SubmissionMessage" where "authorId" is not null and "submissionId" = g) then raise exception 'P0-5 author kept'; end if;
  delete from "Studio" where id = s;
  if exists (select 1 from "SubmissionMessage" where "submissionId" = g) then raise exception 'P0-5 thread survived'; end if;
end $$;
