-- Hội làm game (20261222120000_game_jam): Giáng Sinh 2026 và Tết 2027 đã seed đúng mốc giờ Việt Nam; một bài một studio;
-- chặn ngoài khung nhận bài và khi đủ bài; chỉ admin duyệt, ghi điểm, tính điểm, công bố; công thức
-- điểm §7 (phân vị, ngưỡng người chơi, loại lượt của studio, tài khoản mới, lượt có cờ, tối đa 60
-- phút, D7 chỉ người chơi lần đầu tới hạn); huy hiệu "Đi chợ Jam9K Tết".

-- Một người chơi mở và chơi một game vào ngày p_day (20:00 giờ Việt Nam), tạo từ trước đó 3 ngày.
create or replace function pg_temp.play(p_slug text, p_player uuid, p_day date, p_ms int, p_type text default 'PLAY_TIME', p_flags int default 0) returns void language plpgsql as $f$
begin
  insert into "Player"(id, "secretHash", "createdAt") values (p_player, repeat('a', 64), now() - interval '400 days') on conflict (id) do nothing;
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt", flags)
  values (gen_random_uuid(), p_player, p_player, 'GAME_LOAD', p_slug, p_day, (p_day::timestamp + interval '20 hours') at time zone 'Asia/Ho_Chi_Minh', p_flags);
  -- Một sự kiện tối đa 60 phút (PlayEvent_duration_check): chia thành từng đoạn 30 phút.
  while p_ms > 0 loop
    insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt", "durationMs", flags)
    values (gen_random_uuid(), p_player, p_player, p_type, p_slug, p_day, (p_day::timestamp + interval '20 hours 10 minutes') at time zone 'Asia/Ho_Chi_Minh', least(p_ms, 1800000), p_flags);
    p_ms := p_ms - 1800000;
  end loop;
end $f$;

do $$
declare
  j record; e record; m record;
  jam uuid; adm uuid; usr uuid; member uuid;
  st1 uuid; st2 uuid; st3 uuid; st4 uuid; stOff uuid;
  g1 uuid; g2 uuid; g3 uuid; g4 uuid; g1b uuid; gOff uuid;
  e1 uuid; e2 uuid; e3 uuid; jdg1 uuid; jdg2 uuid; jdg3 uuid; jdgX uuid;
  p uuid; i int; n int; ok boolean; d0 date;
