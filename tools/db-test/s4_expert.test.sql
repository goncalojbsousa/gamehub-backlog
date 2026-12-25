-- S4 · Tiến sĩ xác nhận game: briefs, change requests, gates, verification
-- forms with email-code signatures, soft-launch decisions.
do $$
declare
  adm uuid; adm2 uuid; ts1 uuid; ts2 uuid; f2 uuid; outsider uuid;
  st uuid; sub uuid; b uuid; cr uuid; cr2 uuid; g0 uuid; g1 uuid; g2 uuid; g3 uuid; g4 uuid; sg3 uuid; sg4 uuid;
  v uuid; v2 uuid; c1 uuid; c2 uuid; c3 uuid; n int; ok boolean;
  pa uuid; pb uuid; pc uuid; today date := '2026-12-20';
  r record;
  good_scores jsonb := '{"learn":5,"impact":4,"snappy":5,"agency":4,"retry":4,"midrange":4,"age":5,"noBait":5}';
  all_pass jsonb := '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}';
  m_ok jsonb := '{"crashFreePct":99.4,"loadSec":4.1,"firstRoundPct":88,"likePct":86,"d1Pct":34,"d7Pct":13}';
  m_bad jsonb := '{"crashFreePct":99.4,"loadSec":4.1,"firstRoundPct":88,"likePct":86,"d1Pct":34,"d7Pct":9}';
  th jsonb := '{"crashFreePct":99,"loadSec":5,"firstRoundPct":85,"likePct":80,"d1Pct":30,"d7Pct":12}';
