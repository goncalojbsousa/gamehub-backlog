-- Đăng nhập bằng passkey cho người lớn (docs/nghiep-vu/116-dang-nhap-passkey.md).
--
-- Mỗi passkey một dòng. Passkey chỉ THÊM vào một tài khoản đã có (Google, Zalo…), không thay cách đăng nhập đó.
--
-- "publicKey"        khoá CÔNG KHAI dạng COSE. Khoá riêng, vân tay, khuôn mặt không bao giờ rời khỏi máy người dùng.
-- "credentialId"     mã credential, base64url; chuẩn WebAuthn cho tối đa 1023 byte.
-- "counter"          bộ đếm chữ ký; passkey đồng bộ (iCloud, Google) luôn là 0.
-- "device"           loại máy để người dùng nhận ra trong Cài đặt, không phải đời máy.
-- "lastChallengeAt"  giờ phát của câu đố đăng nhập gần nhất. Câu đố cũ hơn hoặc bằng bị từ chối, nên mỗi câu đố chỉ
--                    dùng được một lần mà không cần lưu câu đố trong database.
--
-- Xoá tài khoản → xoá passkey (ON DELETE CASCADE).
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "Passkey" (
    "id"              UUID        NOT NULL DEFAULT gen_random_uuid(),
    "userId"          UUID        NOT NULL,
    "credentialId"    TEXT        NOT NULL,
    "publicKey"       BYTEA       NOT NULL,
    "counter"         BIGINT      NOT NULL DEFAULT 0,
    "transports"      TEXT[]      NOT NULL DEFAULT '{}',
    "device"          VARCHAR(10) NOT NULL,
    "synced"          BOOLEAN     NOT NULL DEFAULT false,
    "createdAt"       TIMESTAMPTZ NOT NULL DEFAULT now(),
    "lastUsedAt"      TIMESTAMPTZ,
    "lastChallengeAt" TIMESTAMPTZ,
    CONSTRAINT "Passkey_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Passkey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Passkey_credentialId_check" CHECK ("credentialId" ~ '^[A-Za-z0-9_-]+$' AND octet_length("credentialId") <= 1364),
    CONSTRAINT "Passkey_publicKey_check" CHECK (octet_length("publicKey") BETWEEN 1 AND 4096),
    CONSTRAINT "Passkey_counter_check" CHECK ("counter" >= 0),
    CONSTRAINT "Passkey_device_check" CHECK ("device" IN ('iphone', 'ipad', 'android', 'mac', 'windows', 'other'))
);

CREATE UNIQUE INDEX "Passkey_credentialId_key" ON "Passkey"("credentialId");
CREATE INDEX "idx_passkey_user" ON "Passkey"("userId");

ALTER TABLE "Passkey" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "Passkey" FROM anon, authenticated';
    END IF;
END $$;
