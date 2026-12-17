-- E1: studio portal constraints.
do $$
declare s uuid; u uuid := 'e1000000-0000-4000-8000-000000000001'; g uuid;
begin
  insert into "User"(id) values (u);
  insert into "Studio"(name, "contactEmail") values ('Studio A', 'a@example.com') returning id into s;
  insert into "StudioMember"("studioId", "userId", role) values (s, u, 'OWNER');

  begin
    insert into "StudioMember"("studioId", "userId", role) values (s, 'e1000000-0000-4000-8000-000000000001', 'BOSS');
    raise exception 'E1: bad role accepted';
  exception when check_violation or unique_violation then null; end;

  begin
    insert into "Studio"(name, "contactEmail") values (' ', 'x@example.com');
    raise exception 'E1: blank studio name accepted';
  exception when check_violation then null; end;

  -- Unused invite cannot point at a studio.
  begin
    insert into "StudioInvite"("codeHash", "expiresAt", "studioId") values (repeat('a', 64), now() + interval '30 days', s);
    raise exception 'E1: unused invite with studio accepted';
  exception when check_violation then null; end;
  insert into "StudioInvite"("codeHash", "expiresAt") values (repeat('b', 64), now() + interval '30 days');
  begin
    insert into "StudioInvite"("codeHash", "expiresAt") values (repeat('b', 64), now());
    raise exception 'E1: duplicate code hash accepted';
  exception when unique_violation then null; end;

  insert into "GameSubmission"("studioId", "submittedById", title, "playUrl", category, description)
  values (s, u, 'Game One', 'https://example.com/g1', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;

  begin
    insert into "GameSubmission"("studioId", title, "playUrl", category, description)
    values (s, 'Bad', 'http://example.com', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.');
    raise exception 'E1: http url accepted';
  exception when check_violation then null; end;

  begin
    insert into "GameSubmission"("studioId", title, "playUrl", category, description)
    values (s, 'Bad', 'https://example.com', 'cards', 'Mô tả đủ hai mươi ký tự cho game.');
    raise exception 'E1: cards category accepted';
  exception when check_violation then null; end;

  -- CHANGES / REJECTED need a note.
  begin
    update "GameSubmission" set status = 'CHANGES' where id = g;
    raise exception 'E1: CHANGES without note accepted';
  exception when check_violation then null; end;
  update "GameSubmission" set status = 'REJECTED', "reviewerNote" = 'Có quảng cáo trước lần chơi đầu.', "ruleCodes" = '{G9K-4}', "rejectedCount" = 1 where id = g;

  begin
    update "GameSubmission" set "rejectedCount" = 3 where id = g;
    raise exception 'E1: third rejection accepted';
  exception when check_violation then null; end;

  -- Deleting the studio removes members and submissions, keeps the used invite.
  update "StudioInvite" set "usedAt" = now(), "studioId" = s where "codeHash" = repeat('b', 64);
  delete from "Studio" where id = s;
  if exists (select 1 from "GameSubmission" where id = g) then raise exception 'E1: submission survived studio'; end if;
  if (select "studioId" from "StudioInvite" where "codeHash" = repeat('b', 64)) is not null then raise exception 'E1: invite kept studio id'; end if;
  if not (select relrowsecurity from pg_class where relname = 'GameSubmission') then raise exception 'E1: RLS off'; end if;
end $$;
