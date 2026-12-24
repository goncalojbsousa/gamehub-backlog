-- Doc 115 · "Ai làm game này": the declaration's shape, its confirmation, and a sent build's stays as sent.
do $$
declare
  s uuid; g uuid; b uuid; bad jsonb;
  pass jsonb := '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}';
  five jsonb := '{"art":"HUMAN","audio":"ASSISTED","text":"HUMAN","voice":"NONE","code":"AI"}';
begin
  insert into "Studio"(name, "contactEmail") values ('Studio Made', 'made@example.com') returning id into s;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description)
  values (s, 'Game Made', 'https://example.com/made', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;
  if (select "madeBy" from "GameSubmission" where id = g) is not null then raise exception 'madeBy: old rows must stay null'; end if;
  update "GameSubmission" set "madeBy" = five where id = g;

  foreach bad in array array[
    '{}', '[]', '"HUMAN"', 'null',
    '{"art":"HUMAN"}',
    '{"art":"NONE","audio":"HUMAN","text":"HUMAN","voice":"NONE","code":"AI"}',
    '{"art":"HUMAN","audio":"HUMAN","text":"HUMAN","voice":"NONE","code":"NONE"}',
    '{"art":"human","audio":"HUMAN","text":"HUMAN","voice":"NONE","code":"AI"}',
    '{"art":null,"audio":"HUMAN","text":"HUMAN","voice":"NONE","code":"AI"}',
    '{"art":"HUMAN","audio":"HUMAN","text":"HUMAN","voice":"NONE","code":"AI","score":90}'
  ]::jsonb[] loop
    begin
      update "GameSubmission" set "madeBy" = bad where id = g;
      raise exception 'madeBy: accepted %', bad;
    exception when check_violation then null; end;
  end loop;

  -- A game's own row may leave parts out (undeclared), never be empty; nothing declared, nothing to confirm.
  insert into "GameCuration"("gameSlug") values ('st-made0001');
  begin
    update "GameCuration" set "madeByConfirmedAt" = now() where "gameSlug" = 'st-made0001';
    raise exception 'madeBy: confirmed without a declaration';
  exception when check_violation then null; end;
  update "GameCuration" set "madeBy" = '{"voice":"AI"}', "madeByConfirmedAt" = now() where "gameSlug" = 'st-made0001';
  begin
    update "GameCuration" set "madeBy" = '{}' where "gameSlug" = 'st-made0001';
    raise exception 'madeBy: empty declaration accepted';
  exception when check_violation then null; end;

  -- A sent build keeps its declaration, and the older rules of the guard still hold.
  update "GameSubmission" set status = 'APPROVED', "qaGates" = pass, "gameSlug" = 'st-made0001' where id = g;
  insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", "madeBy")
  values (g, 2, '1.1', 'Đổi nhạc nền', 'https://example.com/made2', five) returning id into b;
  begin
    update "GameBuild" set "madeBy" = jsonb_set(five, '{code}', '"HUMAN"') where id = b;
    raise exception 'madeBy: a sent build changed its declaration';
  exception when check_violation then null; end;
  begin
    update "GameBuild" set "playUrl" = 'https://example.com/other' where id = b;
    raise exception 'madeBy: a sent build changed its link';
  exception when check_violation then null; end;
  begin
    update "GameBuild" set status = 'LIVE', "liveAt" = now(), "qaGates" = pass where id = b;
    raise exception 'madeBy: a build skipped the trial';
  exception when check_violation then null; end;
  update "GameBuild" set status = 'IN_QA' where id = b;

  -- The one own game with a sourced fact: a synthetic voice, waiting for an admin.
  if not exists (select 1 from "GameCuration" where "gameSlug" = 'g9k-english-hunt' and "madeBy" = '{"voice":"AI"}' and "madeByConfirmedAt" is null) then
    raise exception 'madeBy: english-hunt voice';
  end if;
  if exists (select 1 from "GameCuration" where "madeBy" is not null and "gameSlug" not in ('g9k-english-hunt', 'st-made0001')) then
    raise exception 'madeBy: a game was declared by guessing';
  end if;
end $$;