begin
  -- 1. Jam Tết 2027 đã seed, mốc giờ Việt Nam đúng §3.
  select * into j from "GameJam" where slug = 'lunar-new-year-2027';
  if j.id is null then raise exception 'jam: lunar-new-year-2027 not seeded'; end if;
  if j."opensAt" <> timestamptz '2027-01-04 17:00:00Z' or j."closesAt" <> timestamptz '2027-01-24 16:59:59Z'
     or j."fixDeadline" <> timestamptz '2027-01-28 16:59:59Z' or j."playStartsOn" <> date '2027-01-30' or j."playEndsOn" <> date '2027-02-12'
     or j."d7LastFirstDay" <> date '2027-02-05' or j."resultsOn" <> date '2027-02-20'
     or j."maxEntries" <> 40 or j."minPlayers" <> 100 or j."playCapMinutes" <> 60 or j.theme <> 'Sum họp' or j."publishedAt" is not null then
    raise exception 'jam: seeded dates or limits wrong %', row_to_json(j);
  end if;

  -- Giáng Sinh 2026: mở 08:00 giờ Việt Nam ngày 23/12 (tài liệu 73 §2).
  select * into j from "GameJam" where slug = 'christmas-2026';
  if j.id is null or j."opensAt" <> timestamptz '2026-12-23 01:00:00Z' or j."closesAt" <> timestamptz '2027-01-04 16:59:59Z'
     or j."fixDeadline" <> timestamptz '2027-01-06 16:59:59Z' or j."playStartsOn" <> date '2027-01-08' or j."playEndsOn" <> date '2027-01-18'
     or j."d7LastFirstDay" <> date '2027-01-11' or j."resultsOn" <> date '2027-01-23'
     or j."maxEntries" <> 40 or j."minPlayers" <> 100 or j."playCapMinutes" <> 60 or j.theme <> 'Món quà trao tay' or j."publishedAt" is not null then
    raise exception 'jam: christmas-2026 dates or limits wrong %', row_to_json(j);
  end if;
  select * into j from "GameJam" where slug = 'lunar-new-year-2027';

  -- Người dùng, studio, bài gửi.
  insert into "User"(email, role) values ('jam-admin@example.com', 'ADMIN') returning id into adm;
  insert into "User"(email) values ('jam-user@example.com') returning id into usr;
  insert into "User"(email, "createdAt") values ('jam-member@example.com', now() - interval '400 days') returning id into member;
  insert into "Studio"(name, "contactEmail") values ('Jam Một', 'a@example.com') returning id into st1;
  insert into "Studio"(name, "contactEmail") values ('Jam Hai', 'b@example.com') returning id into st2;
  insert into "Studio"(name, "contactEmail") values ('Jam Ba', 'c@example.com') returning id into st3;
  insert into "Studio"(name, "contactEmail") values ('Jam Bốn', 'd@example.com') returning id into st4;
  insert into "Studio"(name, "contactEmail", status, "suspendedReason", "suspendedAt") values ('Jam Ngưng', 'e@example.com', 'SUSPENDED', 'ADMIN', now()) returning id into stOff;
  insert into "StudioMember"("studioId", "userId", role) values (st1, member, 'OWNER');
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st1, 'Gói bánh', 'https://a.example.com/', 'puzzle', 'Gói bánh chưng cùng cả nhà đón Tết.') returning id into g1;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st1, 'Gói bánh 2', 'https://a.example.com/2', 'puzzle', 'Bài thứ hai của cùng một studio.') returning id into g1b;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st2, 'Chợ hoa', 'https://b.example.com/', 'casual', 'Dạo chợ hoa ngày cuối năm thật vui.') returning id into g2;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description, status, "gameSlug", "reviewedById", "qaGates")
  values (st3, 'Dọn nhà', 'https://c.example.com/', 'puzzle', 'Game đã lên kệ, nay có bản Tết mới.', 'APPROVED', 'st-jam00003', adm, '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}') returning id into g3;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st4, 'Về quê', 'https://d.example.com/', 'racing', 'Lái xe về quê ăn Tết với ông bà.') returning id into g4;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (stOff, 'Ngưng', 'https://e.example.com/', 'puzzle', 'Studio đang tạm ngưng không dự được.') returning id into gOff;

  -- Test chạy ngày nào cũng đúng: dời hội Tết về tương lai so với hôm nay (trong giao dịch, sẽ hoàn lại).
  update "GameJam" set "opensAt" = now() + interval '10 days', "closesAt" = now() + interval '20 days', "fixDeadline" = now() + interval '21 days',
         "playStartsOn" = current_date + 30, "playEndsOn" = current_date + 43, "d7LastFirstDay" = current_date + 36, "resultsOn" = current_date + 50 where id = j.id;

  -- 2. Chưa tới ngày mở: hội Tết chưa nhận bài.
  ok := false;
  begin insert into "JamEntry"("jamId", "submissionId", "studioId") values (j.id, g1, st1);
  exception when raise_exception then ok := sqlerrm = 'jam.not_open'; end;
  if not ok then raise exception 'jam: entry accepted before opening'; end if;

  -- Một jam thử đang mở nhận bài, tối đa 3 bài.
  insert into "GameJam"(slug, title, theme, "opensAt", "closesAt", "fixDeadline", "playStartsOn", "playEndsOn", "d7LastFirstDay", "resultsOn", "maxEntries", "minPlayers")
  values ('test-jam', 'Jam thử', 'Sum họp', now() - interval '1 day', now() + interval '1 day', now() + interval '2 days',
          current_date + 5, current_date + 18, current_date + 11, current_date + 26, 3, 3)
  returning id into jam;

  -- 3. Bài mới: trạng thái và điểm do database đặt.
  insert into "JamEntry"("jamId", "submissionId", "studioId", status, "finalScore", "ranked", "factCheck", "judgeScore")
  values (jam, g1, st1, 'ACCEPTED', 99, true, 'PASS', 100) returning * into e;
  if e.status <> 'ENTERED' or e."finalScore" is not null or e.ranked or e."factCheck" <> 'PENDING' or e."judgeScore" is not null then raise exception 'jam: insert not reset %', row_to_json(e); end if;
  e1 := e.id;

  -- 4. Bài sai bị chặn: hai bài một studio, studio khác, studio ngưng, bản Tết của game chưa lên kệ, ghi chú thiếu.
  for i in 1..6 loop
    ok := false;
    begin
      case i
      when 1 then insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, g1b, st1);
      when 2 then insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, g2, st1);
      when 3 then insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, gOff, stOff);
      when 4 then insert into "JamEntry"("jamId", "submissionId", "studioId", kind, note) values (jam, g2, st2, 'UPDATE', 'Bản Tết có màn mới.');
      when 5 then insert into "JamEntry"("jamId", "submissionId", "studioId", kind) values (jam, g3, st3, 'UPDATE');
      when 6 then insert into "JamEntry"("jamId", "submissionId", "studioId", kind, note) values (jam, g3, st3, 'NEW', '');
      end case;
    exception when unique_violation or check_violation or raise_exception then ok := true;
    end;
    if not ok then raise exception 'jam: bad entry % accepted', i; end if;
  end loop;

  -- Bản Tết của game đã lên kệ (gửi qua "Cập nhật game"), và một game mới.
  insert into "JamEntry"("jamId", "submissionId", "studioId", kind, note) values (jam, g3, st3, 'UPDATE', '  Chế độ Tết: dọn nhà đón giao thừa.  ') returning * into e;
  if e.note <> 'Chế độ Tết: dọn nhà đón giao thừa.' then raise exception 'jam: note not trimmed'; end if;
  e3 := e.id;
  insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, g2, st2) returning id into e2;

  -- 5. Đủ 3 bài: bài thứ tư bị chặn.
  ok := false;
  begin insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, g4, st4);
  exception when raise_exception then ok := sqlerrm = 'jam.full'; end;
  if not ok then raise exception 'jam: entry past maxEntries accepted'; end if;

  -- 6. Hết hạn chót: chặn.
  update "GameJam" set "maxEntries" = 40, "closesAt" = now() - interval '1 second', "opensAt" = now() - interval '2 days' where id = jam;
  ok := false;
  begin insert into "JamEntry"("jamId", "submissionId", "studioId") values (jam, g4, st4);
  exception when raise_exception then ok := sqlerrm = 'jam.closed'; end;
  if not ok then raise exception 'jam: entry after the deadline accepted'; end if;

  -- 7. Không đổi được jam, bài gửi, studio, loại.
  ok := false;
  begin update "JamEntry" set "submissionId" = g1b where id = e1;
  exception when raise_exception then ok := sqlerrm = 'jam.frozen'; end;
  if not ok then raise exception 'jam: submission changed'; end if;

  -- 8. Duyệt bài: chỉ admin. Game mới được duyệt ở hàng QA thì bài jam tự đạt.
  ok := false;
  begin update "JamEntry" set status = 'ACCEPTED', "reviewedById" = usr where id = e3;
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: non-admin accepted an entry'; end if;
  update "JamEntry" set status = 'ACCEPTED', "reviewedById" = adm where id = e3;
  update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-jam00001', "reviewedById" = adm, "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}' where id = g1;
  update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-jam00002', "reviewedById" = adm, "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}' where id = g2;
  if (select count(*) from "JamEntry" where "jamId" = jam and status = 'ACCEPTED' and "reviewedAt" is not null) <> 3 then
    raise exception 'jam: approval did not follow to the entries';
  end if;
  -- Trạng thái không đi lùi.
  ok := false;
  begin update "JamEntry" set status = 'ENTERED' where id = e1;
  exception when raise_exception then ok := sqlerrm = 'jam.bad_state'; end;
  if not ok then raise exception 'jam: status went back'; end if;

  -- 9. Giám khảo (§7a): mời hai người không phải admin; jdg3 chỉ kiểm chứng; jdgX thuộc kỳ khác.
  insert into "User"(email) values ('jam-judge1@example.com') returning id into jdg1;
  insert into "User"(email) values ('jam-judge2@example.com') returning id into jdg2;
  insert into "User"(email) values ('jam-judge3@example.com') returning id into jdg3;
  insert into "User"(email) values ('jam-judgex@example.com') returning id into jdgX;
  ok := false;
  begin insert into "JamJudge"("jamId", "userId", "addedById") values (jam, usr, usr);
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: a player made themselves judge'; end if;
  insert into "JamJudge"("jamId", "userId", role, bio, "addedById") values
    (jam, jdg1, 'BOTH', 'Tiến sĩ thiết kế game', adm), (jam, jdg2, 'SCORE', '', adm), (jam, jdg3, 'FACT_CHECK', '', adm), (j.id, jdgX, 'BOTH', '', adm);
  ok := false;
  begin update "JamJudge" set role = 'BOTH', "addedById" = jdg2 where "jamId" = jam and "userId" = jdg2;
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: a judge changed their role'; end if;

  -- Giám khảo của kỳ chấm được; admin chấm được.
  insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore") values (e1, jdg1, 80, 100), (e1, jdg2, 60, 80), (e1, adm, 40, 90), (e2, jdg1, 40, 40);
  update "JamScore" set "judgeScore" = 70 where "entryId" = e1 and "judgeId" = jdg2;
  -- jdg2 chấm bài 2 rồi mới khai tránh: điểm cũ không được tính (xem mục 11).
  insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore") values (e2, jdg2, 100, 100);
  insert into "JamRecusal"("jamId", "entryId", "judgeId", reason) values (jam, e2, jdg2, 'Có sinh viên trong đội');
  -- Bị chặn: người thường, giám khảo kỳ khác, người chỉ kiểm chứng, thành viên studio dù là giám khảo, bài đã tránh.
  insert into "JamJudge"("jamId", "userId", role, "addedById") values (jam, member, 'BOTH', adm);
  for i in 1..5 loop
    ok := false;
    begin
      insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore")
      values (case i when 5 then e3 else e1 end, case i when 1 then usr when 2 then jdgX when 3 then jdg3 when 4 then member else jdg2 end, 50, 50);
    exception when raise_exception then ok := sqlerrm = case when i <= 3 then 'jam.judge_only' else 'jam.recused' end; end;
    if i = 5 then
      if ok then raise exception 'jam: judge blocked on an entry not recused'; end if;
      delete from "JamScore" where "entryId" = e3;
      begin update "JamScore" set "judgeScore" = 90 where "entryId" = e2 and "judgeId" = jdg2;
      exception when raise_exception then ok := sqlerrm = 'jam.recused'; end;
    end if;
    if not ok then raise exception 'jam: score case % not refused', i; end if;
  end loop;
  for i in 1..2 loop
    ok := false;
    begin update "JamScore" set "judgeScore" = case i when 1 then 101 else -1 end where "entryId" = e1 and "judgeId" = jdg1;
    exception when check_violation then ok := true; end;
    if not ok then raise exception 'jam: score out of range accepted'; end if;
  end loop;
  -- Khai tránh: chỉ giám khảo của kỳ, và bài phải thuộc kỳ đó.
  ok := false;
  begin insert into "JamRecusal"("jamId", "entryId", "judgeId") values (jam, e1, usr);
  exception when raise_exception then ok := sqlerrm = 'jam.judge_only'; end;
  if not ok then raise exception 'jam: a player recused'; end if;
  ok := false;
  begin insert into "JamRecusal"("jamId", "entryId", "judgeId") values (j.id, e1, jdgX);
  exception when raise_exception then ok := sqlerrm = 'jam.not_found'; end;
  if not ok then raise exception 'jam: recusal for an entry of another jam'; end if;

  -- Kiểm chứng kiến thức: BOTH hoặc FACT_CHECK của kỳ; SCORE, người thường, kỳ khác, bài đã tránh thì không.
  update "JamEntry" set "factCheck" = 'PASS', "factCheckedById" = jdg3 where id = e1 returning * into e;
  if e."factCheckedAt" is null then raise exception 'jam: factCheckedAt not set'; end if;
  update "JamEntry" set "factCheck" = 'NOT_NEEDED', "factCheckedById" = jdg1 where id = e2;
  insert into "JamRecusal"("jamId", "entryId", "judgeId") values (jam, e2, jdg3);
  for i in 1..4 loop
    ok := false;
    begin update "JamEntry" set "factCheck" = 'FAIL', "factCheckNote" = 'Sai năm sự kiện', "factCheckedById" = case i when 1 then jdg2 when 2 then usr when 3 then jdgX else jdg3 end where id = e2;
    exception when raise_exception then ok := sqlerrm = case when i <= 3 then 'jam.judge_only' else 'jam.recused' end; end;
    if not ok then raise exception 'jam: fact check case % not refused', i; end if;
  end loop;
  ok := false;
  begin update "JamEntry" set "factCheck" = 'FAIL', "factCheckedById" = jdg1 where id = e1;
  exception when check_violation then ok := true; end;
  if not ok then raise exception 'jam: FAIL without a note'; end if;
  -- Giám khảo không duyệt bài, không tính điểm, không công bố.
  for i in 1..3 loop
    ok := false;
    begin
      case i when 1 then update "JamEntry" set status = 'RETURNED', "reviewedById" = jdg1 where id = e1;
             when 2 then perform app_private.jam_compute('test-jam', jdg1);
             else perform app_private.jam_publish('test-jam', jdg1); end case;
    exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
    if not ok then raise exception 'jam: a judge did an admin action (%)', i; end if;
  end loop;
  -- Số liệu chỉ admin ghi.
  ok := false;
  begin update "JamEntry" set "finalScore" = 100, ranked = true, "computedById" = usr where id = e1;
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: non-admin wrote a score'; end if;

  -- 10. Khung chơi đã qua: dời jam thử về quá khứ (14 ngày chơi, kết thúc 2 ngày trước).
  d0 := current_date - 15;
  update "GameJam" set "opensAt" = (d0 - 20)::timestamp at time zone 'Asia/Ho_Chi_Minh', "closesAt" = (d0 - 5)::timestamp at time zone 'Asia/Ho_Chi_Minh',
         "fixDeadline" = (d0 - 2)::timestamp at time zone 'Asia/Ho_Chi_Minh', "playStartsOn" = d0, "playEndsOn" = d0 + 13,
         "d7LastFirstDay" = d0 + 6, "resultsOn" = d0 + 20 where id = jam;

  -- Bài 1 (st-jam00001): 4 người chơi được tính, 10 / 20 / 30 / 90 phút (90 tính 60).
  --   Người 1 quay lại hôm sau (D1) và sau 7 ngày (D7). Người 4 chơi lần đầu sau hạn D7.
  p := gen_random_uuid(); perform pg_temp.play('st-jam00001', p, d0, 600000); perform pg_temp.play('st-jam00001', p, d0 + 1, 0); perform pg_temp.play('st-jam00001', p, d0 + 7, 0);
  perform pg_temp.play('st-jam00001', gen_random_uuid(), d0, 1200000);
  perform pg_temp.play('st-jam00001', gen_random_uuid(), d0 + 2, 1800000);
  perform pg_temp.play('st-jam00001', gen_random_uuid(), d0 + 8, 5400000);
  -- Không tính: lượt có cờ, thành viên studio, tài khoản tạo chưa tới 24 giờ, ngoài khung chơi.
  perform pg_temp.play('st-jam00001', gen_random_uuid(), d0, 3600000, 'PLAY_TIME', 2);
  p := gen_random_uuid();
  insert into "Player"(id, "userId", status, "createdAt") values (p, member, 'LINKED', now() - interval '400 days');
  perform pg_temp.play('st-jam00001', p, d0, 3600000);
  p := gen_random_uuid();
  insert into "Player"(id, "secretHash", "createdAt") values (p, repeat('b', 64), ((d0 + 3)::timestamp + interval '10 hours') at time zone 'Asia/Ho_Chi_Minh');
  perform pg_temp.play('st-jam00001', p, d0 + 3, 3600000);
  perform pg_temp.play('st-jam00001', gen_random_uuid(), d0 - 1, 3600000);

  -- Bài 2 (st-jam00002): 3 người, 5 phút mỗi người (một người chỉ mở rồi đi: tỉ lệ bấm chơi 2/3), không ai quay lại.
  perform pg_temp.play('st-jam00002', gen_random_uuid(), d0, 300000);
  perform pg_temp.play('st-jam00002', gen_random_uuid(), d0, 450000, 'ROUND_END');
  perform pg_temp.play('st-jam00002', gen_random_uuid(), d0, 0);

  -- Bài 3 (st-jam00003): 2 người: dưới ngưỡng 3, không vào xếp hạng.
  perform pg_temp.play('st-jam00003', gen_random_uuid(), d0, 6000000);
  perform pg_temp.play('st-jam00003', gen_random_uuid(), d0, 6000000);

  select * into m from app_private.jam_metrics(jam) where "entryId" = e1;
  -- (10 + 20 + 30 + 60) / 4 = 30 phút.
  if m.players <> 4 or m."avgPlayMs" <> 1800000 then raise exception 'jam: entry 1 players/time %', row_to_json(m); end if;
  -- D1: 4 người lần đầu trước ngày cuối, 1 quay lại. D7: 3 người lần đầu tới d0+6 (người 4 không), 1 quay lại.
  if m.d1 <> 0.25 or m.d7 <> 0.3333 or m."playRate" <> 1 then raise exception 'jam: entry 1 retention %', row_to_json(m); end if;
  select * into m from app_private.jam_metrics(jam) where "entryId" = e2;
  if m.players <> 3 or m."avgPlayMs" <> 250000 or m.d1 <> 0 or m."playRate" <> 0.6667 then raise exception 'jam: entry 2 %', row_to_json(m); end if;

  -- 11. Tính điểm: chỉ admin.
  ok := false;
  begin perform app_private.jam_compute('test-jam', usr);
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: non-admin computed'; end if;
  n := app_private.jam_compute('test-jam', adm);
  if n <> 3 then raise exception 'jam: compute wrote % rows', n; end if;

  -- Bài 1 cao hơn bài 2 ở mọi số liệu: phân vị 1 (bài 2: 0). Hai bài đủ ngưỡng.
  -- Bài 1: ba người chấm, 60 + 0,25·(80+70+40)/3 + 0,15·(100+80+90)/3 = 60 + 15,83 + 13,5 = 89,33.
  -- Bài 2: jdg2 đã khai tránh nên chỉ còn jdg1: 0 + 0,25·40 + 0,15·40 = 16.
  select * into e from "JamEntry" where id = e1;
  if not e.ranked or e."metricsScore" <> 100 or e."finalScore" <> 89.33 or e."judgeCount" <> 3 or e."judgeScore" <> 63.33 or e."themeScore" <> 90 then raise exception 'jam: entry 1 score %', row_to_json(e); end if;
  select * into e from "JamEntry" where id = e2;
  if not e.ranked or e."metricsScore" <> 0 or e."finalScore" <> 16 or e."judgeCount" <> 1 or e."judgeScore" <> 40 then raise exception 'jam: entry 2 score %', row_to_json(e); end if;
  -- Bài 3 dưới ngưỡng: có số liệu, không điểm jam.
  select * into e from "JamEntry" where id = e3;
  if e.ranked or e."finalScore" is not null or e.players <> 2 or e."avgPlayMs" <> 3600000 then raise exception 'jam: entry 3 %', row_to_json(e); end if;

  -- 12. Công bố: chỉ admin; xong thì điểm khoá.
  ok := false;
  begin perform app_private.jam_publish('test-jam', usr);
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: non-admin published'; end if;
  -- Điểm sửa sau lần tính cuối: phải tính lại rồi mới công bố được.
  -- PGlite chỉ đo tới mili giây (Postgres thật: micro giây): chờ để lần sửa chắc chắn muộn hơn scoredAt.
  perform pg_sleep(0.01);
  update "JamScore" set "judgeScore" = 80 where "entryId" = e1 and "judgeId" = jdg1;
  ok := false;
  begin perform app_private.jam_publish('test-jam', adm);
  exception when raise_exception then ok := sqlerrm = 'jam.not_scored'; end;
  if not ok then raise exception 'jam: published with stale scores'; end if;
  -- Kiểm chứng sau lần tính cuối cũng vậy.
  perform app_private.jam_compute('test-jam', adm);
  perform pg_sleep(0.01);
  -- Bài 2 trượt kiểm chứng: rời bảng xếp hạng, số liệu và kệ.
  update "JamEntry" set "factCheck" = 'FAIL', "factCheckNote" = 'Sai thứ tự các triều đại.', "factCheckedById" = jdg1 where id = e2;
  ok := false;
  begin perform app_private.jam_publish('test-jam', adm);
  exception when raise_exception then ok := sqlerrm = 'jam.not_scored'; end;
  if not ok then raise exception 'jam: published with a fact check after scoring'; end if;
  if exists (select 1 from app_private.jam_metrics(jam) where "entryId" = e2) then raise exception 'jam: failed entry still measured'; end if;
  perform app_private.jam_compute('test-jam', adm);
  select * into e from "JamEntry" where id = e2;
  if e.ranked or e."finalScore" is not null then raise exception 'jam: failed entry still ranked'; end if;
  update "JamEntry" set "factCheck" = 'PASS', "factCheckNote" = '', "factCheckedById" = jdg1 where id = e2;
  perform app_private.jam_compute('test-jam', adm);
  perform app_private.jam_publish('test-jam', adm);
  if (select "publishedAt" from "GameJam" where id = jam) is null then raise exception 'jam: not published'; end if;
  ok := false;
  begin update "JamScore" set "judgeScore" = 0 where "entryId" = e1 and "judgeId" = jdg1;
  exception when raise_exception then ok := sqlerrm = 'jam.published'; end;
  if not ok then raise exception 'jam: judge score changed after publishing'; end if;
  for i in 1..4 loop
    ok := false;
    begin
      case i when 1 then insert into "JamScore"("entryId", "judgeId", "judgeScore", "themeScore") values (e3, jdg1, 50, 50);
             when 2 then delete from "JamScore" where "entryId" = e1 and "judgeId" = jdg1;
             when 3 then update "JamEntry" set "factCheck" = 'FAIL', "factCheckNote" = 'Sau khi công bố', "factCheckedById" = jdg1 where id = e1;
             else insert into "JamRecusal"("jamId", "entryId", "judgeId") values (jam, e1, jdg1); end case;
    exception when raise_exception then ok := sqlerrm = 'jam.published'; end;
    if not ok then raise exception 'jam: change % after publishing', i; end if;
  end loop;
  -- Xoá tài khoản giám khảo vẫn được; điểm đã công bố giữ nguyên.
  delete from "User" where id = jdg2;
  delete from "User" where id = jdg1;
  if (select "finalScore" from "JamEntry" where id = e1) <> 89.33 then raise exception 'jam: published score moved'; end if;
  ok := false;
  begin perform app_private.jam_compute('test-jam', adm);
  exception when raise_exception then ok := sqlerrm = 'jam.published'; end;
  if not ok then raise exception 'jam: recomputed after publishing'; end if;

  -- Jam Tết thật chưa hết khung chơi: chưa công bố được.
  update "GameJam" set "scoredAt" = now(), "scoredById" = adm where id = j.id;
  ok := false;
  begin perform app_private.jam_publish('lunar-new-year-2027', adm);
  exception when raise_exception then ok := sqlerrm = 'jam.too_early'; end;
  if not ok then raise exception 'jam: published before the play window ended'; end if;

  -- 13. Huy hiệu: game jam khác nhau đã chơi xong một lượt (ROUND_END, hoặc 3 phút không SDK).
  p := gen_random_uuid();
  insert into "Player"(id, "secretHash") values (p, repeat('c', 64));
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values
    (p, 'st-jam00001', d0 + 1, 1, 10000),     -- một lượt
    (p, 'st-jam00002', d0 + 2, 0, 200000),    -- 3 phút không SDK
    (p, 'st-jam00003', d0 + 3, 0, 60000),     -- chỉ mở một phút: chưa tính
    (p, 'st-jam00003', d0 - 2, 3, 600000),    -- trước khung chơi: không tính
    (p, 'other-game', d0 + 1, 5, 600000);     -- không phải game jam
  n := app_private.jam_market_games(p, 'test-jam');
  if n <> 2 then raise exception 'jam: market games % (want 2)', n; end if;

  -- 14. Rút bài gửi thì rút khỏi jam.
  update "GameSubmission" set status = 'WITHDRAWN' where id = g2;
  if (select status from "JamEntry" where id = e2) <> 'WITHDRAWN' then raise exception 'jam: withdrawal did not follow'; end if;
