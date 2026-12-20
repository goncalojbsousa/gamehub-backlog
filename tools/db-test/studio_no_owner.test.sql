-- G6 (migration 20270120120000_studio_no_owner): a studio left without an owner is suspended
-- (NO_OWNER), never deleted; a handover in one transaction does not suspend it.
do $$
declare
  s uuid; s2 uuid;
  o  uuid := 'e6000000-0000-4000-8000-000000000001';
  m  uuid := 'e6000000-0000-4000-8000-000000000002';
  o2 uuid := 'e6000000-0000-4000-8000-000000000003';
begin
  insert into "User"(id) values (o), (m), (o2);
  insert into "Studio"(name, "contactEmail") values ('Studio G6', 'g6@example.com') returning id into s;
  insert into "StudioMember"("studioId", "userId", role) values (s, o, 'OWNER');
  insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt")
  values ('st-g6000001', s, 'G6 Game', 'https://example.com/g6', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days');

  -- A status and its reason go together.
  begin
    update "Studio" set status = 'SUSPENDED' where id = s;
    raise exception 'g6: suspended without a reason';
  exception when check_violation then null; end;
  begin
    update "Studio" set "suspendedReason" = 'NO_OWNER', "suspendedAt" = now() where id = s;
    raise exception 'g6: active studio with a reason';
  exception when check_violation then null; end;
  begin
    update "Studio" set status = 'SUSPENDED', "suspendedReason" = 'OTHER', "suspendedAt" = now() where id = s;
    raise exception 'g6: unknown reason accepted';
  exception when check_violation then null; end;

  -- Handover in one transaction: no suspension.
  insert into "StudioMember"("studioId", "userId", role) values (s, m, 'OWNER');
  delete from "StudioMember" where "studioId" = s and "userId" = o;
  set constraints all immediate;
  set constraints all deferred;
  if (select status from "Studio" where id = s) <> 'ACTIVE' then raise exception 'g6: handover suspended the studio'; end if;

  -- The only owner deletes their account: the studio is suspended, nothing is deleted.
  delete from "User" where id = m;
  set constraints all immediate;
  set constraints all deferred;
  if (select status || '/' || "suspendedReason" from "Studio" where id = s) <> 'SUSPENDED/NO_OWNER' then
    raise exception 'g6: studio without owner still active';
  end if;
  if (select "suspendedAt" from "Studio" where id = s) is null then raise exception 'g6: no suspension time'; end if;
  if not exists (select 1 from "CatalogGame" where slug = 'st-g6000001' and "studioId" = s and active) then
    raise exception 'g6: the game row changed (it must only leave the shelf through the studio status)';
  end if;

  -- An admin restores it with a new owner.
  insert into "StudioMember"("studioId", "userId", role) values (s, o2, 'OWNER');
  update "Studio" set status = 'ACTIVE', "suspendedReason" = null, "suspendedAt" = null where id = s;
  set constraints all immediate;
  set constraints all deferred;
  if (select status from "Studio" where id = s) <> 'ACTIVE' then raise exception 'g6: restore failed'; end if;

  -- An admin suspension is not overwritten by NO_OWNER.
  insert into "Studio"(name, "contactEmail") values ('Studio G6b', 'g6b@example.com') returning id into s2;
  insert into "StudioMember"("studioId", "userId", role) values (s2, o, 'OWNER');
  update "Studio" set status = 'SUSPENDED', "suspendedReason" = 'ADMIN', "suspendedAt" = now() where id = s2;
  delete from "User" where id = o;
  set constraints all immediate;
  set constraints all deferred;
  if (select "suspendedReason" from "Studio" where id = s2) <> 'ADMIN' then raise exception 'g6: admin reason overwritten'; end if;

  -- Deleting a studio is still never blocked.
  delete from "Studio" where id = s2;
  set constraints all immediate;
  set constraints all deferred;

  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'app_private' and p.proname = 'studio_suspend_without_owner'
       and (p.proconfig is null or not ('search_path=""' = any(p.proconfig)) or has_function_privilege('public', p.oid, 'EXECUTE'))
  ) then
    raise exception 'g6: function not hardened';
  end if;
end $$;
