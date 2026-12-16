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

  -- A member can leave; the last owner cannot.
  delete from "StudioMember" where "studioId" = s and "userId" = m;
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

  -- Hand over in one transaction: new owner first, then the old one steps down.
  insert into "StudioMember"("studioId", "userId", role) values (s, m, 'OWNER');
  update "StudioMember" set role = 'MEMBER' where "studioId" = s and "userId" = o;
  set constraints all immediate;
  set constraints all deferred;

  -- Deleting the studio is never blocked, and takes its invites with it.
  delete from "Studio" where id = s;
  set constraints all immediate;
  if exists (select 1 from "StudioMemberInvite" where "studioId" = s) then raise exception 'members: invite survived studio'; end if;
  if exists (select 1 from "StudioMember" where "studioId" = s) then raise exception 'members: member survived studio'; end if;
end $$;
