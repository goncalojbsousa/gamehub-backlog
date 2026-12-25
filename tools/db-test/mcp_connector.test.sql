-- Connector MCP chỉ đọc (docs/nghiep-vu/138): mã và PKCE, token, tuổi, cờ chưa mở, giới hạn, tắt khẩn cấp, dọn dẹp.
create function pg_temp.h(t text) returns text language sql as $$ select encode(sha256(t::bytea), 'hex') $$;
create function pg_temp.mk(p uuid, code text, at timestamptz, sc text[] default array['xp:read']) returns void language sql as $$
  insert into "ConnectorCode"("codeHash","clientId","playerId","redirectUri","codeChallenge","scopes","consentVersion","createdAt","expiresAt")
  values (pg_temp.h(code), 'claude', p, 'https://cb', repeat('c', 43), sc, 'v1', at, at + interval '60 seconds') $$;
create function pg_temp.redeem(code text, tok text, at timestamptz, redir text default 'https://cb', ch text default repeat('c', 43), cl text default 'claude') returns text[] language sql as $$
  select app_private.redeem_connector_code(cl, pg_temp.h(code), redir, ch, pg_temp.h('a-' || tok), pg_temp.h('r-' || tok), at) $$;
create function pg_temp.refresh(old text, tok text, at timestamptz) returns text language sql as $$
  select "result" from app_private.refresh_connector_token('claude', pg_temp.h('r-' || old), pg_temp.h('a-' || tok), pg_temp.h('r-' || tok), at) $$;
create function pg_temp.rd(tok text, at timestamptz, sc text default 'xp:read') returns text language sql as $$
  select "result" from app_private.connector_read(pg_temp.h('a-' || tok), sc, at) $$;

do $$
declare
  t timestamptz := '2026-12-24 05:00:00+00';
  ua uuid := gen_random_uuid(); pa uuid := gen_random_uuid();
  un uuid := gen_random_uuid(); pn uuid := gen_random_uuid();
  x text; n int; r record; g uuid; tab text;