begin
  insert into "User"(id, role) values (gen_random_uuid(), 'ADMIN') returning id into adm;
  insert into "User"(id, role) values (gen_random_uuid(), 'ADMIN') returning id into adm2;
  insert into "User"(id) values (gen_random_uuid()) returning id into ts1;
  insert into "User"(id) values (gen_random_uuid()) returning id into ts2;
  insert into "User"(id) values (gen_random_uuid()) returning id into f2;
  insert into "User"(id) values (gen_random_uuid()) returning id into outsider;
  insert into "Expert"("userId", field, tier, "invitedById") values (ts1, 'Thiết kế game', 'F1', adm), (ts2, 'Tâm lý học', 'F1', adm), (f2, 'Giáo dục', 'F2', adm);
  begin
    insert into "Expert"("userId", field, tier) values (outsider, 'X', 'F3');
    raise exception 'expert: tier F3 accepted';
  exception when check_violation then null; end;

  -- ── X1 briefs ──
  begin
    insert into "ExpertBrief"(code, title, "authorId") values ('DB-2027-1', 'Cầu Vượt Sao', ts1);
    raise exception 'brief: bad code accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertBrief"(code, title, "loopSeconds") values ('G9-DB-2027-009', 'Cầu', 120);
    raise exception 'brief: 120-second loop accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertBrief"(code, title, verbs) values ('G9-DB-2027-009', 'Cầu', '{steer,fix,build,dodge}');
    raise exception 'brief: four verbs accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertBrief"(code, title, verbs) values ('G9-DB-2027-009', 'Cầu', '{shoot}');
    raise exception 'brief: unknown verb accepted';
  exception when check_violation then null; end;

  insert into "ExpertBrief"(code, title, "authorId", audience, "minDevice", verbs, "loopText")
    values ('G9-DB-2027-004', 'Cầu Vượt Sao', ts1, '8–14 tuổi và gia đình', 'Android tầm trung, 4G', '{steer,fix}', 'Lái tàu qua dải sao đứt đoạn, ghép mảnh cầu.')
    returning id into b;
  insert into "ExpertGate"("briefId", gate, "payoutPct") values (b, 'G0', 10) returning id into g0;
  insert into "ExpertGate"("briefId", gate, "payoutPct") values (b, 'G1', 30) returning id into g1;
  insert into "ExpertGate"("briefId", gate, "payoutPct") values (b, 'G2', 30) returning id into g2;
  insert into "ExpertGate"("briefId", gate, "payoutPct") values (b, 'G3', 10) returning id into g3;
  insert into "ExpertGate"("briefId", gate, "payoutPct") values (b, 'G4', 20) returning id into g4;

  -- Drafts are free to change.
  update "ExpertBrief" set title = 'Cầu Vượt Sao', minor = minor + 1 where id = b;
  insert into "ExpertRequirement"("briefId", code, text, owner) values (b, 'G9-GAME-001', 'Hiểu cách chơi sau một lần xem', 'TS. Thiết kế game');
  begin
    insert into "ExpertRequirement"("briefId", code, text) values (b, 'G9-FUN-001', 'Vui');
    raise exception 'requirement: bad code accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertRequirement"("briefId", code, text) values (b, 'G9-GAME-001', 'Trùng mã');
    raise exception 'requirement: duplicate code accepted';
  exception when unique_violation then null; end;
  begin
    insert into "ExpertChangeRequest"("briefId", reason, "requestedById") values (b, 'Đổi vòng chơi', ts1);
    raise exception 'change: request on a draft accepted';
  exception when check_violation then null; end;

  -- G0: needs the brief locked, then an F1 expert and an admin.
  update "ExpertGate" set "expertById" = ts1 where id = g0;
  begin
    update "ExpertGate" set "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g0;
    raise exception 'G0: passed with the brief still a draft';
  exception when check_violation then null; end;
  begin
    update "ExpertBrief" set status = 'LOCKED', major = 1, minor = 0, "lockedAt" = now(), "loopText" = '' where id = b;
    raise exception 'brief: locked without a loop';
  exception when check_violation then null; end;
  begin
    update "ExpertBrief" set status = 'LOCKED', major = 1, minor = 3, "lockedAt" = now() where id = b;
    raise exception 'brief: locked as 1.3';
  exception when check_violation then null; end;
  update "ExpertBrief" set status = 'LOCKED', major = 1, minor = 0, "lockedAt" = now() where id = b;
  begin
    update "ExpertGate" set "expertById" = f2 where id = g0;
    raise exception 'G0: F2 signed the expert side';
  exception when check_violation then null; end;
  begin
    update "ExpertGate" set "adminById" = ts2 where id = g0;
    raise exception 'G0: a non-admin signed the Game9K side';
  exception when check_violation then null; end;
  begin
    update "ExpertGate" set status = 'PASSED', "passedAt" = now() where id = g0;
    raise exception 'G0: passed without an admin';
  exception when check_violation then null; end;
  update "ExpertGate" set "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g0;
  begin
    update "ExpertGate" set status = 'PENDING', "passedAt" = null where id = g0;
    raise exception 'gate: a passed gate went back';
  exception when check_violation then null; end;
  update "ExpertGate" set "paidAt" = now() where id = g0;

  -- A locked brief is not edited outside a change request.
  begin
    update "ExpertBrief" set "loopText" = 'Viết lại vòng chơi khác hẳn.' where id = b;
    raise exception 'brief: locked brief edited directly';
  exception when check_violation then null; end;
  begin
    update "ExpertBrief" set "loopText" = 'Viết lại vòng chơi khác hẳn.', minor = 1 where id = b;
    raise exception 'brief: locked brief bumped without a change request';
  exception when check_violation then null; end;
  begin
    insert into "ExpertRequirement"("briefId", code, text) values (b, 'G9-SAFE-001', 'Không chat mở');
    raise exception 'requirement: added to a locked brief';
  exception when check_violation then null; end;
  begin
    delete from "ExpertRequirement" where "briefId" = b;
    raise exception 'requirement: deleted from a locked brief';
  exception when check_violation then null; end;
  begin
    delete from "ExpertBrief" where id = b;
    raise exception 'brief: locked brief deleted';
  exception when check_violation then null; end;
  -- Linking the built game is not a change of the brief.
  update "ExpertBrief" set "gameSlug" = 'cau-vuot-sao', "updatedAt" = now() where id = b;

  -- Change request: four eyes, an admin decides, one open window.
  insert into "ExpertChangeRequest"("briefId", reason, patch, "requestedById") values (b, 'Thêm yêu cầu an toàn', '{"loopText":"x"}', adm) returning id into cr;
  begin
    insert into "ExpertChangeRequest"("briefId", reason, "requestedById") values (b, 'Một yêu cầu nữa', ts1);
    raise exception 'change: two pending requests';
  exception when unique_violation then null; end;
  begin
    update "ExpertChangeRequest" set status = 'APPROVED', "decidedById" = adm, "decidedAt" = now(), "toMinor" = 1 where id = cr;
    raise exception 'change: approved by its own requester';
  exception when check_violation then null; end;
  begin
    update "ExpertChangeRequest" set status = 'APPROVED', "decidedById" = ts2, "decidedAt" = now(), "toMinor" = 1 where id = cr;
    raise exception 'change: approved by a non-admin';
  exception when check_violation then null; end;
  update "ExpertChangeRequest" set status = 'APPROVED', "decidedById" = adm2, "decidedAt" = now(), "toMinor" = 1 where id = cr;
  begin
    update "ExpertBrief" set "loopText" = 'Vòng chơi mới theo yêu cầu thay đổi.', minor = 2 where id = b;
    raise exception 'brief: change skipped a version';
  exception when check_violation then null; end;
  update "ExpertBrief" set "loopText" = 'Vòng chơi mới theo yêu cầu thay đổi.', minor = 1 where id = b;
  insert into "ExpertRequirement"("briefId", code, text, "sinceMinor") values (b, 'G9-SAFE-001', 'Không chat mở, không quảng cáo chen giữa màn', 1);
  update "ExpertChangeRequest" set "appliedAt" = now() where id = cr;
  begin
    update "ExpertChangeRequest" set reason = 'Đổi lý do sau khi duyệt' where id = cr;
    raise exception 'change: decided request edited';
  exception when check_violation then null; end;
  begin
    update "ExpertBrief" set "loopText" = 'Lại sửa sau khi đã áp.', minor = 2 where id = b;
    raise exception 'brief: edited after the window closed';
  exception when check_violation then null; end;
  begin
    update "ExpertRequirement" set "retiredAt" = now() where "briefId" = b and code = 'G9-GAME-001';
    raise exception 'requirement: retired without a change request';
  exception when check_violation then null; end;
  select major, minor into r from "ExpertBrief" where id = b;
  if r.major <> 1 or r.minor <> 1 then raise exception 'brief: version %.% after one change', r.major, r.minor; end if;
  -- A rejected request needs no admin twin check beyond four eyes.
  insert into "ExpertChangeRequest"("briefId", reason, "requestedById") values (b, 'Đổi thiết bị tối thiểu', ts1) returning id into cr2;
  update "ExpertChangeRequest" set status = 'REJECTED', "decidedById" = adm, "decidedAt" = now() where id = cr2;

  -- ── X2 gates ──
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g2;
    raise exception 'gate: G2 before G1';
  exception when check_violation then null; end;
  insert into "ExpertGateEvidence"("gateId", kind, title, status) values (g1, 'VIDEO', 'Video chạy thử', 'OK');
  insert into "ExpertGateEvidence"("gateId", kind, title, status) values (g1, 'SLIDE', 'Slide thiết kế', 'OK');
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g1;
    raise exception 'G1: passed on a video and a slide';
  exception when check_violation then null; end;
  begin
    insert into "ExpertGateEvidence"("gateId", kind, title, status) values (g1, 'DEVICE', 'Chạy trên máy thật', 'OK');
    raise exception 'evidence: a device row without a device';
  exception when check_violation then null; end;
  insert into "ExpertGateEvidence"("gateId", kind, title, device, status) values (g1, 'DEVICE', 'Bản 0.4.1', 'Samsung A15', 'OK');
  insert into "ExpertGateEvidence"("gateId", kind, title, device, status) values (g1, 'DEVICE', 'Bản 0.4.1', 'samsung a15 ', 'OK');
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g1;
    raise exception 'G1: passed on one phone';
  exception when check_violation then null; end;
  -- Stop rule: a failed G1 names redesign or another studio.
  begin
    update "ExpertGate" set status = 'CHANGES', note = 'Chưa đạt' where id = g1;
    raise exception 'G1: changes without a stop rule';
  exception when check_violation then null; end;
  update "ExpertGate" set status = 'CHANGES', "stopAction" = 'REDESIGN', note = 'Vòng chơi chưa trọn' where id = g1;
  begin
    update "ExpertGate" set "stopAction" = 'MORE_WORK' where id = g1;
    raise exception 'G1: unknown stop action';
  exception when check_violation then null; end;
  insert into "ExpertGateEvidence"("gateId", kind, title, device, status) values (g1, 'DEVICE', 'Bản 0.4.2', 'iPhone SE 2', 'OK');
  update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now(), "stopAction" = null where id = g1;
  begin
    update "ExpertGateEvidence" set status = 'REVIEW' where "gateId" = g1;
    raise exception 'evidence: changed after the gate passed';
  exception when check_violation then null; end;
  begin
    update "ExpertGate" set "paidAt" = now() where id = g2;
    raise exception 'gate: paid before passing';
  exception when check_violation then null; end;
  insert into "ExpertGateEvidence"("gateId", kind, title, status) values (g2, 'PLAYTEST', '5 người chơi thử có giám sát', 'OK');
  update "ExpertGate" set "expertById" = ts2, "adminById" = adm2, status = 'PASSED', "passedAt" = now() where id = g2;
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g3;
    raise exception 'G3: passed without a verified form';
  exception when check_violation then null; end;

  -- ── X3 verification forms ──
  insert into "ExpertVerification"("gameSlug", "briefId", "buildVersion", "buildHash", "riskHigh", playtesters, commitments, scores, "createdById")
    values ('cau-vuot-sao', b, '1.4.2', '7c1ea90b', true, 6, all_pass, good_scores, ts1) returning id into v;
  begin
    insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash", status) values ('x', '1.0', 'abcdef1', 'VERIFIED');
    raise exception 'form: born verified';
  exception when check_violation then null; end;
  begin
    insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash") values ('x', '1.0', 'NOT-A-HASH');
    raise exception 'form: bad build hash accepted';
  exception when check_violation then null; end;
  -- A code: ten minutes at most.
  begin
    insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt") values (v, ts1, repeat('a', 64), now() + interval '1 hour');
    raise exception 'code: one-hour code accepted';
  exception when check_violation then null; end;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt") values (v, ts1, repeat('a', 64), now() + interval '10 minutes') returning id into c1;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt") values (v, ts2, repeat('b', 64), now() + interval '10 minutes') returning id into c2;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt") values (v, outsider, repeat('c', 64), now() + interval '10 minutes') returning id into c3;
  begin
    update "ExpertSignCode" set attempts = 6 where id = c1;
    raise exception 'code: sixth try accepted';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
    raise exception 'signature: with an unused code';
  exception when check_violation then null; end;
  update "ExpertSignCode" set "usedAt" = now() where id in (c1, c2, c3);
  begin
    update "ExpertSignCode" set "usedAt" = now() + interval '1 second' where id = c1;
    raise exception 'code: used twice';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c2);
    raise exception 'signature: with someone else''s code';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, outsider, c3);
    raise exception 'signature: by a non-expert';
  exception when check_violation then null; end;

  -- A form that does not pass cannot be signed: one item under 4.
  update "ExpertVerification" set scores = jsonb_set(good_scores, '{retry}', '3') where id = v;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
    raise exception 'signature: a form with an item under 4';
  exception when check_violation then null; end;
  update "ExpertVerification" set scores = good_scores, "killHits" = '{gambling}' where id = v;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
    raise exception 'signature: a form with a knock-out criterion';
  exception when check_violation then null; end;
  update "ExpertVerification" set "killHits" = '{}', playtesters = 4 where id = v;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
    raise exception 'signature: seen with four playtesters';
  exception when check_violation then null; end;
  update "ExpertVerification" set playtesters = 6, commitments = '{"legal":"pass","safety":"pass","fair":"fail","tech":"pass"}' where id = v;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
    raise exception 'signature: a failed commitment';
  exception when check_violation then null; end;
  update "ExpertVerification" set commitments = all_pass where id = v;
  insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts1, c1);
  begin
    update "ExpertVerification" set playtesters = 7 where id = v;
    raise exception 'form: edited after a signature';
  exception when check_violation then null; end;
  -- High risk: one signature is not enough.
  begin
    update "ExpertVerification" set status = 'VERIFIED', "verifiedAt" = now() where id = v;
    raise exception 'form: high-risk game verified with one signature';
  exception when check_violation then null; end;
  insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts2, c2);
  update "ExpertVerification" set status = 'VERIFIED', "verifiedAt" = now() where id = v;
  begin
    delete from "ExpertSignature" where "verificationId" = v;
    raise exception 'signature: removed from a verified form';
  exception when check_violation then null; end;
  begin
    update "ExpertVerification" set status = 'DRAFT', "verifiedAt" = null where id = v;
    raise exception 'form: verified went back to draft';
  exception when check_violation then null; end;

  -- One live form per game; a new build supersedes the old one first.
  insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash", playtesters, commitments, scores, "createdById")
    values ('cau-vuot-sao', '1.5.0', 'abcdef12', 5, all_pass, good_scores, f2) returning id into v2;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt", "usedAt") values (v2, f2, repeat('d', 64), now() + interval '5 minutes', now()) returning id into c3;
  insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v2, f2, c3);
  begin
    update "ExpertVerification" set status = 'VERIFIED', "verifiedAt" = now() where id = v2;
    raise exception 'form: two live forms for one game';
  exception when unique_violation then null; end;

  -- G3 passes with the verified form (v is still the live one).
  update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g3;

  -- ── X4 soft-launch decisions ──
  begin
    insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", "decidedById")
      values ('cau-vuot-sao', 'EXPAND', 'Mở rộng thôi', m_bad, th, today - 13, today, adm);
    raise exception 'decision: expand with day-7 under its threshold';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", "decidedById")
      values ('cau-vuot-sao', 'EXPAND', 'Thiếu số', m_ok - 'likePct', th, today - 13, today, adm);
    raise exception 'decision: expand with a missing number';
  exception when check_violation then null; end;
  begin
    insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", "decidedById")
      values ('cau-vuot-sao', 'FIX_RETRY', '', m_bad, th, today - 13, today, adm);
    raise exception 'decision: no reason';
  exception when check_violation then null; end;
  if app_private.expert_metrics_pass(jsonb_set(m_ok, '{loadSec}', '5.2'), th) then raise exception 'metrics: 5.2 s passed a 5 s ceiling'; end if;
  if not app_private.expert_metrics_pass(m_ok, th) then raise exception 'metrics: good numbers failed'; end if;
  insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", "decidedById", "decidedAt")
    values ('cau-vuot-sao', 'FIX_RETRY', 'Ngày 7 thấp; thua màn 3 bị về đầu', m_bad, th, today - 13, today, adm, now() - interval '1 day');
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g4;
    raise exception 'G4: passed on fix-and-retry';
  exception when check_violation then null; end;
  insert into "ExpertSoftLaunchDecision"("gameSlug", decision, reason, metrics, thresholds, "fromDay", "toDay", "decidedById", plays)
    values ('cau-vuot-sao', 'EXPAND', 'Mọi chỉ số đạt sau bản sửa', m_ok, th, today - 13, today, adm, 320);
  update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = g4;

  -- A self-sent studio game: only G3 and G4, after its submission is approved.
  insert into "Studio"(name, "contactEmail") values ('Studio Gió Nam', 'gn@example.com') returning id into st;
  begin
    insert into "ExpertGate"("gameSlug", gate) values ('st-sky', 'G1');
    raise exception 'self-sent: G1 created';
  exception when check_violation then null; end;
  begin
    insert into "ExpertGate"("gameSlug", gate, "payoutPct") values ('st-sky', 'G3', 10);
    raise exception 'self-sent: paid gate';
  exception when check_violation then null; end;
  insert into "ExpertGate"("gameSlug", gate) values ('st-sky', 'G3') returning id into sg3;
  insert into "ExpertGate"("gameSlug", gate) values ('st-sky', 'G4') returning id into sg4;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description, "gameSlug")
    values (st, 'Sky Courier', 'https://example.com/sky', 'adventure', 'Một game phiêu lưu bay qua những đám mây', 'st-sky') returning id into sub;
  insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash", playtesters, commitments, scores, "createdById")
    values ('st-sky', '1.4.2', '7c1e00a90b', 5, all_pass, good_scores, ts2) returning id into v;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt", "usedAt") values (v, ts2, repeat('e', 64), now() + interval '5 minutes', now()) returning id into c1;
  insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts2, c1);
  update "ExpertVerification" set status = 'VERIFIED', "verifiedAt" = now() where id = v;
  begin
    update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = sg3;
    raise exception 'self-sent: G3 before the submission was approved';
  exception when check_violation then null; end;
  update "GameSubmission" set status = 'APPROVED', "qaGates" = all_pass where id = sub;
  update "ExpertGate" set "expertById" = ts1, "adminById" = adm, status = 'PASSED', "passedAt" = now() where id = sg3;

  -- A revoked expert no longer signs.
  update "Expert" set "revokedAt" = now(), "revokedById" = adm where "userId" = ts2;
  insert into "ExpertVerification"("gameSlug", "buildVersion", "buildHash", playtesters, commitments, scores, "createdById")
    values ('g-other', '2.0', 'abcdef0', 5, all_pass, good_scores, ts2) returning id into v;
  insert into "ExpertSignCode"("verificationId", "userId", "codeHash", "expiresAt", "usedAt") values (v, ts2, repeat('f', 64), now() + interval '5 minutes', now()) returning id into c2;
  begin
    insert into "ExpertSignature"("verificationId", "expertId", "codeId") values (v, ts2, c2);
    raise exception 'signature: by a revoked expert';
  exception when check_violation then null; end;
  if app_private.expert_active(ts2) then raise exception 'expert: revoked still active'; end if;
