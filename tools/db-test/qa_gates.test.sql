-- E3: QA gate verdicts and approval.
do $$
declare s uuid; g uuid;
begin
  insert into "Studio"(name, "contactEmail") values ('Studio C', 'c@example.com') returning id into s;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description)
  values (s, 'Game Three', 'https://example.com/g3', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.') returning id into g;

  update "GameSubmission" set "qaGates" = '{"legal": "pass", "tech": "fail"}' where id = g;
  begin
    update "GameSubmission" set "qaGates" = '{"legal": "maybe"}' where id = g;
    raise exception 'E3: bad verdict accepted';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set "qaGates" = '{"speed": "pass"}' where id = g;
    raise exception 'E3: unknown gate accepted';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set status = 'APPROVED' where id = g;
    raise exception 'E3: approved with a failed gate';
  exception when check_violation then null; end;
  begin
    update "GameSubmission" set status = 'APPROVED', "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass"}' where id = g;
    raise exception 'E3: approved with a gate unchecked';
  exception when check_violation then null; end;
  update "GameSubmission" set status = 'APPROVED', "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}' where id = g;
end $$;