end $$;

-- Một game không dự hai kỳ; mỗi studio dự được cả hai kỳ. Phiếu "Người chơi chọn" (§6a).
do $$
declare
  a uuid; b uuid; adm uuid; own uuid; st uuid; s1 uuid; s2 uuid; s3 uuid; en uuid; en2 uuid; v uuid; p uuid; v2 uuid; p2 uuid; fresh uuid; pf uuid;
  ok boolean; i int; today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  insert into "User"(email, role) values ('vote-admin@example.com', 'ADMIN') returning id into adm;
  insert into "User"(email, "createdAt") values ('vote-owner@example.com', now() - interval '60 days') returning id into own;
  insert into "Studio"(name, "contactEmail") values ('Hội Một', 'v@example.com') returning id into st;
  insert into "StudioMember"("studioId", "userId", role) values (st, own, 'OWNER');
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st, 'Gói quà', 'https://v.example.com/qua/', 'puzzle', 'Gói quà cho người hàng xóm đêm đông.') returning id into s1;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st, 'Gói quà lần hai', 'https://V.example.com/qua', 'puzzle', 'Vẫn địa chỉ game cũ, gửi thành bài mới.') returning id into s2;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description) values (st, 'Về nhà', 'https://v.example.com/nha', 'puzzle', 'Một game khác hẳn cho kỳ thứ hai.') returning id into s3;
  insert into "GameJam"(slug, title, theme, "opensAt", "closesAt", "fixDeadline", "playStartsOn", "playEndsOn", "d7LastFirstDay", "resultsOn")
  values ('vote-a', 'Kỳ A', 'Quà', now() - interval '1 day', now() + interval '1 day', now() + interval '2 days', today + 5, today + 9, today + 6, today + 12) returning id into a;
  insert into "GameJam"(slug, title, theme, "opensAt", "closesAt", "fixDeadline", "playStartsOn", "playEndsOn", "d7LastFirstDay", "resultsOn")
  values ('vote-b', 'Kỳ B', 'Nhà', now() - interval '1 day', now() + interval '1 day', now() + interval '2 days', today + 5, today + 9, today + 6, today + 12) returning id into b;
  insert into "JamEntry"("jamId", "submissionId", "studioId") values (a, s1, st) returning id into en;
  for i in 1..2 loop
    ok := false;
    begin insert into "JamEntry"("jamId", "submissionId", "studioId") values (b, case i when 1 then s1 else s2 end, st);
    exception when raise_exception then ok := sqlerrm = 'jam.other_jam'; end;
    if not ok then raise exception 'jam: the same game entered two jams (%)', i; end if;
  end loop;
  insert into "JamEntry"("jamId", "submissionId", "studioId") values (b, s3, st) returning id into en2;

  -- Người bầu: v đủ điều kiện, v2 chưa chơi, fresh mới tạo 6 ngày.
  insert into "User"(email, "createdAt") values ('voter@example.com', now() at time zone 'UTC' - interval '8 days') returning id into v;
  insert into "User"(email, "createdAt") values ('voter2@example.com', now() at time zone 'UTC' - interval '30 days') returning id into v2;
  insert into "User"(email, "createdAt") values ('voter-new@example.com', now() at time zone 'UTC' - interval '6 days') returning id into fresh;
  p := gen_random_uuid(); p2 := gen_random_uuid(); pf := gen_random_uuid();
  insert into "Player"(id, "userId", status) values (p, v, 'LINKED'), (p2, v2, 'LINKED'), (pf, fresh, 'LINKED');

  -- Ngoài khung chơi: chưa bầu được.
  update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-vote0001', "reviewedById" = adm, "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}' where id = s1;
  ok := false;
  begin insert into "JamVote"("jamId", "entryId", "voterId", day) values (a, en, v, today);
  exception when raise_exception then ok := sqlerrm = 'jam.vote_closed'; end;
  if not ok then raise exception 'jam: vote outside the play window'; end if;
  update "GameJam" set "opensAt" = now() - interval '20 days', "closesAt" = now() - interval '10 days', "fixDeadline" = now() - interval '9 days',
         "playStartsOn" = today - 3, "playEndsOn" = today + 3, "d7LastFirstDay" = today, "resultsOn" = today + 8 where id in (a, b);

  perform pg_temp.play('st-vote0001', p, today, 1000, 'ROUND_END');
  perform pg_temp.play('st-vote0001', pf, today, 1000, 'ROUND_END');
  perform pg_temp.play('st-vote0001', p2, today, 170000);                    -- 2 phút 50: chưa đủ
  perform pg_temp.play('st-vote0001', p2, today, 600000, 'PLAY_TIME', 2);    -- lượt có cờ: không tính
  perform pg_temp.play('st-vote0001', p2, today - 5, 600000, 'ROUND_END');   -- trước khung chơi: không tính
  for i in 1..5 loop
    ok := false;
    begin
      insert into "JamVote"("jamId", "entryId", "voterId", day)
      values (a, case i when 4 then en2 else en end, case i when 1 then fresh when 2 then own when 3 then v2 else v end, today);
      if i = 5 then ok := true; end if;
    exception when raise_exception then
      ok := sqlerrm = case i when 1 then 'jam.vote_new_account' when 2 then 'jam.vote_own' when 3 then 'jam.vote_not_played' when 4 then 'jam.vote_entry' end;
    end;
    if not ok then raise exception 'jam: vote case % wrong', i; end if;
  end loop;
  -- Bài chưa đạt QA: không bầu được.
  ok := false;
  begin insert into "JamVote"("jamId", "entryId", "voterId", day) values (b, en2, v, today);
  exception when raise_exception then ok := sqlerrm = 'jam.vote_entry'; end;
  if not ok then raise exception 'jam: vote for an entry not accepted'; end if;
  -- Phiếu thứ hai trong ngày, kể cả khai ngày khác: chặn (ngày do database đặt).
  ok := false;
  begin insert into "JamVote"("jamId", "entryId", "voterId", day) values (a, en, v, today - 1);
  exception when unique_violation then ok := true; end;
  if not ok then raise exception 'jam: two votes in one day'; end if;
  -- Game không gọi SDK: cộng lại đủ 3 phút PLAY_TIME thì bầu được.
  perform pg_temp.play('st-vote0001', p2, today, 10000);
  insert into "JamVote"("jamId", "entryId", "voterId", day) values (a, en, v2, today);
  -- Tài khoản bị khoá.
  update "User" set "isBanned" = true, "createdAt" = now() - interval '30 days' where id = fresh;
  ok := false;
  begin insert into "JamVote"("jamId", "entryId", "voterId", day) values (a, en, fresh, today);
  exception when raise_exception then ok := sqlerrm = 'jam.vote_banned'; end;
  if not ok then raise exception 'jam: banned account voted'; end if;
  -- Phiếu không sửa được; chỉ admin loại phiếu.
  ok := false;
  begin update "JamVote" set "voterId" = adm where "voterId" = v;
  exception when raise_exception then ok := sqlerrm = 'jam.frozen'; end;
  if not ok then raise exception 'jam: vote changed'; end if;
  ok := false;
  begin update "JamVote" set "voidedAt" = now(), "voidedById" = v where "voterId" = v2;
  exception when raise_exception then ok := sqlerrm = 'jam.admin_only'; end;
  if not ok then raise exception 'jam: a player voided a vote'; end if;
  update "JamVote" set "voidedAt" = now(), "voidedById" = adm where "voterId" = v2;
  if (select count(*) from "JamVote" where "jamId" = a and "voidedAt" is null) <> 1 then raise exception 'jam: valid votes wrong'; end if;
