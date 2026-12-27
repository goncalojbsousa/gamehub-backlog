# 145 · Ngọc Lục Giác (g9k-hex-gems)

Xếp khối ngọc lên bảng tổ ong, lấp kín một đường theo ba hướng để xoá. Mười chặng.
Chủ dự án chọn làm ngày 27/12/2026 ("Hexa Clear").

## Vì sao làm game này

**Số liệu của Game9K** (đọc từ database ngày 26/12/2026): 358 người chơi, 192 game có số liệu.
Đông người nhất: Xe ủi tuyết 47, 2048 45, Tính nhẩm 21, Đấu pháo tuyết 15, Heart beat 14.
Game giải đố có điểm (2048, Tính nhẩm) đứng trong nhóm đầu. Số mẫu còn nhỏ.

**Số liệu ngành:** trên YouTube Playables, Brain & Puzzle chiếm 23,6% lượt chơi, cao nhất
([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba).

**Khoảng trống kho:** kho đã có game cùng kiểu của nhà phát hành, gần nhất là "1010 Hex" và nhóm
game 1010. Các bản đó không báo điểm về Game9K nên không có kỷ lục hay Thách bạn. Khoảng trống
chỉ là bản **có điểm, có chặng, lưu tiến độ, đủ 12 ngôn ngữ**, không phải một thể loại mới.

**Điểm đèn xanh:** G = 0,40·75 + 0,25·45 + 0,20·90 + 0,15·85 = **72** (ngưỡng 70).
Lần lọc đầu chấm khoảng trống 80 (G = 81) khi chưa rà kho; con số đó sai, đã sửa.

## Nguồn và giấy phép

Chuyển từ mẫu `templates/games/hexa-clear-puzzle` của [nexu-io/opengame](https://github.com/nexu-io/opengame)
(repo Apache-2.0; `provenance.json` ghi các tệp mã của mẫu là MIT). Ghi công và giấy phép ở
`public/g/hex-gems/licenses.txt`. Lấy: luật bảng, mười chặng, cách vẽ viên ngọc.
Không lấy: ảnh nền, ảnh bìa, bộ nối SDK của OpenGame.

## Đã đổi so với mẫu

- Tên "Ngọc Lục Giác", đường dẫn `/g/hex-gems/`.
- 12 ngôn ngữ (mẫu chỉ có tiếng Anh).
- Âm thanh và nút tắt dùng `fx.js` chung.
- Báo lượt và điểm qua `g9k.js`; lưu chặng đã qua, kỷ lục và ván dở bằng `G9K.load`/`G9K.save`.
- Chặng mở dần (mẫu cho chọn tự do).
- Bố cục tự tính theo màn: dọc thì khay ở dưới, ngang thì khay bên phải.
- Kéo khối thì khối nằm trên ngón tay; chạm một ô thì khối tự chọn vị trí phủ ô đó.

## Điểm

10 điểm mỗi viên đặt, cộng (100 mỗi đường + 12 mỗi viên xoá) nhân số lượt liền có xoá.
Một lượt chơi là một lần chơi một chặng. Cao hơn là tốt hơn. Rời giữa chừng không tính điểm.

## Đã kiểm

- Máy giải (tìm kiếm theo chùm) thắng được cả 10 chặng, từ 3 đến 28 nước.
- Chụp và thử ở 390x844, 320x568, 844x390, 1440x900.

## Chưa kiểm

- Chưa đặt ảnh cạnh game cùng thể loại trên Poki/CrazyGames.
- Chưa thử trên điện thoại thật, chưa thử WebKit ở máy (CI chạy).
- Độ khó chưa đo với người chơi thật.
- Migration GameCuration chưa áp lên Supabase (chờ duyệt).
