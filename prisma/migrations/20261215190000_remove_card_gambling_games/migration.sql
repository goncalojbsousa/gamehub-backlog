-- Owner decision 2026-12-15: card games and games with gambling mechanics are
-- removed for good (not on hold). The code drops them from the catalogue too.
UPDATE "GameCuration" g
SET "shelf" = 'REMOVED',
    "hiddenReason" = 'Gỡ hẳn: game bài hoặc cá cược',
    "updatedAt" = now()
FROM (
  SELECT unnest(ARRAY[
    'alhambrasoli','blackjackcha','classicginru','cb4tgh4a5','doubletowero','excni5gpj','orma11atf','pj8of89mk',
    '4gn2mfqs1','41u0c9y4i','granadasolit','halloweencar','klaverjassen','1xaqvuf2i','0e4y19lcn','hb1klw8kv',
    'klootzakken','kraken','president','eofgmeah0','ms25tlkbr','ne2a96f80','skipcards','gdi7cfk6b','qs62y97b3',
    'solitairecon','nkimfh9bv','013d16vk7','8bw2ivpdr','f1xl3r9bp','w5j3h9hd6','hx2mhlykm','ydkytdrj2',
    'texasholdemp','twentyone','p06eop4ii','q7028lbj6','vbu8mzmo3','xmascardconn',
    'c5bmlj8mf','neuycpvel','3tocfzpb1','ysoirfjty'
  ]) AS slug
) r
WHERE g."gameSlug" = r.slug;

UPDATE "PlayerGameStat" s
SET "pinned" = false
FROM "GameCuration" g
WHERE s."gameSlug" = g."gameSlug" AND s."pinned" AND g."shelf" = 'REMOVED' AND g."hiddenReason" = 'Gỡ hẳn: game bài hoặc cá cược';