begin
  insert into "User"(id, email, role, "birthYear") values (ua, 'mcp-a@example.test', 'ADMIN', 1990), (un, 'mcp-n@example.test', 'USER', 1990);
  insert into "Player"("id", "status", "userId", "linkedAt") values (pa, 'LINKED', ua, now()), (pn, 'LINKED', un, now());

  -- Migration tạo đúng một client, chỉ mở cho admin.
  if (select count(*) from "ConnectorClient") <> 1 or not (select active and audience = 'ADMIN' from "ConnectorClient" where id = 'claude') then raise exception 'M1 client'; end if;

  -- Mã: đúng thì được, dùng lần hai thì không.
  perform pg_temp.mk(pa, 'c1', t);
  if pg_temp.redeem('c1', '1', t + interval '5 seconds') is distinct from array['xp:read'] then raise exception 'M2 redeem'; end if;
  if pg_temp.redeem('c1', '1b', t + interval '6 seconds') is not null then raise exception 'M3 code twice'; end if;
  perform pg_temp.mk(pa, 'c2', t);
  if pg_temp.redeem('c2', '2', t, ch => repeat('d', 43)) is not null then raise exception 'M4 wrong PKCE'; end if;
  if pg_temp.redeem('c2', '2', t) is not null then raise exception 'M5 the code survived a wrong try'; end if;
  perform pg_temp.mk(pa, 'c3', t);
  if pg_temp.redeem('c3', '3', t, ch => null) is not null then raise exception 'M6 no PKCE'; end if;
  perform pg_temp.mk(pa, 'c4', t);
  if pg_temp.redeem('c4', '4', t, 'https://cb/') is not null then raise exception 'M7 redirect'; end if;
  perform pg_temp.mk(pa, 'c5', t);
  if pg_temp.redeem('c5', '5', t + interval '60 seconds') is not null then raise exception 'M8 expired code'; end if;
  perform pg_temp.mk(pa, 'c6', t);
  if pg_temp.redeem('c6', '6', t, cl => 'other') is not null then raise exception 'M9 other client'; end if;
  begin
    perform pg_temp.mk(pa, 'c7', t, array['xp:write']); raise exception 'M10 a write scope';
  exception when check_violation then null; end;

  -- Đọc: đúng mục, đúng hạn; token làm mới không đọc được.
  if pg_temp.rd('1', t) <> 'ok' then raise exception 'M11 read'; end if;
  if pg_temp.rd('1', t, 'chip:read') <> 'scope' then raise exception 'M12 scope'; end if;
  if pg_temp.rd('1', t + interval '1 hour 5 seconds') <> 'inactive' then raise exception 'M13 expired token'; end if;
  if (select "result" from app_private.connector_read(pg_temp.h('r-1'), 'xp:read', t)) <> 'inactive' then raise exception 'M14 refresh token read'; end if;
  if pg_temp.rd('nope', t) <> 'inactive' then raise exception 'M15 unknown token'; end if;

  -- Chưa mở: người chơi thường không đổi mã được. Mở rồi thì được, đóng lại thì ngừng ngay.
  perform pg_temp.mk(pn, 'n1', t);
  if pg_temp.redeem('n1', 'n1', t) is not null then raise exception 'M16 closed to players'; end if;
  update "ConnectorClient" set audience = 'ALL';
  perform pg_temp.mk(pn, 'n2', t);
  if pg_temp.redeem('n2', 'n2', t) is null then raise exception 'M17 open to players'; end if;
  if pg_temp.rd('n2', t) <> 'ok' then raise exception 'M18 player read'; end if;
  update "ConnectorClient" set audience = 'ADMIN';
  if pg_temp.rd('n2', t) <> 'inactive' or pg_temp.refresh('n2', 'n2x', t) <> 'invalid' then raise exception 'M19 closed again'; end if;
  update "ConnectorClient" set audience = 'ALL';

  -- Tuổi và khoá, ở mỗi lần đọc và làm mới.
  update "User" set "birthYear" = 2008 where id = un;
  if pg_temp.rd('n2', t) <> 'inactive' or pg_temp.refresh('n2', 'n2y', t) <> 'invalid' then raise exception 'M20 under 18'; end if;
  -- Hết năm 2026 theo giờ Việt Nam mới tính là 18 (như isMinor).
  if app_private.connector_player_ok('claude', pn, '2026-12-31 16:59:59+00') then raise exception 'M21 before new year'; end if;
  if not app_private.connector_player_ok('claude', pn, '2026-12-31 17:00:00+00') then raise exception 'M22 after new year'; end if;
  perform pg_temp.mk(pn, 'n3', t);
  if pg_temp.redeem('n3', 'n3', t) is not null then raise exception 'M23 under 18 redeemed'; end if;
  update "User" set "birthYear" = null where id = un;
  if pg_temp.rd('n2', t) <> 'inactive' then raise exception 'M24 no birth year'; end if;
  update "User" set "birthYear" = 1990, "isBanned" = true where id = un;
  if pg_temp.rd('n2', t) <> 'inactive' then raise exception 'M25 banned'; end if;
  update "User" set "isBanned" = false where id = un;

  -- Làm mới: đổi mỗi lần, dùng lại trong 60 giây thì được, sau đó ngắt cả kết nối.
  if pg_temp.refresh('n2', 'n5', t) <> 'ok' or pg_temp.refresh('n2', 'n6', t + interval '59 seconds') <> 'ok' then raise exception 'M26 refresh'; end if;
  if pg_temp.rd('n5', t + interval '1 minute') <> 'ok' then raise exception 'M27 new token'; end if;
  if pg_temp.refresh('n2', 'n7', t + interval '61 seconds') <> 'invalid' then raise exception 'M28 reuse'; end if;
  if pg_temp.rd('n5', t + interval '1 minute') <> 'inactive' then raise exception 'M29 reuse did not revoke'; end if;
  if not exists (select 1 from "ConnectorGrant" where "playerId" = pn and "revokedBy" = 'REUSE') then raise exception 'M30 reuse log'; end if;

  -- 10 lần mỗi phút, tính chung mọi kết nối; kiểm token không bị đếm.
  delete from "ConnectorReadDay";
  perform pg_temp.mk(pa, 'd1', t);
  perform pg_temp.redeem('d1', 'd1', t);
  for i in 1..10 loop
    if pg_temp.rd(case when i % 2 = 0 then '1' else 'd1' end, t + interval '20 seconds') <> 'ok' then raise exception 'M31 read %', i; end if;
  end loop;
  select * into r from app_private.connector_read(pg_temp.h('a-1'), 'xp:read', t + interval '20 seconds');
  if r."result" <> 'too_fast' or r."retryAfter" <> 40 then raise exception 'M32 minute limit %', r; end if;
  if pg_temp.rd('1', t + interval '20 seconds', null) <> 'ok' then raise exception 'M33 the check was counted'; end if;
  if pg_temp.rd('1', t + interval '1 minute') <> 'ok' then raise exception 'M34 next minute'; end if;
  -- 200 lần mỗi ngày; chờ tới nửa đêm giờ Việt Nam (17:00 UTC).
  update "ConnectorReadDay" set reads = 199;
  if pg_temp.rd('1', t + interval '2 minutes') <> 'ok' then raise exception 'M35 read 200'; end if;
  select * into r from app_private.connector_read(pg_temp.h('a-1'), 'xp:read', t + interval '3 minutes');
  if r."result" <> 'too_fast' or r."retryAfter" <> 12 * 3600 - 180 then raise exception 'M36 day limit %', r; end if;

  -- Kết nối thứ sáu ngắt cái cũ nhất.
  delete from "ConnectorGrant" where "playerId" = pa;
  for i in 1..6 loop
    perform pg_temp.mk(pa, 'e' || i, t + i * interval '1 second');
    perform pg_temp.redeem('e' || i, 'e' || i, t + i * interval '1 second');
  end loop;
  if pg_temp.rd('e1', t + interval '10 minutes', null) <> 'inactive' or pg_temp.rd('e2', t + interval '10 minutes', null) <> 'ok' then raise exception 'M37 sixth connection'; end if;
  if (select "revokedBy" from "ConnectorGrant" where "playerId" = pa and "revokedAt" is not null) <> 'LIMIT' then raise exception 'M38 limit log'; end if;

  -- Người chơi ngắt: có hiệu lực ngay.
  select "grantId" into g from "ConnectorToken" where "tokenHash" = pg_temp.h('a-e2');
  perform app_private.revoke_connector_grant(g, 'PLAYER', t);
  if pg_temp.rd('e2', t, null) <> 'inactive' or pg_temp.refresh('e2', 'e2x', t) <> 'invalid' then raise exception 'M39 disconnected'; end if;

  -- Hết hạn 180 ngày.
  update "ConnectorGrant" set "expiresAt" = t where id = (select "grantId" from "ConnectorToken" where "tokenHash" = pg_temp.h('a-e3'));
  if pg_temp.rd('e3', t, null) <> 'inactive' or pg_temp.refresh('e3', 'e3x', t) <> 'invalid' then raise exception 'M40 grant expired'; end if;

  -- Nấc 1: tạm dừng rồi bật lại, kết nối vẫn dùng tiếp.
  update "ConnectorClient" set active = false;
  if pg_temp.rd('e4', t, null) <> 'off' or pg_temp.refresh('e4', 'e4x', t) <> 'off' then raise exception 'M41 paused'; end if;
  perform pg_temp.mk(pa, 'f1', t);
  if pg_temp.redeem('f1', 'f1', t) is not null then raise exception 'M42 linked while paused'; end if;
  update "ConnectorClient" set active = true;
  if pg_temp.rd('e4', t, null) <> 'ok' then raise exception 'M43 resumed'; end if;

  -- Dọn mỗi đêm: 30 ngày không dùng thì hết hạn, nhật ký đọc 90 ngày, nhật ký đồng ý 24 tháng.
  perform app_private.purge_connectors(t + interval '31 days');
  if exists (select 1 from "ConnectorGrant" where "revokedAt" is null) or exists (select 1 from "ConnectorToken") then raise exception 'M44 idle'; end if;
  if not exists (select 1 from "ConnectorReadDay") then raise exception 'M45 read log gone early'; end if;
  perform app_private.purge_connectors(t + interval '91 days');
  if exists (select 1 from "ConnectorReadDay") then raise exception 'M46 read log kept'; end if;
  perform app_private.purge_connectors(t + interval '26 months');
  if exists (select 1 from "ConnectorGrant") then raise exception 'M47 consent log kept'; end if;

  -- Nấc 2: ngắt tất cả.
  perform pg_temp.mk(pa, 'z1', t); perform pg_temp.redeem('z1', 'z1', t); perform pg_temp.mk(pa, 'z2', t);
  n := app_private.revoke_all_connectors(t);
  if n <> 1 or exists (select 1 from "ConnectorToken") or exists (select 1 from "ConnectorCode") or (select active from "ConnectorClient") then raise exception 'M48 revoke all %', n; end if;

  -- RLS bật, không policy, không quyền cho anon và authenticated.
  foreach tab in array array['ConnectorClient', 'ConnectorCode', 'ConnectorGrant', 'ConnectorToken', 'ConnectorReadDay'] loop
    if not (select relrowsecurity from pg_class where oid = format('%I', tab)::regclass) then raise exception 'M49 RLS off %', tab; end if;
    if exists (select 1 from pg_policies where tablename = tab) then raise exception 'M50 policy %', tab; end if;
    if has_table_privilege('anon', format('%I', tab), 'select') or has_table_privilege('authenticated', format('%I', tab), 'select') then raise exception 'M51 public read %', tab; end if;
  end loop;

  -- Xoá tài khoản là hết.
  update "ConnectorClient" set active = true;
  perform pg_temp.mk(pa, 'y1', t); perform pg_temp.redeem('y1', 'y1', t); perform pg_temp.rd('y1', t); perform pg_temp.mk(pa, 'y2', t);
  delete from "User" where id = ua;
  if exists (select 1 from "ConnectorGrant") or exists (select 1 from "ConnectorToken") or exists (select 1 from "ConnectorCode") or exists (select 1 from "ConnectorReadDay") then raise exception 'M52 account deletion'; end if;
end $$;
