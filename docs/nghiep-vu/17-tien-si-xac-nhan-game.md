# 17. Tiến sĩ xác nhận và định hướng game (S4 · X1–X5)

Ngày: 16/12/2026. Luồng S4 của [kế hoạch song song v5](../ke-hoach/song-song-v5.md). Đặc tả màn: [docs/design/v5](../design/v5/README.md) X1–X5.

Hướng của chủ dự án: *"Đây là game Portal. Đang chơi game thì chỉ tập trung vào game thôi. Các tiến sĩ hỗ trợ về phần xác nhận game và định hướng cho game, chứ không phải về các cái học tập khác ở bên ngoài."*

Vì vậy tiến sĩ làm đúng hai việc:

1. **Định hướng game**: viết đề bài để Game9K đặt hàng game (X1), duyệt từng cổng G0–G4 (X2), đọc số liệu thử nghiệm mềm (X4).
2. **Xác nhận game**: chơi thật, chấm và ký phiếu xác nhận (X3); người chơi thấy huy hiệu trên trang game (X5).

Không có lớp học tập, thẻ kiến thức hay cố vấn ngoài game (tài liệu [12](12-hoc-tu-the-gioi-that.md) và [13](13-mang-luoi-tien-si.md) đã viết lại theo hướng này).

**Bổ sung 22/12/2026 (chủ dự án, luật P7 và P8 mới):** tiến sĩ còn **kiểm chứng kiến thức có sẵn trong game** (sổ, lịch sử, thí nghiệm do studio hay Game9K viết vào game) với nguồn chuẩn. Game đạt được nhãn "Đã kiểm chứng kiến thức" trên trang game. Cổng vẫn không chèn gì vào lúc đang chơi. Mẫu làm: [74b](74b-kiem-chung-giot-nuoc-ao.md). Luồng, quyền, dữ liệu và điều kiện hiện nhãn: [tài liệu 76](76-nhan-kiem-chung-kien-thuc.md).

Quy trình lấy mẫu kiểu PRD/SOW chuẩn (tham khảo MentorStar): mỗi yêu cầu có mã riêng; 5 cổng có người duyệt và bằng chứng; chỉ bản chạy trên thiết bị thật mới tính; điều kiện loại ngay và ngưỡng mở rộng viết sẵn từ đầu; trả tiền theo cổng đạt.

---

## 1. Ai làm gì (quyền)

| Vai | Là ai | Được làm |
|---|---|---|
| **ADMIN** | `User.role = 'ADMIN'` | Mời và thu hồi tiến sĩ; cùng chốt G0; duyệt yêu cầu thay đổi; ký phía Game9K ở mọi cổng; ghi bằng chứng; quyết định sau thử nghiệm mềm; chỉnh ngưỡng quay lại ngày 1 và ngày 7 mặc định. Xem mọi phiếu (không ký phiếu xác nhận). |
| **Tiến sĩ F1** | Dòng `Expert` còn hiệu lực, `tier = 'F1'` | Viết đề bài, gửi chốt G0; xin thay đổi đề bài đã chốt; ký phía chuyên môn ở cổng; tạo, chấm và ký phiếu xác nhận; đề xuất quyết định thử nghiệm mềm (ADMIN chốt). |
| **Tiến sĩ F2** | `tier = 'F2'` | Tạo, chấm và ký phiếu xác nhận. Không viết đề bài, không ký cổng. |
| Studio | `StudioMember` | Đọc đề bài được mời và báo giá (việc cần PM nối ở trang studio, mục 9). Không sửa đề bài. |
| Người chơi | Mọi người | Thấy huy hiệu "Tiến sĩ xác nhận" trên trang game. |

- `AuthRole` giữ nguyên `USER | ADMIN`. Tiến sĩ là bảng riêng `Expert` (mục 4.1); ADMIN mời một tài khoản đã đăng ký bằng email, đặt lĩnh vực và tầng; thu hồi thì ghi `revokedAt` (không xoá, để chữ ký cũ vẫn truy được).
- Quyền kiểm ở server: `src/lib/expert/auth.ts` (`requireExpertOrAdmin`, `requireAdmin`, `requireF1`), cùng kiểu với `src/lib/admin/requireAdmin.ts`. Database kiểm lại những điều quan trọng (người ký cổng phía chuyên môn phải là tiến sĩ còn hiệu lực, phía Game9K phải là ADMIN; người ký phiếu phải là tiến sĩ còn hiệu lực).
- **Xung đột lợi ích**: tiến sĩ là thành viên studio của game thì không được tạo hay ký phiếu cho game đó (server chặn, mã lỗi `conflict`).
- **Riêng tư**: nơi công khai (huy hiệu) chỉ hiện nhãn lĩnh vực, ví dụ "TS. Thiết kế game"; không hiện tên thật hay email. Trang quản trị hiện tên tài khoản cho ADMIN, không hiện email cho tiến sĩ khác.

