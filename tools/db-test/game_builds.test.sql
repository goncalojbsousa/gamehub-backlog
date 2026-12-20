-- G1 · GameBuild: immutable builds, one live and one open per game, status chart, backfill rules.
do $$
declare
  u uuid := 'b1000000-0000-4000-8000-000000000001';
  s uuid; g uuid; g2 uuid; b1 uuid; b2 uuid; b3 uuid;
  pass jsonb := '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}';
begin
  insert into "User"(id) values (u);
  insert into "Studio"(name, "contactEmail") values ('Studio Build', 'b@example.com') returning id into s;
  insert into "StudioMember"("studioId", "userId", role) values (s, u, 'OWNER');
  insert into "GameSubmission"("studioId", "submittedById", title, "playUrl", category, description)
  values (s, u, 'Build Game', 'https://example.com/v1', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;

  -- A game still in review takes no build.
  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 2, '1.1', 'Sửa lỗi tải chậm trên điện thoại', 'https://example.com/v2');
    raise exception 'G1: build for a game not approved';
  exception when check_violation then null; end;

  update "GameSubmission" set status = 'APPROVED', "qaGates" = pass, "gameSlug" = 'st-b1000000' where id = g;
  insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status, "qaGates", "liveAt")
  values (g, 1, '1.0', '-', 'https://example.com/v1', 'LIVE', pass, now()) returning id into b1;

  -- A later build starts in the queue, never straight on the shelf.
  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status, "qaGates", "liveAt")
    values (g, 2, '1.1', 'Sửa lỗi', 'https://example.com/v2', 'LIVE', pass, now());
    raise exception 'G1: build 2 inserted live';
  exception when check_violation or unique_violation then null; end;

  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 2, '1 .1', 'Sửa lỗi', 'https://example.com/v2');
    raise exception 'G1: bad version label';
  exception when check_violation then null; end;
  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 2, '1.1', 'Sửa lỗi', 'http://example.com/v2');
    raise exception 'G1: http build';
  exception when check_violation then null; end;

  insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", "submittedById") values (g, 2, '1.1', 'Sửa lỗi tải chậm', 'https://example.com/v2', u) returning id into b2;

  -- One open build per game.
  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 3, '1.2', 'Thêm màn', 'https://example.com/v3');
    raise exception 'G1: two open builds';
  exception when unique_violation then null; end;
  -- Same number twice.
  begin
    insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status) values (g, 2, '1.2', 'x', 'https://example.com/v3', 'CANCELLED');
    raise exception 'G1: duplicate number';
  exception when unique_violation or check_violation then null; end;

  -- Immutable once sent.
  begin
    update "GameBuild" set "playUrl" = 'https://example.com/other' where id = b2;
    raise exception 'G1: playUrl changed';
  exception when check_violation then null; end;
  begin
    update "GameBuild" set "changeNote" = 'khác' where id = b2;
    raise exception 'G1: note changed';
  exception when check_violation then null; end;

  -- Testing needs the four gates; LIVE needs the studio's go and a live date.
  begin
    update "GameBuild" set status = 'TESTING' where id = b2;
    raise exception 'G1: testing without gates';
  exception when check_violation then null; end;
  update "GameBuild" set status = 'IN_QA' where id = b2;
  begin
    update "GameBuild" set status = 'LIVE', "qaGates" = pass, "liveAt" = now() where id = b2;
    raise exception 'G1: IN_QA straight to LIVE';
  exception when check_violation then null; end;
  update "GameBuild" set status = 'TESTING', "qaGates" = pass where id = b2;
  begin
    update "GameBuild" set status = 'LIVE', "liveAt" = now() where id = b2;
    raise exception 'G1: live without the studio playing it';
  exception when check_violation then null; end;
  -- Two live at once is refused: the old one retires first.
  begin
    update "GameBuild" set status = 'LIVE', "liveAt" = now(), "studioOkAt" = now() where id = b2;
    raise exception 'G1: two live builds';
  exception when unique_violation then null; end;
  update "GameBuild" set status = 'RETIRED', "endedAt" = now() where id = b1;
  update "GameBuild" set status = 'LIVE', "liveAt" = now(), "studioOkAt" = now() where id = b2;

  -- Rollback needs a reason; the retired build comes back.
  begin
    update "GameBuild" set status = 'ROLLED_BACK' where id = b2;
    raise exception 'G1: rollback without reason';
  exception when check_violation then null; end;
  update "GameBuild" set status = 'ROLLED_BACK', "reviewerNote" = 'Bản 1.1 văng trên iPhone', "endedAt" = now() where id = b2;
  update "GameBuild" set status = 'LIVE', "endedAt" = null where id = b1;
  begin
    update "GameBuild" set status = 'LIVE' where id = b2;
    raise exception 'G1: rolled back build came back';
  exception when check_violation or unique_violation then null; end;

  -- CHANGES needs a note and rule numbers, and ends the build.
  insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 3, '1.2', 'Thêm màn mới', 'https://example.com/v3') returning id into b3;
  begin
    update "GameBuild" set status = 'CHANGES', "reviewerNote" = 'Có quảng cáo' where id = b3;
    raise exception 'G1: changes without rules';
  exception when check_violation then null; end;
  update "GameBuild" set status = 'CHANGES', "reviewerNote" = 'Có quảng cáo', "ruleCodes" = '{G9K-4}' where id = b3;
  begin
    update "GameBuild" set status = 'SUBMITTED' where id = b3;
    raise exception 'G1: changes reopened';
  exception when check_violation then null; end;

  -- Withdrawing the game cancels the open build; the live one stays as a record.
  insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl") values (g, 4, '1.3', 'Sửa quảng cáo', 'https://example.com/v4');
  update "GameSubmission" set status = 'WITHDRAWN' where id = g;
  if (select status from "GameBuild" where "submissionId" = g and number = 4) <> 'CANCELLED' then raise exception 'G1: open build kept after withdraw'; end if;
  if (select status from "GameBuild" where id = b1) <> 'LIVE' then raise exception 'G1: live build changed on withdraw'; end if;

  -- A deleted user only empties submittedById.
  delete from "User" where id = u;
  if (select "submittedById" from "GameBuild" where id = b2) is not null then raise exception 'G1: submitter kept'; end if;

  if not (select relrowsecurity from pg_class where relname = 'GameBuild') then raise exception 'G1: RLS off'; end if;
  if exists (select 1 from pg_proc where proname like 'game_build%' and not (proconfig @> array['search_path=""'])) then
    raise exception 'G1: function without empty search_path';
  end if;
  if exists (select 1 from information_schema.routine_privileges where routine_name like 'game_build%' and grantee = 'PUBLIC') then
    raise exception 'G1: PUBLIC can execute a build function';
  end if;
end $$;
