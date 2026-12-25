-- Chấm jam giấu tên (20270122130000_jam_pairwise_judging, tài liệu 79): mặc định chấm từng bài; chỉ admin đổi cách
-- chấm; mỗi giám khảo so mỗi bài đủ số lần, không lặp cặp, không bao giờ gặp bài của studio mình hay bài đã
-- khai tránh; trả lời rồi thì khoá; công thức điểm; công bố chặn khi có cặp mới hoặc đổi cách chấm.
do $$
declare
  adm uuid; usr uuid; own uuid; j1 uuid; j2 uuid; fc uuid; jam uuid; st uuid; sub uuid; en uuid[] := '{}'; ids uuid[];
  p uuid; again uuid; r record; e record; ok boolean; i int; n int; d date := current_date;
begin
  if exists (select 1 from "GameJam" where "judgingMode" <> 'SINGLE' or "pairRounds" <> 3) then raise exception 'pairs: seeded jams changed mode'; end if;
  if not (select relrowsecurity from pg_class where oid = '"JamPair"'::regclass) then raise exception 'pairs: RLS off'; end if;

  insert into "User"(email, role) values ('pr-adm@example.com', 'ADMIN') returning id into adm;
  insert into "User"(email) values ('pr-usr@example.com') returning id into usr;
  insert into "User"(email) values ('pr-own@example.com') returning id into own;
  insert into "User"(email) values ('pr-j1@example.com') returning id into j1;
  insert into "User"(email) values ('pr-j2@example.com') returning id into j2;
  insert into "User"(email) values ('pr-fc@example.com') returning id into fc;
  insert into "GameJam"(slug, title, theme, "opensAt", "closesAt", "fixDeadline", "playStartsOn", "playEndsOn", "d7LastFirstDay", "resultsOn", "minPlayers")
  values ('pair-jam', 'Hội so cặp', 'Quà', now() - interval '1 day', now() + interval '1 day', now() + interval '2 days', d + 5, d + 9, d + 6, d + 12, 1) returning id into jam;
  for i in 1..7 loop
    insert into "Studio"(name, "contactEmail") values ('So ' || i, 'pr' || i || '@example.com') returning id into st;
    if i = 1 then insert into "StudioMember"("studioId", "userId", role) values (st, own, 'OWNER'); end if;
    insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st, 'Game ' || i, 'https://pr' || i || '.example.com/', 'puzzle', 'Một game thử để so hai bài.') returning id into sub;
    insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, sub, st) returning id into p;
    en := en || p;
    -- Bài 7 chưa qua QA.
    if i < 7 then update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-pair000' || i, "reviewedById" = adm, "qaGates" = '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}' where id = sub; end if;
  end loop;
  insert into "JamJudge"("jamId", "userId", role, "addedById") values (jam, j1, 'SCORE', adm), (jam, j2, 'SCORE', adm), (jam, own, 'SCORE', adm), (jam, fc, 'FACT_CHECK', adm);

  -- 1. Chấm từng bài: chưa có cặp nào. Đổi cách chấm chỉ admin.
  ok := false;
  begin perform app_private.jam_next_pair('pair-jam', j1); exception when raise_exception then ok := sqlerrm = 'jam.pairs_off'; end;
  if not ok then raise exception 'pairs: a pair in SINGLE mode'; end if;
  ok := false;
  begin update "GameJam" set "judgingMode" = 'PAIRS', "judgingSetById" = j1 where id = jam; exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'pairs: a judge changed the mode'; end if;
  update "GameJam" set "judgingMode" = 'PAIRS', "judgingSetById" = adm where id = jam;
  if (select "judgingSetAt" from "GameJam" where id = jam) is null then raise exception 'pairs: judgingSetAt not set'; end if;
  ok := false;
  begin insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore") values (en[1], j1, 50, 50); exception when raise_exception then ok := sqlerrm = 'jam.marks_off'; end;
  if not ok then raise exception 'pairs: 0-100 marks taken in PAIRS mode'; end if;

  -- 2. Chỉ giám khảo chấm điểm của kỳ.
  for i in 1..2 loop
    ok := false;
    begin perform app_private.jam_next_pair('pair-jam', case i when 1 then usr else fc end); exception when raise_exception then ok := sqlerrm = 'jam.judge_only'; end;
    if not ok then raise exception 'pairs: case % got a pair', i; end if;
  end loop;

  -- 3. j1, 6 bài, mỗi bài 3 lần: đúng 9 cặp, không lặp, bài chưa đạt QA không xuất hiện. Hỏi lại thì vẫn cặp đang chờ.
  select * into r from app_private.jam_pair_progress(jam, j1);
  if r.done <> 0 or r."left" <> 9 then raise exception 'pairs: progress at start %', r; end if;
  loop
    p := app_private.jam_next_pair('pair-jam', j1);
    exit when p is null;
    if app_private.jam_next_pair('pair-jam', j1) is distinct from p then raise exception 'pairs: the open pair changed'; end if;
    select * into r from "JamPair" where id = p;
    if en[7] in (r."entry1Id", r."entry2Id") then raise exception 'pairs: entry before QA'; end if;
    -- Bài có số thứ tự nhỏ hơn thắng tiêu chí giám khảo; chủ đề luôn ngang nhau.
    update "JamPair" set "judgePick" = case when array_position(en, r."entry1Id") < array_position(en, r."entry2Id") then 1 else 2 end, "themePick" = 0, "answeredAt" = now() where id = p;
  end loop;
  select min(c), max(c), count(*) into r from (select count(*) c from app_private.jam_counted_pairs(jam) where "judgeId" = j1 group by "entryId") x;
  if r.min < 3 or r.max > 4 or r.count <> 6 then raise exception 'pairs: uneven rounds %', r; end if;
  if (select "left" from app_private.jam_pair_progress(jam, j1)) <> 0 then raise exception 'pairs: progress at the end'; end if;

  -- 4. Trả lời rồi thì khoá; không đổi được bài trong cặp; cặp lặp bị chặn cả khi ghi thẳng.
  select id into p from "JamPair" where "judgeId" = j1 limit 1;
  ok := false;
  begin update "JamPair" set "judgePick" = 0 where id = p; exception when raise_exception then ok := sqlerrm = 'jam.pair_done'; end;
  if not ok then raise exception 'pairs: an answer changed after the names'; end if;
  ok := false;
  begin insert into "JamPair"("jamId", "judgeId", "entry1Id", "entry2Id") select "jamId", "judgeId", "entry1Id", "entry2Id" from "JamPair" where id = p; exception when unique_violation then ok := true; end;
  if not ok then raise exception 'pairs: the same pair twice'; end if;

  -- 5. Thành viên studio 1: đi hết lượt mà không gặp bài của mình; ghi thẳng cũng bị chặn.
  loop
    p := app_private.jam_next_pair('pair-jam', own);
    exit when p is null;
    if exists (select 1 from "JamPair" where id = p and en[1] in ("entry1Id", "entry2Id")) then raise exception 'pairs: a judge got their own studio'; end if;
    update "JamPair" set "judgePick" = 0, "themePick" = 0, "answeredAt" = now() where id = p;
  end loop;
  if (select count(distinct "entryId") from app_private.jam_counted_pairs(jam) where "judgeId" = own) <> 5 then raise exception 'pairs: own-studio judge covered the wrong games'; end if;
  ok := false;
  begin insert into "JamPair"("jamId", "judgeId", "entry1Id", "entry2Id") values (jam, own, least(en[1], en[2]), greatest(en[1], en[2])); exception when raise_exception then ok := sqlerrm = 'jam.recused'; end;
  if not ok then raise exception 'pairs: own studio written directly'; end if;
  ok := false;
  begin insert into "JamPair"("jamId", "judgeId", "entry1Id", "entry2Id") values (jam, j2, least(en[1], en[7]), greatest(en[1], en[7])); exception when raise_exception then ok := sqlerrm = 'jam.bad_state'; end;
  if not ok then raise exception 'pairs: an entry before QA written directly'; end if;

  -- 6. j2: đổi cặp thì không gặp lại; khai tránh thì cặp chờ bị bỏ và bài đó không quay lại.
  p := app_private.jam_next_pair('pair-jam', j2);
  update "JamPair" set "skippedAt" = now() where id = p;
  again := app_private.jam_next_pair('pair-jam', j2);
  if again = p then raise exception 'pairs: skipped pair came back'; end if;
  select * into r from "JamPair" where id = again;
  insert into "JamRecusal"("jamId", "entryId", "judgeId") values (jam, r."entry1Id", j2);
  ok := false;
  begin update "JamPair" set "judgePick" = 1, "themePick" = 1, "answeredAt" = now() where id = again; exception when raise_exception then ok := sqlerrm = 'jam.recused'; end;
  if not ok then raise exception 'pairs: answered a recused pair'; end if;
  loop
    p := app_private.jam_next_pair('pair-jam', j2);
    exit when p is null;
    if exists (select 1 from "JamPair" x where x.id = p and r."entry1Id" in (x."entry1Id", x."entry2Id")) then raise exception 'pairs: recused entry came back'; end if;
    update "JamPair" set "judgePick" = 0, "themePick" = 0, "answeredAt" = now() where id = p;
  end loop;

  -- 7. Công thức, với đúng ba cặp ghi tay: bài 1 thắng bài 2, bài 1 ngang bài 3, bài 2 thắng bài 3; chủ đề bài 3 thắng cả hai.
  delete from "JamPair" where "jamId" = jam;
  delete from "JamRecusal" where "jamId" = jam;
  for r in select * from (values (1, 2, 1, 0), (1, 3, 0, 3), (2, 3, 2, 3)) v(x, y, jw, tw) loop
    insert into "JamPair"("jamId", "judgeId", "entry1Id", "entry2Id") values (jam, j1, least(en[r.x], en[r.y]), greatest(en[r.x], en[r.y])) returning * into e;
    update "JamPair" set "judgePick" = case when r.jw = 0 then 0 when en[r.jw] = e."entry1Id" then 1 else 2 end,
                         "themePick" = case when r.tw = 0 then 0 when en[r.tw] = e."entry1Id" then 1 else 2 end, "answeredAt" = now() where id = e.id;
  end loop;
  update "GameJam" set "opensAt" = now() - interval '40 days', "closesAt" = now() - interval '30 days', "fixDeadline" = now() - interval '29 days',
         "playStartsOn" = d - 20, "playEndsOn" = d - 5, "d7LastFirstDay" = d - 12, "resultsOn" = d - 1 where id = jam;
  perform app_private.jam_compute('pair-jam', adm);
  -- Giám khảo: bài 1 (1 + ½)/2 = 75; bài 2 1/2 = 50; bài 3 ½/2 = 25. Chủ đề: bài 1 ½/2 = 25, bài 2 25, bài 3 100.
  for r in select * from (values (1, 75, 25), (2, 50, 25), (3, 25, 100)) v(x, js, ts) loop
    select * into e from "JamEntry" where id = en[r.x];
    if e."judgeScore" <> r.js or e."themeScore" <> r.ts or e."judgeCount" <> 1 then raise exception 'pairs: entry % scored %/% by %', r.x, e."judgeScore", e."themeScore", e."judgeCount"; end if;
  end loop;
  if (select "judgeScore" from "JamEntry" where id = en[4]) is not null then raise exception 'pairs: a game never compared got a mark'; end if;

  -- 8. Cả hai cách: mỗi cách một nửa. Đổi cách chấm hay có cặp mới sau lần tính thì chưa công bố được.
  perform pg_sleep(0.01);
  update "GameJam" set "judgingMode" = 'BOTH', "judgingSetById" = adm where id = jam;
  ok := false;
  begin perform app_private.jam_publish('pair-jam', adm); exception when raise_exception then ok := sqlerrm = 'jam.not_scored'; end;
  if not ok then raise exception 'pairs: published after a mode change'; end if;
  insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore") values (en[1], j2, 85, 65), (en[4], j2, 40, 60);
  perform app_private.jam_compute('pair-jam', adm);
  select * into e from "JamEntry" where id = en[1];
  if e."judgeScore" <> 80 or e."themeScore" <> 45 or e."judgeCount" <> 2 then raise exception 'pairs: BOTH blend %', row_to_json(e); end if;
  select * into e from "JamEntry" where id = en[4];
  if e."judgeScore" <> 40 or e."judgeCount" <> 1 then raise exception 'pairs: BOTH with marks only %', row_to_json(e); end if;
  perform pg_sleep(0.01);
  p := app_private.jam_next_pair('pair-jam', j2);
  update "JamPair" set "judgePick" = 1, "themePick" = 1, "answeredAt" = now() where id = p;
  ok := false;
  begin perform app_private.jam_publish('pair-jam', adm); exception when raise_exception then ok := sqlerrm = 'jam.not_scored'; end;
  if not ok then raise exception 'pairs: published with a newer pair'; end if;

  -- Khai tránh sau khi so: cả cặp bị bỏ, bài kia cũng không được cộng.
  delete from "JamPair" where id = p;
  insert into "JamRecusal"("jamId", "entryId", "judgeId") values (jam, en[1], j1);
  if (select count(*) from app_private.jam_counted_pairs(jam)) <> 2 then raise exception 'pairs: recused pairs still count'; end if;

  -- Quay về chấm từng bài: cặp không được tính.
  update "GameJam" set "judgingMode" = 'SINGLE', "judgingSetById" = adm where id = jam;
  perform app_private.jam_compute('pair-jam', adm);
  if (select "judgeScore" from "JamEntry" where id = en[1]) <> 85 or (select "judgeScore" from "JamEntry" where id = en[3]) is not null then raise exception 'pairs: SINGLE still counts pairs'; end if;

  -- 9. Công bố rồi thì khoá.
  perform app_private.jam_publish('pair-jam', adm);
  for i in 1..2 loop
    ok := false;
    begin
      case i when 1 then update "GameJam" set "judgingMode" = 'PAIRS', "judgingSetById" = adm where id = jam;
             else delete from "JamPair" where "jamId" = jam; end case;
    exception when raise_exception then ok := sqlerrm = 'jam.published'; end;
    if not ok then raise exception 'pairs: change % after publishing', i; end if;
  end loop;
  -- Xoá tài khoản giám khảo vẫn được.
  delete from "User" where id = j1;
end $$;