## 2. Luồng màn

Trang: `/admin/expert` (ADMIN) và `/expert` (tiến sĩ). Cùng một khu làm việc, 4 thẻ con giống ảnh thiết kế, cộng thẻ "Tiến sĩ" cho ADMIN. Trên `/admin` có một mục link "Chuyên môn" dẫn sang `/admin/expert`.

```
Đề bài game (X1) ──Gửi chốt G0──► Cổng duyệt (X2) G0 ✔ ─► G1 ─► G2 ─► G3 ─► G4 (ra mắt)
                                                               ▲       ▲
Game studio tự nộp: nộp → 4 cam kết → kiểm tra (E1–E3) ────────┘       │
Phiếu xác nhận (X3) ── đủ chữ ký → VERIFIED ──► điều kiện G3          │
Thử nghiệm mềm (X4) ── quyết định "Mở rộng" ──────────────────────────┘
Huy hiệu (X5) đọc phiếu VERIFIED mới nhất của game.
```

### 2.1 X1 · Đề bài game

- Danh sách đề bài (mã, tên, phiên bản, trạng thái). Nút "Đề bài mới" (F1 hoặc ADMIN).
- Mã đề bài do server cấp: `G9-DB-<năm>-<số thứ tự 3 chữ số>`, ví dụ `G9-DB-2027-004`.
- **Phiên bản**: nháp là `0.x` (mỗi lần lưu nháp tăng x), chốt G0 thành `1.0`, mỗi yêu cầu thay đổi được duyệt tăng thành `1.1`, `1.2`…
- Nội dung: tên game, người chơi chính, thiết bị tối thiểu, động từ chơi (chọn 1–3 trong Điều khiển, Sửa, Xây, Né, Ghép, Khám phá), độ dài vòng chơi (60–90 giây) và mô tả vòng chơi, studio được mời (tuỳ chọn), danh sách yêu cầu có mã.
- **Yêu cầu có mã**: `G9-GAME-001`, `G9-SAFE-001`, `G9-TECH-001`… Server tự đánh số theo nhóm; mã không bao giờ dùng lại (yêu cầu bỏ đi được đánh dấu "đã bỏ", không xoá). Mỗi yêu cầu có câu yêu cầu và người phụ trách (nhãn, ví dụ "TS. Tâm lý").
- **Điều kiện loại ngay**: 4 điều mặc định luôn có, không xoá được: (1) có yếu tố cờ bạc, đỏ đen, vòng quay hay hộp quà trả tiền; (2) chat mở với người lạ, hoặc SDK theo dõi khi chưa đồng ý; (3) chỉ chạy trên máy mạnh hoặc máy của người làm; (4) dùng hình, nhạc, nhân vật không có bản quyền. Tiến sĩ thêm tối đa 6 điều riêng.
- **Ngưỡng mở rộng sau thử nghiệm mềm** (mục 2.4): bốn ngưỡng cố định, hai ngưỡng quay lại ngày 1 và ngày 7 lấy từ mặc định hiện hành và chỉnh được trước khi chốt.
- Nút "Lưu nháp" và "Gửi chốt G0". Gửi chốt G0 = tiến sĩ F1 ký phía chuyên môn ở cổng G0; ADMIN bấm "Chốt G0" thì đề bài thành `LOCKED`, bản `1.0`.
- **Sau G0**: không ai sửa trực tiếp. Muốn đổi thì bấm "Xin thay đổi": ghi lý do và nội dung mới; ADMIN khác người xin duyệt. Duyệt xong server áp thay đổi, tăng phiên bản trong cùng một giao dịch. Database chặn mọi sửa đổi đề bài đã chốt mà không có yêu cầu thay đổi đang mở (mục 4.3).

### 2.2 X2 · Cổng duyệt G0–G4