end $$;

-- Soft-launch numbers come from the play tables already recorded.
do $$
declare
  pa uuid := gen_random_uuid(); pb uuid := gen_random_uuid(); pc uuid := gen_random_uuid(); pd uuid := gen_random_uuid();
  r record;
begin
  insert into "Player"("id", "secretHash") values (pa, repeat('a', 64)), (pb, repeat('b', 64)), (pc, repeat('c', 64)), (pd, repeat('d', 64));
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (gen_random_uuid(), pa, pa, 'GAME_LOAD', 'sl-game', 3000, '2026-12-01', '2026-12-01T03:00:00Z'),
    (gen_random_uuid(), pb, pb, 'GAME_LOAD', 'sl-game', 4000, '2026-12-01', '2026-12-01T03:00:00Z'),
    (gen_random_uuid(), pc, pc, 'GAME_LOAD', 'sl-game', 9000, '2026-12-01', '2026-12-01T03:00:00Z'),
    (gen_random_uuid(), pd, pd, 'GAME_LOAD', 'sl-game', 5000, '2026-12-01', '2026-12-01T03:00:00Z');
  -- a, b, c played a round on day one; d opened the game and left.
  insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "firstPlayedAt", "lastPlayedAt") values
    (pa, 'sl-game', 5, '2026-12-01T03:00:00Z', '2026-12-08T03:00:00Z'),
    (pb, 'sl-game', 2, '2026-12-01T03:00:00Z', '2026-12-02T03:00:00Z'),
    (pc, 'sl-game', 1, '2026-12-01T03:00:00Z', '2026-12-01T03:00:00Z');
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values
    (pa, 'sl-game', '2026-12-01', 3, 60000), (pa, 'sl-game', '2026-12-02', 1, 60000), (pa, 'sl-game', '2026-12-08', 1, 60000),
    (pb, 'sl-game', '2026-12-01', 1, 60000), (pb, 'sl-game', '2026-12-02', 1, 60000),
    (pc, 'sl-game', '2026-12-01', 1, 60000);
  select * into r from app_private.expert_soft_launch_stats('sl-game', '2026-12-01', '2026-12-14');
  if r.loads <> 4 then raise exception 'stats: loads %', r.loads; end if;
  if r.load_median_ms <> 4500 then raise exception 'stats: median load %', r.load_median_ms; end if;
  if r.players <> 4 then raise exception 'stats: players %', r.players; end if;
  if r.first_round_pct <> 75 then raise exception 'stats: first round %', r.first_round_pct; end if;
  if r.d1_pct <> 67 then raise exception 'stats: day 1 %', r.d1_pct; end if;
  if r.d7_pct <> 33 then raise exception 'stats: day 7 %', r.d7_pct; end if;
  -- Too young a window for day 7: no number rather than zero.
  select * into r from app_private.expert_soft_launch_stats('sl-game', '2026-12-01', '2026-12-05');
  if r.d7_pct is not null then raise exception 'stats: day 7 without seven days %', r.d7_pct; end if;
end $$;
