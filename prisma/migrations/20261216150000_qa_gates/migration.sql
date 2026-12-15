-- E3 (spec 04): during QA the Game9K team marks each of the four
-- self-declared gates "pass" or "fail". A game is approved only when all four
-- pass; a failed gate is shown to the studio with the review note.

ALTER TABLE "GameSubmission"
    ADD COLUMN "qaGates" JSONB NOT NULL DEFAULT '{}',
    ADD CONSTRAINT "GameSubmission_qaGates_check" CHECK (
        jsonb_typeof("qaGates") = 'object'
        AND ("qaGates" - ARRAY['legal', 'safety', 'fair', 'tech']) = '{}'::jsonb
        AND coalesce("qaGates" ->> 'legal',  'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'safety', 'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'fair',   'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'tech',   'pass') IN ('pass', 'fail')
    ),
    ADD CONSTRAINT "GameSubmission_approved_gates_check" CHECK (
        "status" <> 'APPROVED'
        OR ("qaGates" @> '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}'::jsonb)
    );