| Cổng | Tên | Bằng chứng tối thiểu | Ai duyệt |
|---|---|---|---|
| G0 | Chốt đề bài | Đề bài đủ mục (1–3 động từ, vòng chơi 60–90 giây, ít nhất 1 yêu cầu) | Tiến sĩ F1 + ADMIN |
| G1 | Bản chơi được đầu tiên | Một vòng chơi trọn vẹn chạy trên **2 điện thoại thật khác nhau** (2 bằng chứng "thiết bị thật" đã đạt) | Tiến sĩ F1 + ADMIN (kỹ thuật) |
| G2 | Chốt vòng chơi | Ít nhất 1 bằng chứng đã đạt (đủ màn, độ khó, nội dung; qua 4 cam kết) | Tiến sĩ F1 + ADMIN (QA) |
| G3 | Sẵn sàng thử nghiệm mềm | Phiếu xác nhận X3 đã đạt cho game | Tiến sĩ F1 + ADMIN (phiếu đã có 1 hoặc 2 chữ ký) |
| G4 | Ra mắt | Quyết định thử nghiệm mềm mới nhất là "Mở rộng" | ADMIN + tiến sĩ F1 |

- Bằng chứng có loại: bản build, thiết bị thật, số đo, người chơi thử, tài liệu, **video, slide**. Video và slide chỉ để tham khảo, không bao giờ được tính.
- Mỗi bằng chứng có trạng thái: Chờ xem, Đạt, Cần xem.
- Cổng phải đạt theo thứ tự; cổng đã đạt thì khoá, không quay lại.
- **Luật dừng G1**: G1 "Cần sửa" bắt buộc chọn một trong hai: *sửa thiết kế* hoặc *đổi studio*. Trong lúc G1 đang "Cần sửa", yêu cầu thay đổi **không được thêm yêu cầu mới** (không mở thêm việc để bù).
- **Trả tiền theo cổng đạt**: mỗi cổng có phần trăm đợt thanh toán (mặc định G0 10%, G1 30%, G2 30%, G3 10%, G4 20%); đợt chỉ mở khi cổng đạt, ADMIN ghi "đã trả" sau khi chuyển khoản ngoài hệ thống. Game9K không xử lý tiền.
- **Game studio tự nộp** không qua đủ 5 cổng: đi luồng nộp hiện có (nộp → 4 cam kết → kiểm tra E1–E3). Khi lượt nộp đã `APPROVED` (có `gameSlug`), ADMIN mở "đường duyệt G3–G4" cho game đó; chỉ có G3 và G4, không có tiền theo cổng.

### 2.3 X3 · Phiếu xác nhận

- Tạo phiếu: chọn game (gợi ý trước các game trong 305 game tuyển chọn chưa có xác nhận, rồi game studio đang thử nghiệm mềm), nhập **số bản** (ví dụ `1.4.2`) và **mã bản** (mã băm hoặc mã commit của bản build), thiết bị đã thử.
- Chơi thử ngay trong phiếu (khung game nhúng, chỉ tải khi bấm "Chơi thử").
- **4 cam kết studio** (pháp lý, an toàn, công bằng, kỹ thuật): lấy sẵn kết quả kiểm tra E3 nếu game là game studio; tiến sĩ chấm lại Đạt/Không đạt.
- **Điều kiện loại ngay**: 4 điều mặc định + điều riêng của đề bài (nếu game đặt hàng). Đánh dấu điều nào game dính.
- **Thang trải nghiệm 8 mục**, mỗi mục 1–5:
  1. Hiểu cách chơi không cần đọc
  2. Thao tác làm thế giới thay đổi
  3. Phản hồi nhanh, không chờ
  4. Người chơi tự quyết
  5. Thua không nản, thử lại ngay
  6. Rõ, đẹp trên máy tầm trung
  7. Hợp lứa tuổi đã ghi
  8. Không mồi chài, không ép xem quảng cáo
- Số người chơi thử đã xem, ghi chú cho studio.
- **Game đạt khi**: cả 4 cam kết đạt, không dính điều kiện loại ngay nào, mọi mục ≥ 4, đã xem **ít nhất 5 người chơi thử**. Game đánh dấu **rủi ro cao** cần **2 tiến sĩ khác nhau** ký; game thường cần 1. Rủi ro cao khi: game nhắm trẻ dưới 13 tuổi, có nội dung người chơi tự tạo hoặc chơi cùng người khác, có mua trong game, hoặc tiến sĩ thấy cần.
- **Ký bằng mã email**: bấm "Ký xác nhận" → server kiểm phiếu đạt, gửi mã 6 số tới email tài khoản của tiến sĩ, hạn 10 phút, sai quá 5 lần thì mã hỏng → nhập mã → ghi chữ ký (ai, lúc nào, mã nào). Chỉ lưu SHA-256 của mã.
- Đủ chữ ký thì phiếu thành `VERIFIED`; phiếu `VERIFIED` cũ của cùng game thành `SUPERSEDED` trong cùng giao dịch.
- Phiếu đã có chữ ký thì không sửa nội dung được; "Cần sửa · gửi studio" xoá các chữ ký chưa đủ, chuyển `CHANGES` kèm ghi chú.
- **Game đổi bản thì xác nhận lại**: phiếu gắn với đúng một bản. ADMIN bấm "Bản mới, cần xác nhận lại" thì phiếu thành `SUPERSEDED` và huy hiệu tắt cho tới khi có phiếu mới.

