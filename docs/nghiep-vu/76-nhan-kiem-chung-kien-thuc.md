# 76. Nhãn "Đã kiểm chứng kiến thức"

Ngày: 22/12/2026. Làm theo luật P7 chủ dự án duyệt cùng ngày ([PR #287](https://github.com/xuankhanh1612/gamehub-backlog/pull/287)): ngoài phiếu xác nhận game, tiến sĩ đối chiếu từng câu kiến thức trong game với nguồn chuẩn; game đạt thì trang game có nhãn. Dùng lại khu tiến sĩ của [tài liệu 17](17-tien-si-xac-nhan-game.md).

## 1. Ai được trao nhãn

**Chỉ tiến sĩ thật mới trao được nhãn**, bằng chữ ký của chính mình. Bản rà soát do AI làm (như 74b, bản kiểm chứng Giọt Nước Ao) chỉ là tài liệu chuẩn bị giúp tiến sĩ xem nhanh hơn; nó **không bao giờ tự trao nhãn**, dù ghi "Đúng" bao nhiêu câu.

| Vai | Được làm |
|---|---|
| Tiến sĩ F1 hoặc F2, còn hiệu lực, không thuộc studio của game | Mở phiếu, ghi, ký |
| ADMIN | Xem mọi phiếu; báo "Bản mới, cần xác nhận lại" cho game ở trang ngoài. **Không ký được** (trừ khi chính họ cũng là tiến sĩ) |
| Người chơi | Thấy nhãn và danh sách nguồn |

Những lớp chặn:

1. API không nhận người ký, trạng thái hay ngày ký từ ngoài; người ký luôn là người đang đăng nhập.
2. Ký cần mã 6 số gửi tới email của chính tiến sĩ, và phải đánh dấu "Tôi đã tự đối chiếu từng câu với nguồn".
3. Database kiểm lại: phiếu do tiến sĩ còn hiệu lực mở, tiến sĩ còn hiệu lực ký, mã của đúng người, đúng phiếu, dùng đúng hạn. Kể cả code sai thì database vẫn từ chối.
4. Test chặn: `tests/player/knowledge-fact-check.test.ts` quét cả repo, chỉ cho phép một chỗ ký; `tools/db-test/knowledge_fact_check.test.sql` thử ký bằng admin, người ngoài, tiến sĩ đã thu hồi, không có mã, mã của người khác.

Lớp chặn không biết được tiến sĩ có thật sự đọc từng câu hay không. Phần đó dựa vào lời xác nhận khi ký và việc chủ dự án mời đúng người.

## 2. Luồng

```
/expert → thẻ "Kiểm chứng kiến thức" → chọn game → phiếu tự gắn bản đang chạy
  → ghi số câu, nguồn, ghi chú, kết luận → Lưu
  → xác nhận đã tự đối chiếu → nhận mã qua email → Ký
      PASS        → nhãn hiện trên trang game
      FAIL        → không có nhãn; phiếu PASS cũ (nếu có) bị thay, nhãn tắt
      NOT_NEEDED  → không có nhãn (game không có câu kiến thức nào)
```

- Bốn số đếm theo mẫu 74b: **Đúng**, **Nên nói rõ hơn**, **Sai**, **Chưa có nguồn**. Tổng là "số câu đã đối chiếu", máy tự cộng.
- Nguồn: mỗi dòng một nguồn, `Tên | https://…`; dán được cả dạng `[Tên](https://…)` từ tài liệu. Tối đa 60, chỉ nhận link https.
- Kết luận dùng cùng bộ giá trị với hội làm game (`FACT_CHECKS`): `PENDING`, `PASS`, `FAIL`, `NOT_NEEDED`. Kết quả ở hội làm game **không** tự thành nhãn: ở đó giám khảo xem bài dự thi, không có chữ ký cho một bản build.

| Kết luận | Điều kiện để ký |
|---|---|
| PASS | 0 câu Sai, ít nhất 1 câu, ít nhất 1 nguồn |
| FAIL | Ghi chú ít nhất 10 chữ cái |
| NOT_NEEDED | Mọi số đếm bằng 0 |

Còn câu "Chưa có nguồn" thì vẫn PASS được (đúng yêu cầu: chỉ câu Sai mới chặn), nhưng số đó hiện công khai trong phần mở ra.

**Chữ ký.** Dùng lại mã 6 số của phiếu xác nhận (hạn 10 phút, sai tối đa 5 lần, 5 mã một giờ, chỉ lưu SHA-256). Phiếu này cần **một** chữ ký, không cần hai như game rủi ro cao, vì nó chỉ nói về kiến thức; mức an toàn của game vẫn do phiếu xác nhận quyết. Mã của loại phiếu này không ký được loại kia.

## 3. Điều kiện hiện nhãn

Một hàm duy nhất, `showsLabel` trong `src/lib/expert/knowledge-rules.ts`: đã ký, có người ký, PASS, 0 câu Sai, **đúng bản build đang chạy**. Thiếu một điều thì không có nhãn; trang game vẫn như cũ, không có chữ "chưa kiểm".

- Nhãn nằm cạnh khối "Tiến sĩ đã xác nhận game này", dưới khung game. Khi chơi toàn màn hình chỉ có game.
- Nhãn đóng sẵn, bấm mới mở: số câu đã kiểm, ba số đếm, lĩnh vực của tiến sĩ, ngày, số bản, danh sách nguồn. Không tên thật, không email, không ghi chú nội bộ. Không chấm đỏ, không đếm ngược.
- Hai nhãn độc lập: game có thể có một, cả hai hoặc không có nhãn nào.

## 4. "Bản đang chạy" là gì

| Loại game | Số bản và mã bản | Khi có bản mới |
|---|---|---|
| Game nhà làm (`public/g/`) | Máy tự tính từ nội dung file của game lúc build (`tools/catalog/own-game-builds.mjs`). Bộ dùng chung (`g9k.js`, `shell.js`, `vendor/`…) và ảnh bìa không tính | File game đổi thì nhãn tự tắt ở lần triển khai đó |
| Game studio | Bản `LIVE` trong `GameBuild` | Bản khác lên kệ thì nhãn tự tắt; quay về đúng bản đã ký thì nhãn hiện lại |
| Game ở trang ngoài | Tiến sĩ tự ghi, như phiếu xác nhận | Game9K không nhìn thấy bản mới, ADMIN bấm "Bản mới, cần xác nhận lại" |

Với game nhà làm, sửa bất kỳ file nào của game, kể cả chỉ sửa màu, cũng tắt nhãn. Cố ý chọn vậy: máy không phân biệt được sửa màu với sửa câu chữ, và nhãn sai thì hại hơn nhãn vắng. Nên ký sau khi game đã chốt bản.

Phiếu đã ký nhưng game đã đổi bản hiện "Bản mới, chờ kiểm lại" ở khu tiến sĩ. Phiếu nháp của bản cũ không ký được, phải mở phiếu mới.

## 5. Lọc ở `/games`

`/games?shelf=fact-checked` liệt kê mọi game đang có nhãn, phiếu mới nhất trước, có đủ cách sắp xếp và phân trang như các danh sách khác. Nút lọc "Đã kiểm chứng kiến thức" trên các trang `/games` chỉ hiện khi có ít nhất một game có nhãn; chưa có game nào thì địa chỉ này chuyển về `/play`.

**Để PR sau:** lọc kết hợp với từng thể loại, dấu nhỏ trên thẻ game, và một kệ riêng ở trang chủ. Nên làm khi đã có vài game có nhãn; bây giờ kệ sẽ trống.

## 6. Dữ liệu (migration `20270122110000_knowledge_fact_check`)

- Bảng mới `ExpertKnowledgeCheck`: `gameSlug`, `buildVersion`, `buildHash`, `correctCount`, `clarifyCount`, `wrongCount`, `unsourcedCount`, `sources` (JSON `[{name, url}]`), `note`, `verdict`, `status` DRAFT/SIGNED/SUPERSEDED, `createdById`, `signedById`, `signCodeId`, `signedAt`, `supersededAt`.
- `ExpertSignCode`: `verificationId` được để trống, thêm `knowledgeCheckId`; luôn trỏ tới đúng một phiếu.
- Hai hàm canh cũ `expert_code_guard` và `expert_signature_guard` viết lại để mã của phiếu kiến thức không lọt sang phiếu xác nhận.
- Hàm mới `app_private.knowledge_sources_ok`, `app_private.knowledge_check_guard`, `search_path` rỗng. RLS bật, không policy; index cho mọi khoá ngoại.
- Mỗi game tối đa một phiếu đã ký còn hiệu lực. Phiếu đã ký không sửa, không xoá.
- Migration không thêm phiếu nào: sau khi áp, chưa game nào có nhãn.

**Thứ tự khi phát hành:** áp migration trước khi triển khai code. Nếu code lên trước, nhãn không hiện (đọc lỗi thì coi như không có), nhưng xin mã ký của **cả phiếu xác nhận cũ** sẽ lỗi vì thiếu cột `knowledgeCheckId`.

## 7. API

| Phương thức, đường dẫn | Việc | Ai |
|---|---|---|
| `GET /api/admin/expert/knowledge-checks` | 60 phiếu mới nhất, danh sách game nhà làm để gợi ý | Tiến sĩ, ADMIN |
| `POST /api/admin/expert/knowledge-checks` | `{gameSlug}`; game ở trang ngoài thêm `buildVersion`, `buildHash` | Tiến sĩ |
| `PATCH /api/admin/expert/knowledge-checks/[id]` | Sửa phiếu nháp | Tiến sĩ |
| `POST /api/admin/expert/knowledge-checks/[id]` | `{action: code}`, `{action: sign, code, attest: true}` (tiến sĩ), `{action: newBuild}` (ADMIN) | Như cột trái |

Hai mã lỗi mới: `build_needed` (game ở trang ngoài chưa ghi số bản), `build_changed` (game đã đổi bản).

Hợp đồng đọc cho nơi khác: `knowledgeCheckedSlugs()` và `knowledgeChecked(slug)` trong `src/lib/expert/knowledge-checked.ts`, lưu đệm 10 phút, làm mới khi có chữ ký hoặc khi bản studio mới lên kệ.

## 8. Trước khi tiến sĩ ký được trên trang thật

Cần đặt `RESEND_API_KEY` và `EXPERT_MAIL_FROM` trên Vercel như tài liệu 17 mục 9. Chưa đặt thì không gửi được mã, không ai ký được.

Ảnh màn hình: [`docs/design/screens/knowledge-fact-check/`](../design/screens/knowledge-fact-check/).