end $$;

-- RLS bật, anon/authenticated không đọc ghi được, hàm không gọi được.
do $$
begin
  if not (select relrowsecurity from pg_class where oid = '"GameJam"'::regclass) or not (select relrowsecurity from pg_class where oid = '"JamEntry"'::regclass)
     or exists (select 1 from pg_class where oid in ('"JamVote"'::regclass, '"JamJudge"'::regclass, '"JamScore"'::regclass, '"JamRecusal"'::regclass) and not relrowsecurity) then
    raise exception 'jam: RLS off';
  end if;
  if has_table_privilege('authenticated', '"JamScore"', 'INSERT') or has_table_privilege('anon', '"JamJudge"', 'SELECT') or has_table_privilege('authenticated', '"JamRecusal"', 'SELECT')
     or has_table_privilege('anon', '"JamEntry"', 'SELECT') or has_table_privilege('authenticated', '"JamEntry"', 'UPDATE')
     or has_table_privilege('authenticated', '"GameJam"', 'SELECT')
     or has_table_privilege('anon', '"JamVote"', 'SELECT') or has_table_privilege('authenticated', '"JamVote"', 'INSERT')
     or has_function_privilege('authenticated', 'app_private.jam_compute(text, uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'app_private.jam_metrics(uuid)', 'EXECUTE') then
    raise exception 'jam: open to anon/authenticated';
  end if;
end $$;
