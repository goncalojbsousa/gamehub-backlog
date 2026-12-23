-- Khu "Chia sẻ & SEO" (docs/nghiep-vu/96-chia-se-va-seo.md): bảng số liệu Google Search Console.
do $$
declare
  n int;
  r record;
begin
  insert into "SearchConsoleDay" ("day", "url", "query", "slug", "lang", "impressions", "clicks", "ctr", "position") values
    ('2026-12-20', '/news/leaf-cell-guide', '', 'leaf-cell-guide', 'vi', 100, 5, 0.05, 8.2),
    ('2026-12-20', '/news/leaf-cell-guide', 'game tế bào lá', 'leaf-cell-guide', 'vi', 40, 4, 0.1, 3.1),
    ('2026-12-20', '/en/news/leaf-cell-guide', '', 'leaf-cell-guide', 'en', 10, 0, 0, 22);

  -- S1: the same day, address and words a second time is refused, so a re-run has to overwrite.
  begin
    insert into "SearchConsoleDay" ("day", "url", "query", "slug", "lang", "impressions", "clicks", "ctr", "position")
      values ('2026-12-20', '/news/leaf-cell-guide', '', 'leaf-cell-guide', 'vi', 1, 0, 0, 1);
    raise exception 'S1: duplicate accepted';
  exception when unique_violation then null;
  end;
  insert into "SearchConsoleDay" ("day", "url", "query", "slug", "lang", "impressions", "clicks", "ctr", "position")
    values ('2026-12-20', '/news/leaf-cell-guide', '', 'leaf-cell-guide', 'vi', 120, 6, 0.05, 8)
    on conflict ("day", "url", "query") do update set "impressions" = excluded."impressions", "clicks" = excluded."clicks";
  select count(*) as rows, sum("clicks") as clicks into r from "SearchConsoleDay" where "slug" = 'leaf-cell-guide' and "query" = '';
  if r.rows <> 2 or r.clicks <> 6 then raise exception 'S1: % rows, % clicks', r.rows, r.clicks; end if;

  -- S2: only article addresses, no negative counts.
  begin
    insert into "SearchConsoleDay" ("day", "url", "slug", "lang", "impressions", "clicks", "ctr", "position") values ('2026-12-20', '/user/abc', 'abc', 'vi', 1, 0, 0, 1);
    raise exception 'S2: not an article accepted';
  exception when check_violation then null;
  end;
  begin
    insert into "SearchConsoleDay" ("day", "url", "slug", "lang", "impressions", "clicks", "ctr", "position") values ('2026-12-21', '/news/a', 'a', 'vi', -1, 0, 0, 1);
    raise exception 'S2: negative count accepted';
  exception when check_violation then null;
  end;

  -- S3: server only. RLS is on without a policy, and the public roles have no right on the table.
  select count(*) into n from pg_class where oid = 'public."SearchConsoleDay"'::regclass and relrowsecurity;
  if n <> 1 then raise exception 'S3: RLS is off'; end if;
  select count(*) into n from pg_policies where tablename = 'SearchConsoleDay';
  if n <> 0 then raise exception 'S3: % policies', n; end if;
  if has_table_privilege('anon', 'public."SearchConsoleDay"', 'select, insert, update, delete')
     or has_table_privilege('authenticated', 'public."SearchConsoleDay"', 'select, insert, update, delete') then
    raise exception 'S3: public roles can reach the table';
  end if;
end $$;
