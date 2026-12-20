-- G2 + G7 (migration 20270120110000_studio_notices_devlog): hộp tin của studio, email tự bật,
-- thiết bị nhận tin studio, devlog cho người chơi.
do $$
declare
  owner uuid := 'f5500000-0000-4000-8000-000000000001';
  member uuid := 'f5500000-0000-4000-8000-000000000002';
  other uuid := 'f5500000-0000-4000-8000-000000000003';
  admin uuid := 'f5500000-0000-4000-8000-000000000004';
  s uuid; s2 uuid; sub uuid; v uuid; d uuid; n int;
begin
  insert into "User"(id, "birthYear") values (owner, 1990), (member, 1991), (other, 1992), (admin, 1985);
  insert into "Studio"(name, "contactEmail") values ('Notice Studio', 'n@example.com') returning id into s;
  insert into "Studio"(name, "contactEmail") values ('Other Studio', 'o@example.com') returning id into s2;
  insert into "StudioMember"("studioId", "userId", role) values (s, owner, 'OWNER'), (s, member, 'MEMBER'), (s2, other, 'OWNER');
  insert into "GameSubmission"("studioId", title, "playUrl", category, description)
  values (s, 'Notice Game', 'https://example.com/n', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into sub;

  -- 1. Người kiểm tra nhận bài: mỗi thành viên một tin; studio khác không có gì.
  update "GameSubmission" set status = 'IN_QA' where id = sub;
  select count(*) into n from "StudioNotice" where kind = 'SUBMISSION' and status = 'IN_QA' and "submissionId" = sub;
  if n <> 2 then raise exception 'notice: expected 2 IN_QA notices, got %', n; end if;
  if exists (select 1 from "StudioNotice" where "userId" = other) then raise exception 'notice: another studio got a notice'; end if;

  -- Studio gửi lại hay rút: không báo cho chính mình.
  update "GameSubmission" set status = 'CHANGES', "reviewerNote" = 'Sửa nút', "ruleCodes" = array['G9K-1'] where id = sub;
  update "GameSubmission" set status = 'SUBMITTED' where id = sub;
  if exists (select 1 from "StudioNotice" where status = 'SUBMITTED') then raise exception 'notice: a resubmission notified the studio'; end if;

  -- 2. Tin nhắn của người kiểm tra: một tin chưa đọc mỗi người, dù có 3 tin nhắn.
  insert into "SubmissionMessage"("submissionId", "authorId", side, kind, body) values
    (sub, admin, 'TEAM', 'NOTE', 'Tin một'), (sub, admin, 'TEAM', 'NOTE', 'Tin hai'), (sub, admin, 'TEAM', 'NOTE', 'Tin ba');
  select count(*) into n from "StudioNotice" where kind = 'MESSAGE' and "userId" = owner;
  if n <> 1 then raise exception 'notice: unread messages were not folded (% rows)', n; end if;
  -- Tin của studio và kết luận không tạo tin nhắn mới.
  insert into "SubmissionMessage"("submissionId", "authorId", side, kind, body) values (sub, owner, 'STUDIO', 'NOTE', 'Cảm ơn');
  insert into "SubmissionMessage"("submissionId", "authorId", side, kind, body, "ruleCodes") values (sub, admin, 'TEAM', 'VERDICT', 'Cần sửa', array['G9K-1']);
  select count(*) into n from "StudioNotice" where kind = 'MESSAGE';
  if n <> 2 then raise exception 'notice: studio notes or verdicts made message notices (% rows)', n; end if;
  -- Đã đọc rồi có tin mới: thành một tin mới.
  update "StudioNotice" set "readAt" = now() where kind = 'MESSAGE' and "userId" = owner;
  insert into "SubmissionMessage"("submissionId", "authorId", side, kind, body) values (sub, admin, 'TEAM', 'NOTE', 'Tin bốn');
  select count(*) into n from "StudioNotice" where kind = 'MESSAGE' and "userId" = owner;
  if n <> 2 then raise exception 'notice: a read message notice swallowed a new one'; end if;
  -- Không chép nội dung tin vào hộp tin.
  if exists (select 1 from information_schema.columns where table_name = 'StudioNotice' and column_name in ('body', 'note', 'text')) then
    raise exception 'notice: the inbox stores message text';
  end if;

  -- 3. Duyệt: game lên kệ, phiếu tiến sĩ, devlog.
  update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-notice01', "qaGates" = '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}' where id = sub;
  insert into "CatalogGame"(slug, "submissionId", "studioId", title, url, description, category, "trialEndsAt")
  values ('st-notice01', sub, s, 'Notice Game', 'https://example.com/n', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days');
  insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash") values ('st-notice01', '1.0', repeat('a', 64)) returning id into v;
  update "ExpertVerification" set status = 'CHANGES' where id = v;
  -- VERIFIED đi qua cùng trigger; ở đây chỉ thử CHANGES vì VERIFIED cần đủ chữ ký (s4_expert.test.sql).
  select count(*) into n from "StudioNotice" where kind = 'EXPERT' and "gameSlug" = 'st-notice01';
  if n <> 2 then raise exception 'notice: expected 2 expert notices, got %', n; end if;

  -- Devlog: chỉ studio giữ game; văn bản thuần, không link; một bài chờ duyệt mỗi game.
  begin
    insert into "GameDevlog"("gameSlug", "studioId", "authorId", body) values ('st-notice01', s2, other, 'Studio khác viết hộ.');
    raise exception 'devlog: another studio wrote on the game';
  exception when check_violation then null; end;
  begin
    insert into "GameDevlog"("gameSlug", "studioId", "authorId", body) values ('st-notice01', s, owner, 'Xem thêm ở https://example.com nhé');
    raise exception 'devlog: a link got in';
  exception when check_violation then null; end;
  begin
    insert into "GameDevlog"("gameSlug", "studioId", "authorId", body) values ('st-notice01', s, owner, 'ngắn');
    raise exception 'devlog: a too short note got in';
  exception when check_violation then null; end;
  insert into "GameDevlog"("gameSlug", "studioId", "authorId", body) values ('st-notice01', s, owner, 'Thêm 10 màn mới và sửa lỗi nhảy.') returning id into d;
  begin
    insert into "GameDevlog"("gameSlug", "studioId", "authorId", body) values ('st-notice01', s, member, 'Một ghi chú chờ duyệt nữa.');
    raise exception 'devlog: two notes waiting for one game';
  exception when unique_violation then null; end;
  begin
    update "GameDevlog" set status = 'PUBLISHED' where id = d;
    raise exception 'devlog: published without a date';
  exception when check_violation then null; end;
  begin
    update "GameDevlog" set status = 'REJECTED' where id = d;
    raise exception 'devlog: rejected without a reason';
  exception when check_violation then null; end;
  update "GameDevlog" set status = 'PUBLISHED', "publishedAt" = now(), "reviewedById" = admin, "reviewedAt" = now() where id = d;
  select count(*) into n from "StudioNotice" where kind = 'DEVLOG' and status = 'PUBLISHED';
  if n <> 2 then raise exception 'notice: expected 2 devlog notices, got %', n; end if;

  -- 4. Rời studio: tin của người đó trong studio đi theo.
  delete from "StudioMember" where "studioId" = s and "userId" = member;
  if exists (select 1 from "StudioNotice" where "userId" = member) then raise exception 'notice: a former member kept notices'; end if;

  -- Tin cũ hơn 180 ngày bị xoá khi studio có tin mới.
  update "StudioNotice" set "createdAt" = now() - interval '200 days' where "userId" = owner and kind = 'EXPERT';
  update "GameDevlog" set status = 'HIDDEN' where id = d;
  if exists (select 1 from "StudioNotice" where "userId" = owner and kind = 'EXPERT') then raise exception 'notice: old notices were kept'; end if;

  -- 5. Email: bật phải có lần đồng ý.
  begin
    insert into "StudioNotifySetting"("studioId", "emailOn") values (s, true);
    raise exception 'notify: email turned on without consent';
  exception when check_violation then null; end;
  insert into "StudioNotifySetting"("studioId", "emailOn", "consentAt", "consentById", "consentVersion") values (s, true, now(), owner, 1);

  -- 6. Thiết bị: dòng cũ vẫn là nhắc hằng ngày; không được để một thiết bị không nhận gì.
  insert into "Player"(id, status, "userId") values (owner, 'LINKED', owner);
  insert into "PushSubscription"("playerId", endpoint, p256dh, auth) values (owner, 'https://push.example.com/a', 'pkey0000', 'auth0000');
  if not exists (select 1 from "PushSubscription" where endpoint = 'https://push.example.com/a' and daily and not studio) then
    raise exception 'push: an existing subscription changed meaning';
  end if;
  update "PushSubscription" set studio = true where endpoint = 'https://push.example.com/a';
  begin
    update "PushSubscription" set daily = false, studio = false where endpoint = 'https://push.example.com/a';
    raise exception 'push: a device kept a row with nothing to receive';
  exception when check_violation then null; end;

  -- 7. Hàm: search_path rỗng; bảng mới bật RLS.
  if exists (
    select 1 from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
     where ns.nspname = 'app_private'
       and p.proname in ('game_devlog_guard', 'studio_notice_add', 'studio_notice_submission', 'studio_notice_message', 'studio_notice_expert', 'studio_notice_devlog')
       and (p.proconfig is null or not ('search_path=""' = any(p.proconfig)))
  ) then
    raise exception 'notice: a function has a search_path';
  end if;
  if exists (select 1 from pg_class where relname in ('StudioNotice', 'StudioNotifySetting', 'GameDevlog') and not relrowsecurity) then
    raise exception 'notice: a new table without RLS';
  end if;
end $$;
