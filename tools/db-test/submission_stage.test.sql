-- Gửi game công khai: GameSubmission.stage takes the four stages or null.
do $$
declare s uuid; g uuid;
begin
  insert into "Studio"(name, "contactEmail") values ('Studio Stage', 'stage@example.com') returning id into s;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description)
  values (s, 'Game Stage', 'https://example.com/stage', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;
  if (select stage from "GameSubmission" where id = g) is not null then raise exception 'stage: old rows must stay null'; end if;

  update "GameSubmission" set stage = 'PROTOTYPE' where id = g;
  update "GameSubmission" set stage = 'TESTING' where id = g;
  update "GameSubmission" set stage = 'FUNDING' where id = g;
  update "GameSubmission" set stage = 'RELEASED' where id = g;
  begin
    update "GameSubmission" set stage = 'BETA' where id = g;
    raise exception 'stage: unknown value accepted';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set stage = 'released' where id = g;
    raise exception 'stage: lower case accepted';
  exception when check_violation then null; end;
end $$;