### 2.4 X4 · Thử nghiệm mềm và quyết định

- Chọn game đang thử nghiệm mềm (game studio có kệ `TRIAL`, hoặc game của đề bài đã qua G3).
- Số liệu lấy từ thử nghiệm mềm đang chạy, **không thêm theo dõi mới**: hàm `app_private.expert_soft_launch_stats` đọc `PlayEvent`, `PlayerGameStat`, `PlayerGameDay` trong cửa sổ 14 ngày (giống bảng số liệu studio E2).

| Chỉ số | Ngưỡng mặc định | Nguồn |
|---|---|---|
| Không lỗi văng | ≥ 99% lượt chơi | **Nhập tay** từ báo cáo lỗi của studio (hệ thống chưa thu lỗi văng; không thêm theo dõi mới) |
| Tải xong | ≤ 5 giây (trung vị `GAME_LOAD`) | Tự động |
| Xong lượt đầu | ≥ 85% người mở game có ít nhất 1 lượt chơi | Tự động |
| Thích | ≥ 80% | **Nhập tay** (bấm thích, đánh giá từ studio hoặc khảo sát) |
| Quay lại ngày 1 | ≥ 12% mặc định, mỗi thể loại có ngưỡng riêng (chỉnh được; chủ dự án chốt 22/12/2026 theo luật 05) | Tự động |
| Quay lại ngày 7 | ≥ 4% mặc định, mỗi thể loại có ngưỡng riêng (chỉnh được) | Tự động |

- Ngưỡng lấy từ đề bài đã chốt ở G0 nếu game đặt hàng, không thì lấy mặc định hiện hành. Hai ngưỡng cuối là đề xuất, ADMIN chỉnh mặc định sau 2 tháng có dữ liệu.
- Mỗi dòng: đạt thì xanh, chưa đạt hoặc thiếu số thì đỏ.
- Ba quyết định: **Mở rộng**, **Sửa rồi thử lại**, **Dừng**; bắt buộc ghi lý do; ghi người quyết và lúc nào. Lưu ảnh chụp số liệu và ngưỡng lúc quyết.
- **"Mở rộng" chỉ bấm được khi mọi chỉ số đạt** (database cũng chặn). Không đạt thì ghi rõ phải sửa gì, không đẩy thêm người chơi.
- Việc đổi kệ thật (FEATURED/SHELF) vẫn làm ở tab "Duyệt game" như hiện nay; quyết định ở đây là căn cứ.

### 2.5 X5 · Huy hiệu "Tiến sĩ xác nhận"

- Trên trang chơi game, dưới khung game: khối xanh "Tiến sĩ đã xác nhận game này" kèm 3 dòng đã xác nhận (chơi mượt trên điện thoại tầm trung, hiểu cách chơi không cần đọc chữ, hợp lứa tuổi đã ghi và không có yếu tố cờ bạc), nhãn lĩnh vực của người ký, ngày, bản.
- Game chưa xác nhận: **hiện bình thường, không có khối nào**, không bị giấu hay xếp sau.
- Khi bấm toàn màn hình hay đang chơi: khung game phủ hết, không có huy hiệu hay chú thích chen vào.
- Dấu nhỏ góc trái trên thẻ game ở lưới: component `ExpertMark` có sẵn, PM gắn vào thẻ game (mục 9).
- Ưu tiên xác nhận 305 game tuyển chọn trước 31/3/2027: thẻ "Phiếu xác nhận" hiện "x/305 game tuyển chọn đã xác nhận" và danh sách game chưa có phiếu.

