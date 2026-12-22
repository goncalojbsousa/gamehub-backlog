-- Foot Chinko (GamePix hqmgx0v7q) đi theo Foot Chinko World Cup (ysoirfjty, gỡ 15/12/2026):
-- cùng dòng game, chơi trên bàn pachinko. Luật chủ dự án: không game bài, cờ bạc, đỏ đen.
-- Game đang ở kho mở (SHELF), không nằm trong danh sách tuyển chọn. Code bỏ cùng mã này
-- khỏi kho (REMOVED_GAME_IDS trong src/data/playcombo.ts).
INSERT INTO "GameCuration" ("gameSlug", "shelf", "hiddenReason", "updatedAt")
VALUES ('hqmgx0v7q', 'REMOVED', 'Gỡ hẳn: game bài hoặc cá cược', now())
ON CONFLICT ("gameSlug") DO UPDATE
   SET "shelf" = 'REMOVED', "hiddenReason" = EXCLUDED."hiddenReason", "updatedAt" = now();

-- Bỏ ghim của người chơi, như các lần gỡ trước. Ngày thử thách đã qua giữ nguyên lịch sử.
UPDATE "PlayerGameStat" SET "pinned" = false WHERE "gameSlug" = 'hqmgx0v7q' AND "pinned";
