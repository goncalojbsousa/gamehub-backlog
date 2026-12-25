-- Studio members: invites and the rule that a studio keeps an owner.
do $$
declare s uuid; o uuid := 'e5000000-0000-4000-8000-000000000001'; m uuid := 'e5000000-0000-4000-8000-000000000002'; i uuid;
begin
  insert into "User"(id) values (o), (m);
  insert into "Studio"(name, "contactEmail") values ('Studio M', 'm@example.com') returning id into s;
  insert into "StudioMember"("studioId", "userId", role) values (s, o, 'OWNER'), (s, m, 'MEMBER');

  insert into "StudioMemberInvite"("studioId", "codeHash", "createdById", "expiresAt")
  values (s, repeat('c', 64), o, now() + interval '7 days') returning id into i;

  begin
    insert into "StudioMemberInvite"("studioId", "codeHash", "expiresAt") values (s, repeat('c', 64), now() + interval '7 days');
    raise exception 'members: duplicate code hash accepted';
  exception when unique_violation then null; end;

  begin
    insert into "StudioMemberInvite"("studioId", "codeHash", "expiresAt") values (s, repeat('d', 64), now() + interval '60 days');
    raise exception 'members: 60-day invite accepted';
  exception when check_violation then null; end;

  begin
    update "StudioMemberInvite" set "usedAt" = now(), "revokedAt" = now() where id = i;
    raise exception 'members: used and revoked accepted';
  exception when check_violation then null; end;

  begin
    update "StudioMemberInvite" set "usedById" = m where id = i;
    raise exception 'members: used by without usedAt accepted';
  exception when check_violation then null; end;
  update "StudioMemberInvite" set "usedAt" = now(), "usedById" = m where id = i;

  -- The last owner cannot leave or step down while others remain; a member can leave.
  begin
    delete from "StudioMember" where "studioId" = s and "userId" = o;
    set constraints all immediate;
    raise exception 'members: last owner removed';
  exception when check_violation then null; end;
  begin
    update "StudioMember" set role = 'MEMBER' where "studioId" = s and "userId" = o;
    set constraints all immediate;
    raise exception 'members: last owner demoted';
  exception when check_violation then null; end;

  delete from "StudioMember" where "studioId" = s and "userId" = m;
  set constraints all immediate;
  set constraints all deferred;

  -- Hand over in one transaction: new owner first, then the old one steps down.
  insert into "StudioMember"("studioId", "userId", role) values (s, m, 'OWNER');
  update "StudioMember" set role = 'MEMBER' where "studioId" = s and "userId" = o;
  set constraints all immediate;
  set constraints all deferred;

  -- Deleting the last owner's account is never blocked: the longest-standing member takes over.
  update "StudioMember" set role = 'OWNER' where "studioId" = s and "userId" = o;
  update "StudioMember" set role = 'MEMBER' where "studioId" = s and "userId" = m;
  set constraints all immediate;
  set constraints all deferred;
  insert into "User"(id) values ('e5000000-0000-4000-8000-000000000003');
  insert into "StudioMember"("studioId", "userId", role, "joinedAt") values (s, 'e5000000-0000-4000-8000-000000000003', 'MEMBER', now() + interval '1 day');
  delete from "User" where id = o;
  set constraints all immediate;
  set constraints all deferred;
  if not exists (select 1 from "StudioMember" where "studioId" = s and "userId" = m and role = 'OWNER') then
    raise exception 'members: oldest member did not take over';
  end if;
  if (select count(*) from "StudioMember" where "studioId" = s and role = 'OWNER') <> 1 then raise exception 'members: wrong owner count'; end if;

  -- The last owner of a studio with nobody else can delete their account too.
  delete from "StudioMember" where "studioId" = s and "userId" = 'e5000000-0000-4000-8000-000000000003';
  delete from "User" where id = m;
  set constraints all immediate;
  set constraints all deferred;

  -- Deleting the studio is never blocked, and takes its invites with it.
  delete from "Studio" where id = s;
  set constraints all immediate;
  if exists (select 1 from "StudioMemberInvite" where "studioId" = s) then raise exception 'members: invite survived studio'; end if;
  if exists (select 1 from "StudioMember" where "studioId" = s) then raise exception 'members: member survived studio'; end if;
end $$;