**Chỗ gắn huy hiệu.** Kế hoạch ghi `src/app/game/[slug]/**`, nhưng trang đó là trang thông tin game IGDB (không có nút Chơi ngay, không có game nào để xác nhận). Trang game của Game9K mà ảnh X5 vẽ (ảnh, Chơi ngay, mô tả, gợi ý) là `/play/[id]`, cũng là trang có ngân sách tải trong `tools/perf/budget.mjs`. Vì vậy huy hiệu gắn vào `src/app/play/[id]/page.tsx`, đúng 1 dòng import + 1 thẻ, không sửa gì khác. Nếu PM muốn thêm vào `/game/[slug]` thì cũng chỉ 1 import + 1 thẻ như vậy.

## 3. Hợp đồng xuất cho luồng khác

`src/lib/expert/verified.ts` (server, chỉ đọc, cache 10 phút bằng `cachedRead`, thẻ cache `expert-verified`, làm mới ngay khi có phiếu đạt hoặc bị thay):

```ts
isExpertVerified(gameSlug: string): Promise<boolean>   // có phiếu VERIFIED còn hiệu lực
expertVerifiedSlugs(): Promise<string[]>                // mọi game đang có phiếu VERIFIED, mới xác nhận trước
expertVerification(gameSlug: string): Promise<ExpertVerifiedView | null> // chi tiết cho huy hiệu
```

- Lỗi đọc database: trả `false` / `[]` / `null` (không giấu game nào, chỉ không có huy hiệu).
- S5 (trang chủ) dùng `expertVerifiedSlugs()` cho hàng "Mới ra mắt · Tiến sĩ xác nhận".
- Component dùng lại: `src/components/expert/expert-badge.tsx` (khối trên trang game, server), `src/components/expert/expert-mark.tsx` (dấu nhỏ trên thẻ game, không có JS phía trình duyệt).

## 4. Dữ liệu (migration `20261223090000_expert_verification`)

Bật RLS, không policy: chỉ server truy cập qua Prisma. Không thêm quan hệ Prisma vào model có sẵn (`User`, `CatalogGame`…), để không chạm file của luồng khác: các cột `…Id` trỏ tới `User` có khoá ngoại trong SQL nhưng trong Prisma là cột thường.

### 4.1 Bảng

| Bảng | Cột chính | Ghi chú |
|---|---|---|
| `Expert` | `userId` (PK), `field`, `tier` F1/F2, `invitedById`, `invitedAt`, `revokedAt`, `revokedById` | Còn hiệu lực khi `revokedAt` trống |
| `ExpertBrief` | `code` (duy nhất, `G9-DB-YYYY-NNN`), `title`, `major`.`minor`, `status` DRAFT/LOCKED/CANCELLED, `audience`, `minDevice`, `verbs[]`, `loopSeconds`, `loopText`, `extraKills[]`, `d1Pct`, `d7Pct`, `studioId`, `gameSlug`, `authorId`, `lockedAt` | Đề bài |
| `ExpertRequirement` | `briefId`, `code` (`G9-(GAME|SAFE|TECH)-NNN`, duy nhất trong đề bài), `text`, `owner`, `sinceMinor`, `retiredAt` | Không xoá, chỉ bỏ |
| `ExpertChangeRequest` | `briefId`, `reason`, `patch` (JSON), `status` PENDING/APPROVED/REJECTED, `requestedById`, `decidedById`, `toMinor`, `appliedAt` | Người duyệt khác người xin |
| `ExpertGate` | `briefId` hoặc `gameSlug`, `gate` G0–G4, `status` PENDING/PASSED/CHANGES, `stopAction`, `note`, `expertById`, `adminById`, `passedAt`, `payoutPct`, `paidAt` | Một dòng mỗi cổng mỗi game |
| `ExpertGateEvidence` | `gateId`, `kind`, `title`, `detail`, `url`, `device`, `status` PENDING/OK/REVIEW, `addedById` | Video, slide không tính |
| `ExpertVerification` | `gameSlug`, `briefId`, `buildVersion`, `buildHash`, `devices`, `riskHigh`, `playtesters`, `commitments` (JSON 4 cam kết), `killHits[]`, `scores` (JSON 8 mục), `note`, `status` DRAFT/CHANGES/VERIFIED/SUPERSEDED, `createdById`, `verifiedAt` | Phiếu |
| `ExpertSignCode` | `verificationId` hoặc `knowledgeCheckId` (tài liệu 76), `userId`, `codeHash` (SHA-256), `expiresAt` (≤ 10 phút), `attempts` (≤ 5), `usedAt` | Mã ký email |
| `ExpertSignature` | `verificationId` + `expertId` (PK), `codeId` (duy nhất), `signedAt` | Ai ký, lúc nào, bằng mã nào |
| `ExpertSoftLaunchDecision` | `gameSlug`, `briefId`, `decision` EXPAND/FIX_RETRY/STOP, `reason`, `metrics` (JSON), `thresholds` (JSON), `fromDay`, `toDay`, `decidedById`, `decidedAt` | Quyết định X4 |
| `ExpertLaunchDefaults` | `id = 1`, `d1Pct`, `d7Pct`, `updatedById`, `updatedAt` | Hai ngưỡng chỉnh được |

