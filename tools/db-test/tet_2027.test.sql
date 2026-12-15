-- C5 Tết 2027: the migration schedules exactly the 14 event days, one per day.
DO $$
DECLARE n int; first date; last date;
BEGIN
    SELECT count(*), min("day"), max("day") INTO n, first, last
      FROM "DailyChallenge" WHERE "day" BETWEEN DATE '2027-01-30' AND DATE '2027-02-12';
    IF n <> 14 THEN RAISE EXCEPTION 'expected 14 Tết challenges, got %', n; END IF;
    IF first <> DATE '2027-01-30' OR last <> DATE '2027-02-12' THEN RAISE EXCEPTION 'wrong window % – %', first, last; END IF;
    IF EXISTS (SELECT 1 FROM "DailyChallenge" WHERE "day" IN (DATE '2027-01-29', DATE '2027-02-13')) THEN
        RAISE EXCEPTION 'challenge scheduled outside the window';
    END IF;
END $$;
