-- Launchpad: one active version per game, proof before acceptance, a reason before stopping.
do $$
declare s uuid; r uuid; u uuid := 'f1000000-0000-4000-8000-000000000001';
begin
  insert into "User"(id, "birthYear") values (u, 1990);
  insert into "Studio"(name, "contactEmail") values ('Launch Studio', 'l@example.com') returning id into s;
  insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt")
  values ('st-launch01', s, 'Launch Game', 'https://example.com/l', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days');
  insert into "VersionRound"("studioId", "gameSlug", version, title, goals, "budgetVnd", "budgetUse", risks)
  values (s, 'st-launch01', '1.1', 'Thêm 20 màn', 'Mục tiêu', 20000000, 'Chi phí', 'Rủi ro') returning id into r;

  begin
    insert into "VersionRound"("studioId", "gameSlug", version, title, goals, "budgetVnd", "budgetUse", risks)
    values (s, 'st-launch01', '1.2', 'Bản sau', 'Mục tiêu', 20000000, 'Chi phí', 'Rủi ro');
    raise exception 'launchpad: a second active version was accepted';
  exception when unique_violation then null; end;

  begin
    update "VersionRound" set status = 'BUILDING', "openedAt" = now() where id = r;
    raise exception 'launchpad: work started with nobody named as payer';
  exception when check_violation then null; end;

  update "VersionRound" set status = 'OPEN', "openedAt" = now() where id = r;
  begin
    update "VersionRound" set status = 'CANCELLED', "closingNote" = 'ngắn' where id = r;
    raise exception 'launchpad: an open plan stopped without a reason';
  exception when check_violation then null; end;

  insert into "RoundMilestone"("roundId", position, deliverable, percent, "dueOn") values (r, 1, 'Bản thử', 100, '2027-02-01');
  begin
    update "RoundMilestone" set status = 'ACCEPTED', "acceptedAt" = now() where "roundId" = r;
    raise exception 'launchpad: a milestone was accepted without proof';
  exception when check_violation then null; end;
  begin
    update "RoundMilestone" set "evidenceUrl" = 'http://example.com' where "roundId" = r;
    raise exception 'launchpad: http proof accepted';
  exception when check_violation then null; end;
  update "RoundMilestone" set status = 'ACCEPTED', "acceptedAt" = now(), "evidenceUrl" = 'https://example.com/p', report = 'Xong' where "roundId" = r;

  insert into "RoundSupport"("roundId", "userId", "amountVnd") values (r, u, 100000);
  begin
    update "RoundSupport" set "amountVnd" = 12345 where "roundId" = r;
    raise exception 'launchpad: an amount outside the list was accepted';
  exception when check_violation then null; end;

  -- Once delivered, the next version may be planned.
  update "VersionRound" set status = 'DELIVERED', funding = 'SELF', "closedAt" = now() where id = r;
  insert into "VersionRound"("studioId", "gameSlug", version, title, goals, "budgetVnd", "budgetUse", risks)
  values (s, 'st-launch01', '1.2', 'Bản sau', 'Mục tiêu', 20000000, 'Chi phí', 'Rủi ro');

  -- Deleting the account removes its answer.
  delete from "User" where id = u;
  if exists (select 1 from "RoundSupport" where "userId" = u) then raise exception 'launchpad: support outlived the account'; end if;
  if exists (select 1 from pg_class where relname in ('VersionRound', 'RoundMilestone', 'RoundSupport') and not relrowsecurity) then
    raise exception 'launchpad: RLS is off';
  end if;
  delete from "Studio" where id = s;
end $$;