Hàm `app_private.expert_soft_launch_stats(slug, from, to)` và `app_private.expert_metrics_pass(metrics, thresholds)`.

### 4.2 Ràng buộc chính (database kiểm, có test PGlite `tools/db-test/s4_expert.test.sql`)

1. Mã đề bài, mã yêu cầu đúng mẫu; vòng chơi 60–90 giây; 1–3 động từ trong danh sách.
2. **Đề bài đã chốt không sửa được** ngoài yêu cầu thay đổi đã duyệt đang mở (trigger trên `ExpertBrief` và `ExpertRequirement`); yêu cầu không bao giờ bị xoá khi đề bài đã chốt; đề bài chỉ chốt được khi đủ nội dung; nháp không có yêu cầu thay đổi.
3. Yêu cầu thay đổi: người duyệt khác người xin; mỗi đề bài chỉ một yêu cầu đang mở.
4. Cổng: đạt theo thứ tự; đạt cần một tiến sĩ còn hiệu lực + một ADMIN; G1 đạt cần 2 thiết bị thật khác nhau đã đạt; G1, G2 cần bằng chứng tính được (không phải video, slide); G1 "Cần sửa" phải ghi luật dừng; G3 cần phiếu VERIFIED của game; G4 cần quyết định mới nhất là EXPAND; cổng đã đạt không đổi; game tự nộp chỉ có G3, G4 và G3 cần lượt nộp APPROVED; chỉ ghi "đã trả" khi cổng đạt.
5. Phiếu: chữ ký chỉ khi phiếu đạt đủ điều kiện; người ký là tiến sĩ còn hiệu lực và chính là chủ mã; mã còn hạn, chưa dùng; `VERIFIED` cần đủ chữ ký (**rủi ro cao cần 2**); mỗi game tối đa một phiếu `VERIFIED`; phiếu có chữ ký không sửa nội dung được.
6. Quyết định `EXPAND` chỉ khi mọi chỉ số đạt ngưỡng; lý do bắt buộc.

### 4.3 Cách áp yêu cầu thay đổi (một giao dịch)

1. `ExpertChangeRequest` → `APPROVED`, `toMinor = minor + 1`, `appliedAt` trống (cửa sổ mở).
2. Cập nhật `ExpertBrief` (trigger kiểm cửa sổ mở và `minor` mới = `toMinor`).
3. Thêm hoặc bỏ yêu cầu (trigger kiểm cửa sổ mở).
4. Ghi `appliedAt` (đóng cửa sổ).

## 5. API

Mọi route dưới `/api/admin/expert/**`, trả JSON `{ error: <mã> }` khi lỗi. Quyền ghi theo mục 1.

| Phương thức, đường dẫn | Việc | Ai |
|---|---|---|
| `GET /api/admin/expert` | Tổng quan: người xem, danh sách tiến sĩ (ADMIN), đề bài, phiếu, tiến độ 305 game, mặc định ngưỡng | Tiến sĩ, ADMIN |
| `POST /api/admin/expert/experts` | `{action: invite, email, field, tier}`, `{action: revoke|restore, userId}` | ADMIN |
| `POST /api/admin/expert/briefs` | Tạo đề bài nháp (cấp mã, tạo 5 cổng) | F1, ADMIN |
| `GET /api/admin/expert/briefs/[id]` | Đề bài + yêu cầu + yêu cầu thay đổi + cổng + bằng chứng | Tiến sĩ, ADMIN |
| `PATCH /api/admin/expert/briefs/[id]` | Lưu nháp (bản 0.x tăng) | F1 tác giả, ADMIN |
| `POST /api/admin/expert/briefs/[id]` | `{action: submit}` (F1 ký G0), `{action: lock}` (ADMIN chốt G0), `{action: change, reason, patch}`, `{action: decide, changeId, approve}` (ADMIN) | Như cột trái |
| `POST /api/admin/expert/gates` | `{gameSlug}`: mở đường G3–G4 cho game studio đã duyệt | ADMIN |
| `GET /api/admin/expert/gates?slug=` | Đường cổng của game tự nộp | Tiến sĩ, ADMIN |
| `POST /api/admin/expert/gates/[id]` | `{action: evidence|mark|approve|changes|paid}` | Như bảng X2 |
| `GET/POST /api/admin/expert/verifications` | Danh sách / tạo phiếu | Tiến sĩ (tạo), ADMIN (xem) |
| `GET/PATCH /api/admin/expert/verifications/[id]` | Xem / chấm phiếu | Tiến sĩ |
| `POST /api/admin/expert/verifications/[id]` | `{action: code}` gửi mã, `{action: sign, code}`, `{action: changes, note}`, `{action: newBuild}` (ADMIN) | Tiến sĩ / ADMIN |
| `GET /api/admin/expert/soft-launch?slug=` | Danh sách game đang thử nghiệm mềm / bảng số liệu một game | ADMIN, F1 |
| `POST /api/admin/expert/soft-launch` | `{slug, decision, reason, manual: {crashFreePct, likePct}}` | ADMIN |
| `PATCH /api/admin/expert/soft-launch` | `{d1Pct, d7Pct}` mặc định | ADMIN |

