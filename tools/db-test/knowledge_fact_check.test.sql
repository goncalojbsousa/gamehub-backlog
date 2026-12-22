-- Nhãn "Đã kiểm chứng kiến thức" (20270122110000): only a real, active expert with their own
-- emailed code turns a check into a label; a wrong sentence, an admin, a script or an AI review never does.
do $$
declare
  adm uuid; f1 uuid; f2 uuid; gone uuid; own uuid; nobody uuid;
  st uuid; k uuid; k2 uuid; k3 uuid; v uuid; c uuid; n int; h int := 0;
  src jsonb := '[{"name":"OpenStax Microbiology 9.1","url":"https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow"}]';
  bad jsonb;
begin
  insert into "User"(id, role) values (gen_random_uuid(), 'ADMIN') returning id into adm;
  insert into "User"(id) values (gen_random_uuid()) returning id into f1;
  insert into "User"(id) values (gen_random_uuid()) returning id into f2;
  insert into "User"(id) values (gen_random_uuid()) returning id into gone;
  insert into "User"(id) values (gen_random_uuid()) returning id into own;
  insert into "User"(id) values (gen_random_uuid()) returning id into nobody;
  insert into "Expert"("userId", field, tier, "invitedById") values (f1, 'Sinh học', 'F1', adm), (f2, 'Vi sinh', 'F2', adm), (gone, 'Hoá học', 'F2', adm), (own, 'Vật lý', 'F1', adm);

  -- The migration itself gives no game a label.
  select count(*) into n from "ExpertKnowledgeCheck";
  if n <> 0 then raise exception 'knowledge: the migration came with % checks', n; end if;

  if not (select relrowsecurity from pg_class where oid = '"ExpertKnowledgeCheck"'::regclass) then
    raise exception 'knowledge: RLS is off';
  end if;

  -- ── Opening ──
  begin
    insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById") values ('g9k-pond-drop', '1.0', 'faf0a40', adm);
    raise exception 'knowledge: an admin who is not an expert opened a check';
  exception when check_violation then null; end;
  begin
    insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash") values ('g9k-pond-drop', '1.0', 'faf0a40');
    raise exception 'knowledge: a check without a person (script, AI review) accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById", "correctCount", sources, verdict, status, "signedById", "signedAt")
      values ('g9k-pond-drop', '1.0', 'faf0a40', f1, 10, src, 'PASS', 'SIGNED', f1, now());
    raise exception 'knowledge: born signed';
  exception when check_violation then null; end;
  insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById") values ('g9k-pond-drop', '1.0', 'faf0a40', f1) returning id into k;

  -- ── Sources ──
  foreach bad in array array[
    '{}', '"x"', '[1]', '[{"name":"A"}]', '[{"name":"Sách","url":"http://a.org/x"}]', '[{"name":"Sách","url":"javascript:alert(1)"}]',
    '[{"name":"Sách","url":"https://a.org/x","by":"TS. Tên Thật"}]', '[{"name":" ","url":"https://a.org/x"}]']::jsonb[] loop
    begin
      update "ExpertKnowledgeCheck" set sources = bad where id = k;
      raise exception 'knowledge: bad sources accepted: %', bad;
    exception when check_violation then null; end;
  end loop;
  begin
    update "ExpertKnowledgeCheck" set "wrongCount" = -1 where id = k;
    raise exception 'knowledge: negative count accepted';
  exception when check_violation then null; end;
  begin
    update "ExpertKnowledgeCheck" set verdict = 'OK' where id = k;
    raise exception 'knowledge: unknown verdict accepted';
  exception when check_violation then null; end;
  begin
    update "ExpertKnowledgeCheck" set "buildHash" = 'abcdef1' where id = k;
    raise exception 'knowledge: moved to another build';
  exception when check_violation then null; end;
  update "ExpertKnowledgeCheck" set "correctCount" = 69, "clarifyCount" = 12, "wrongCount" = 0, "unsourcedCount" = 5, sources = src, verdict = 'PASS' where id = k;

  -- ── Signing: a code is needed, one's own, for this check, used in time ──
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signedAt" = now() where id = k;
    raise exception 'knowledge: signed without a code';
  exception when check_violation then null; end;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED' where id = k;
    raise exception 'knowledge: signed by nobody';
  exception when check_violation then null; end;

  begin
    insert into "ExpertSignCode"("userId", "codeHash", "expiresAt") values (f1, repeat('0', 64), now() + interval '9 minutes');
    raise exception 'code: for no form at all';
  exception when check_violation then null; end;

  insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt") values (k, f1, repeat('1', 64), now() + interval '9 minutes') returning id into c;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k;
    raise exception 'knowledge: signed with an unused code';
  exception when check_violation then null; end;
  update "ExpertSignCode" set "usedAt" = now() where id = c;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f2, "signCodeId" = c, "signedAt" = now() where id = k;
    raise exception 'knowledge: signed with someone else''s code';
  exception when check_violation then null; end;

  -- A wrong sentence left, no source, or no sentence: no PASS, even with a good code.
  update "ExpertKnowledgeCheck" set "wrongCount" = 1 where id = k;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k;
    raise exception 'knowledge: PASS with a wrong sentence';
  exception when check_violation then null; end;
  update "ExpertKnowledgeCheck" set "wrongCount" = 0, sources = '[]' where id = k;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k;
    raise exception 'knowledge: PASS without a source';
  exception when check_violation then null; end;
  update "ExpertKnowledgeCheck" set sources = src, verdict = 'PENDING' where id = k;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k;
    raise exception 'knowledge: signed without a verdict';
  exception when check_violation then null; end;
  update "ExpertKnowledgeCheck" set verdict = 'PASS' where id = k;

  -- An admin, an outsider and a revoked expert do not sign, each with a used code of their own.
  update "Expert" set "revokedAt" = now(), "revokedById" = adm where "userId" = gone;
  declare p uuid; cc uuid; begin
    foreach p in array array[adm, nobody, gone] loop
      h := h + 1;
      insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt", "usedAt") values (k, p, lpad(h::text, 64, 'a'), now() + interval '9 minutes', now()) returning id into cc;
      begin
        update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = p, "signCodeId" = cc, "signedAt" = now() where id = k;
        raise exception 'knowledge: signed by someone who is not an active expert (%)', h;
      exception when check_violation then null; end;
    end loop;
  end;

  update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k;

  -- ── Signed: frozen, kept, one per game ──
  begin
    update "ExpertKnowledgeCheck" set "correctCount" = 99 where id = k;
    raise exception 'knowledge: a signed check edited';
  exception when check_violation then null; end;
  begin
    update "ExpertKnowledgeCheck" set status = 'DRAFT', "signedById" = null, "signCodeId" = null, "signedAt" = null where id = k;
    raise exception 'knowledge: a signed check went back';
  exception when check_violation then null; end;
  begin
    delete from "ExpertKnowledgeCheck" where id = k;
    raise exception 'knowledge: a signed check deleted';
  exception when check_violation then null; end;

  -- An F2 expert finds a wrong sentence in the same build: FAIL needs a note, and replaces the PASS.
  insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById", "correctCount", "wrongCount", verdict) values ('g9k-pond-drop', '1.0', 'faf0a40', f2, 60, 7, 'FAIL') returning id into k2;
  insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt", "usedAt") values (k2, f2, repeat('2', 64), now() + interval '9 minutes', now()) returning id into c;
  begin
    update "ExpertKnowledgeCheck" set status = 'SUPERSEDED', "supersededAt" = now() where id = k;
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f2, "signCodeId" = c, "signedAt" = now() where id = k2;
    raise exception 'knowledge: FAIL without a note';
  exception when check_violation then null; end;
  update "ExpertKnowledgeCheck" set note = 'Luân trùng là động vật, không phải vi sinh vật.' where id = k2;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f2, "signCodeId" = c, "signedAt" = now() where id = k2;
    raise exception 'knowledge: two live checks for one game';
  exception when unique_violation then null; end;
  update "ExpertKnowledgeCheck" set status = 'SUPERSEDED', "supersededAt" = now() where id = k;
  update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f2, "signCodeId" = c, "signedAt" = now() where id = k2;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "supersededAt" = null where id = k;
    raise exception 'knowledge: a superseded check came back';
  exception when check_violation then null; end;

  -- NOT_NEEDED: a game that states no facts.
  insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById", verdict) values ('g9k-2048', '1.0', 'faf0a40', f1, 'NOT_NEEDED') returning id into k3;
  insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt", "usedAt") values (k3, f1, repeat('3', 64), now() + interval '9 minutes', now()) returning id into c;
  update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k3;

  -- ── Conflict of interest: a member of the game's studio ──
  insert into "Studio"(name, "contactEmail") values ('Hồ Nhỏ', 'a@example.com') returning id into st;
  insert into "StudioMember"("studioId", "userId", role) values (st, own, 'OWNER') on conflict do nothing;
  insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt") values ('st-knowledg', st, 'Ao', 'https://games.example.com/ao/', 'Một cái ao', 'puzzle', now() + interval '14 days');
  insert into "ExpertKnowledgeCheck"("gameSlug", "buildVersion", "buildHash", "createdById", "correctCount", sources, verdict) values ('st-knowledg', '1.0', 'faf0a40', own, 3, src, 'PASS') returning id into k3;
  insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt", "usedAt") values (k3, own, repeat('4', 64), now() + interval '9 minutes', now()) returning id into c;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = own, "signCodeId" = c, "signedAt" = now() where id = k3;
    raise exception 'knowledge: signed for the expert''s own studio';
  exception when check_violation then null; end;

  -- ── The two kinds of form do not share codes ──
  insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash", "createdById", playtesters, commitments, scores)
    values ('g9k-pond-drop', '1.0', 'faf0a40', f1, 6, '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}',
            '{"learn":5,"impact":4,"snappy":5,"agency":4,"retry":4,"midrange":4,"age":5,"noBait":5}') returning id into v;
  insert into "ExpertSignCode"("knowledgeCheckId", "userId", "codeHash", "expiresAt", "usedAt") values (k3, f1, repeat('5', 64), now() + interval '9 minutes', now()) returning id into c;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, f1, c);
    raise exception 'verification: signed with a knowledge code';
  exception when check_violation then null; end;
  begin
    update "ExpertSignCode" set "verificationId" = v, "knowledgeCheckId" = null where id = c;
    raise exception 'code: moved to another form';
  exception when check_violation then null; end;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt", "usedAt") values (v, f1, repeat('6', 64), now() + interval '9 minutes', now()) returning id into c;
  begin
    update "ExpertKnowledgeCheck" set status = 'SIGNED', "signedById" = f1, "signCodeId" = c, "signedAt" = now() where id = k3;
    raise exception 'knowledge: signed with a verification code';
  exception when check_violation then null; end;
  -- The old form still signs with its own code.
  insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, f1, c);

  -- A draft goes with its codes.
  delete from "ExpertKnowledgeCheck" where id = k3;
end $$;
