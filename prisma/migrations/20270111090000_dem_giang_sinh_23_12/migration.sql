-- "Mùa Giáng Sinh" becomes "Đêm Giáng Sinh" and starts on 23/12/2026 instead of 21/12 (chủ dự án,
-- 18/12/2026). Only chapter 1 moves: Ánh sáng runs 23–27/12; Thương nhau, Theo ngôi sao, the end
-- (11/01) and the last day for writes (01/02) stay. The code has the same dates
-- (src/lib/love-season/campaign.ts); tests on both sides pin them.
--
-- Chapter 1 still asks 10 sparks per counted member, at most 3 a person a day: 5 days give up to
-- 15, so everyone who plays can still reach it.
CREATE OR REPLACE FUNCTION app_private.love_season_start(p_n smallint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT (ARRAY[
        timestamptz '2026-12-23 00:00:00+07',
        timestamptz '2026-12-28 00:00:00+07',
        timestamptz '2027-01-03 00:00:00+07',
        timestamptz '2027-01-11 00:00:00+07',
        timestamptz '2027-02-01 00:00:00+07'
    ])[p_n]
$$;