Mã lỗi: `unauthorized`, `forbidden`, `not_found`, `invalid`, `locked` (đề bài đã chốt), `order` (cổng trước chưa đạt), `evidence` (thiếu bằng chứng), `devices` (G1 thiếu 2 điện thoại thật), `stop_rule` (G1 cần chọn luật dừng, hoặc thêm việc khi G1 đang cần sửa), `not_ready` (phiếu chưa đạt điều kiện ký), `signed` (đã ký), `code` (mã sai hoặc hết hạn), `mail` (không gửi được mã), `conflict` (xung đột lợi ích), `thresholds` (Mở rộng khi chưa đạt), `same_person` (tự duyệt yêu cầu của mình), `open_change` (đã có yêu cầu đang mở), `build_needed` và `build_changed` (tài liệu 76).

## 6. Gửi mã ký qua email

- Môi trường hiện chưa có máy gửi mail chạy được (NextAuth khai Nodemailer nhưng gói `nodemailer` chưa cài). Vì vậy `src/lib/expert/mailer.ts` là hàm gửi **thay được**:
  - Có `RESEND_API_KEY` và `EXPERT_MAIL_FROM`: gửi qua API HTTP của Resend (không thêm gói mới).
  - Không có, và không phải production: in mã ra log server để thử trên máy.
  - Không có, ở production: trả lỗi `mail`, không ký được (không bao giờ hiện mã trên giao diện).
  - Test dùng bản giả qua `setExpertMailer()`.
- Nội dung thư: mã 6 số, tên game, số bản, hạn 10 phút. Không chứa link đăng nhập.

## 7. Ca lỗi

| Ca | Xử lý |
|---|---|
| Tiến sĩ bị thu hồi giữa chừng | Không ký được nữa (database chặn); chữ ký cũ giữ nguyên, phiếu đã VERIFIED vẫn hiệu lực |
| Hai người cùng sửa nháp | Ghi đè theo lần lưu sau; phiên bản nháp tăng mỗi lần |
| Mã ký hết hạn, sai 5 lần | Lỗi `code`; bấm "Gửi lại mã" để có mã mới (mã cũ hết hiệu lực) |
| Xin mã quá 5 lần trong 1 giờ | Lỗi `invalid` (chống spam email) |
| Game đổi bản | ADMIN bấm "Bản mới": phiếu SUPERSEDED, huy hiệu tắt; tạo phiếu mới |
| Số liệu thử nghiệm mềm chưa đủ (dưới 30 người chơi) | Chỉ số hiện "chưa đủ dữ liệu" (đỏ), không Mở rộng được |
| Database lỗi khi đọc huy hiệu | Trang game hiện bình thường, không có huy hiệu |
| Game đã gỡ khỏi kệ | Huy hiệu không ảnh hưởng: trang game ẩn theo luật cũ |

## 8. Kiểm tra

- `tools/db-test/s4_expert.test.sql`: các ràng buộc ở mục 4.2.
- `tests/player/s4-expert.test.ts`: luật thuần (`src/lib/expert/rules.ts`): đánh số mã, phiên bản, điều kiện đạt phiếu, số chữ ký, so ngưỡng, luật cổng, hàm gửi mail giả, huy hiệu không vào khung chơi.

### 8.1 Đã chạy (16/12/2026)

