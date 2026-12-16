-- Studio terms, declarations and copyright claims.
do $$
declare s uuid; g uuid; c uuid; u uuid := 'e4000000-0000-4000-8000-000000000001';
begin
  insert into "User"(id) values (u);
  insert into "Studio"(name, "contactEmail") values ('Studio Luật', 'l@example.com') returning id into s;
  insert into "GameSubmission"("studioId", "submittedById", title, "playUrl", category, description)
  values (s, u, 'Game Luật', 'https://example.com/g', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;
  update "GameSubmission" set status = 'WITHDRAWN' where id = g;
  begin
    update "GameSubmission" set category = 'mahjong' where id = g;
    raise exception 'legal: mahjong category accepted';
  exception when check_violation then null; end;

  insert into "SubmissionDeclaration"("submissionId", "studioId", "userId", "gameTitle", "playUrl", "termsVersion", "signerName", declaration)
  values (g, s, u, 'Game Luật', 'https://example.com/g', '2026-12-16', 'Nguyễn A', '{"basis":"OWN"}');
  begin
    insert into "SubmissionDeclaration"("gameTitle", "playUrl", "termsVersion", "signerName", declaration) values ('x', 'https://x.vn', '1', ' ', '{}');
    raise exception 'legal: blank signer accepted';
  exception when check_violation then null; end;
  -- The proof outlives the studio and the account.
  delete from "Studio" where id = s;
  delete from "User" where id = u;
  if not exists (select 1 from "SubmissionDeclaration" where "gameTitle" = 'Game Luật' and "studioId" is null and "userId" is null) then
    raise exception 'legal: declaration lost with the studio';
  end if;

  insert into "CopyrightClaim"("gameSlug", "gameTitle", "claimantKind", "claimantName", address, email, phone, work, ownership, infringement, "signerName")
  values ('st-12345678', 'Game', 'COMPANY', 'Công ty B', 'Hà Nội', 'b@example.com', '0900000000', 'Tranh', 'Giấy chứng nhận', 'Dùng hình', 'Trần B') returning id into c;
  begin
    update "CopyrightClaim" set status = 'HIDDEN' where id = c;
    raise exception 'legal: hidden without date and shelf accepted';
  exception when check_violation then null; end;
  update "CopyrightClaim" set status = 'HIDDEN', "hiddenAt" = now(), "previousShelf" = 'TRIAL' where id = c;
  begin
    update "CopyrightClaim" set "counterText" = 'Game của tôi' where id = c;
    raise exception 'legal: unsigned objection accepted';
  exception when check_violation then null; end;
  begin
    update "CopyrightClaim" set status = 'REMOVED', "resolvedAt" = now() where id = c;
    raise exception 'legal: closed without a note accepted';
  exception when check_violation then null; end;
  update "CopyrightClaim" set status = 'REMOVED', "resolvedAt" = now(), note = 'Không có phản đối' where id = c;

  if exists (select 1 from pg_class where relname in ('SubmissionDeclaration', 'CopyrightClaim') and not relrowsecurity) then raise exception 'legal: RLS off'; end if;
end $$;
