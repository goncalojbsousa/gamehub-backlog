-- Passkeys (docs/nghiep-vu/115): one credential belongs to one account, only sane rows, gone with the account,
-- no access for the public roles, and a challenge signs in once.
do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); k uuid; n int;
  t timestamptz := now() - interval '1 minute';
begin
  insert into "User"(id, email) values (a, 'pk-a@example.test'), (b, 'pk-b@example.test');
  insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, 'cred-A_1', '\x01', 'iphone') returning id into k;

  begin
    insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (b, 'cred-A_1', '\x02', 'mac');
    raise exception 'P1 one credential on two accounts';
  exception when unique_violation then null; end;
  begin
    insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, 'cred+bad/', '\x01', 'mac');
    raise exception 'P2 a credential id that is not base64url';
  exception when check_violation then null; end;
  -- WebAuthn allows a credential id of 1023 bytes, 1364 letters here, and no more.
  insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, repeat('x', 1364), '\x01', 'mac');
  begin
    insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, repeat('y', 1365), '\x01', 'mac');
    raise exception 'P2b a credential id past the limit';
  exception when check_violation then null; end;
  begin
    insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, 'cred-2', '\x01', 'fridge');
    raise exception 'P3 an unknown device';
  exception when check_violation then null; end;
  begin
    insert into "Passkey"("userId", "credentialId", "publicKey", "device") values (a, 'cred-3', '\x', 'mac');
    raise exception 'P4 an empty key';
  exception when check_violation then null; end;

  update "Passkey" set "lastChallengeAt" = t where id = k and ("lastChallengeAt" is null or "lastChallengeAt" < t);
  get diagnostics n = row_count; if n <> 1 then raise exception 'P5 first use %', n; end if;
  update "Passkey" set "lastChallengeAt" = t where id = k and ("lastChallengeAt" is null or "lastChallengeAt" < t);
  get diagnostics n = row_count; if n <> 0 then raise exception 'P6 the same challenge again %', n; end if;

  if not (select relrowsecurity from pg_class where oid = '"Passkey"'::regclass) then raise exception 'P7 RLS is off'; end if;
  if exists (select 1 from pg_policies where tablename = 'Passkey') then raise exception 'P8 a policy opens the table'; end if;
  if exists (select 1 from pg_roles where rolname = 'anon')
     and (has_table_privilege('anon', '"Passkey"', 'select') or has_table_privilege('authenticated', '"Passkey"', 'select')) then
    raise exception 'P9 public roles can read';
  end if;

  delete from "User" where id = a;
  if exists (select 1 from "Passkey" where "userId" = a) then raise exception 'P10 the passkey outlived the account'; end if;
  delete from "User" where id = b;
end $$;
