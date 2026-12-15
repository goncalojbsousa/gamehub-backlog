-- D4: new accounts start with a private profile.
do $$
declare v boolean;
begin
  insert into "User"(id) values ('d4000000-0000-4000-8000-000000000001') returning "isProfilePublic" into v;
  if v is distinct from false then raise exception 'D4 default: %', v; end if;
end $$;