| Lệnh | Kết quả |
|---|---|
| `npx prisma generate` | OK |
| `npx tsc --noEmit` | OK |
| `npm run lint` | Không lỗi, không cảnh báo |
| `npm run test:db` | 54 migration, mọi file test đạt (có `s4_expert.test.sql`) |
| `npm run test:player` | Đạt hết (có `s4-expert.test.ts`, 10 test) |
| `npm run build` | OK (lỗi `DATABASE_URL` trong log là bình thường) |
| `npm run perf:budget` | Đạt; `/play/[id]` 219,0/235 kB |
| `npm run test:mobile` | 60/60 |

Màn hình X1–X4 và huy hiệu X5 đã chụp trên điện thoại 390×844 và desktop 1280×900 bằng một trang xem trước tạm (dữ liệu giả qua Playwright, không commit, vì trang thật cần đăng nhập và database): không lỗi JavaScript, không tràn ngang.

**Ngân sách tải:** khoá dịch tiếng Việt nằm sẵn trong mọi trang, nên 246 khoá `xp.*` của S4 thêm khoảng 4,8 kB gzip vào mọi trang (phần lớn là chữ của trang quản trị). Nếu các luồng khác cũng thêm nhiều khoá và trang chạm ngân sách, PM có thể tách khoá chỉ dùng ở trang quản trị ra một gói riêng tải khi mở `/admin`.

## 9. Việc cần PM nối

1. **Thẻ game trên lưới** (`src/components/...` thẻ game của kệ, không thuộc S4): thêm `<ExpertMark />` ở góc trái trên khi `slug` nằm trong `expertVerifiedSlugs()`. Trang/kệ là server thì truyền tập slug xuống; component không có JS phía trình duyệt.
2. **Trang studio** (`src/app/studio/**`, không thuộc S4):
   - Hiện đề bài được mời đọc (đọc `ExpertBrief` có `studioId` của studio, trạng thái LOCKED) để studio báo giá.
   - Hiện quyết định thử nghiệm mềm mới nhất và lý do cho game của studio: dùng `latestSoftLaunchDecision(slug)` trong `src/lib/expert/soft-launch.ts` (cùng bảng chỉ số với X4).
   - Hiện ghi chú "Cần sửa" của phiếu xác nhận (`ExpertVerification.note`, status CHANGES).
3. **S5 trang chủ**: hàng "Mới ra mắt · Tiến sĩ xác nhận" dùng `expertVerifiedSlugs()`.
4. **Trang `/parents`**: thay câu "chưa ai chơi hết từng game" (tài liệu 09) bằng số game đã có tiến sĩ xác nhận khi đã đủ nhiều.
5. **Biến môi trường** (chủ dự án đặt trên Vercel): `RESEND_API_KEY`, `EXPERT_MAIL_FROM` để gửi mã ký. Chưa đặt thì tiến sĩ không ký được ở production.
6. Áp migration `20261223090000_expert_verification` lên Supabase ở đợt cuối, ghi `_prisma_migrations` kèm SHA-256.
7. Nếu muốn huy hiệu cả trên `/game/[slug]` (trang IGDB): 1 import + `<ExpertBadge gameSlug=... />`.
8. Kế hoạch ghi "thêm 1 tab vào `src/app/admin/page.tsx`", còn phiếu giao việc ghi `admin-dashboard.tsx`: S4 thêm đúng một mục link "Chuyên môn" vào thanh tab trong `src/components/admin/admin-dashboard.tsx` (dẫn sang `/admin/expert`), không sửa `src/app/admin/page.tsx`.

## 10. Quyết định đã chọn khi chưa rõ (không hỏi lại chủ dự án)

- **Huy hiệu ở `/play/[id]`** thay vì `/game/[slug]`: lý do ở mục 2.5.
- **Gửi mã qua API HTTP thay cho Nodemailer**: gói chưa cài, thêm gói mới làm nặng bản build; hàm gửi thay được.
- **Lỗi văng và tỉ lệ thích nhập tay**: hệ thống chưa thu hai số này và đặc tả cấm thêm theo dõi mới.
- **Mỗi cổng đều cần một tiến sĩ và một ADMIN** (ảnh X2 ghi "TS. F1 + QA", "ADMIN + TS. F1"…): QA và kỹ thuật của Game9K là ADMIN.
- **ADMIN không ký phiếu xác nhận**: phiếu là chữ ký chuyên môn; ADMIN chỉ đánh dấu "bản mới".
- **Phần trăm tiền theo cổng mặc định** 10/30/30/10/20, sửa được khi đề bài còn nháp (chưa làm giao diện sửa, dùng mặc định).
