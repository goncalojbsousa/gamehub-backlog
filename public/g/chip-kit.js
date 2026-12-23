/**
 * Bộ khung Chip dùng chung cho game Game9K tự làm (docs/nghiep-vu/43-bo-khung-chip.md).
 * Lúc chơi chỉ thấy game: Chip chỉ ở màn chờ, một bong bóng gợi ý nhỏ ở góc trong
 * 10 giây đầu của vài lượt đầu, và trong màn kết thúc sẵn có của game.
 *
 * shell.js tải tệp này sau khung hình đầu tiên. Không gọi mạng, không âm thanh, không
 * gửi gì về đâu; chỉ nhớ vài con số trên máy (localStorage, khoá bắt đầu bằng g9kc_).
 *
 *   G9KChip.loading(el)                 Chip vẫy tay ở đầu màn chờ el
 *   G9KChip.hint(text, { at, lift })    bong bóng ở góc (at: 'bottom' mặc định | 'top'; lift: chừa px),
 *                                       tự ẩn sau 10 giây, chạm là tắt, mỗi game 3 lượt đầu
 *   G9KChip.result({ el, score, best, isRecord, won, lower, key, format, say })
 *                                       Chip và một câu trong màn kết thúc el, trước nút chơi lại.
 *                                       best/isRecord bỏ trống thì tự so với kỷ lục trên máy này
 *                                       (lower: điểm càng nhỏ càng tốt, key: tách kỷ lục theo mức).
 *                                       say(r): game tự có chữ đủ 12 ngôn ngữ thì tự nói câu của Chip
 *                                       (r: score, has, best, isRecord, won, plays, rest).
 *   G9KChip.hide()                      tắt bong bóng gợi ý
 *   G9KChip.draw(el, pose)              chỉ vẽ hình Chip vào el (chip-coach.js)
 *
 * Hình lấy từ bản vẽ chuẩn qua tools/brand/chip-fox/kit.cjs: không sửa tay khối ART.
 */
(function () {
    'use strict';
    if (window.G9KChip) return;

    /* ART:BEGIN · viết bởi tools/brand/chip-fox/kit.cjs từ docs/brand/chip-fox/, đừng sửa tay */
    var ART = {
        "wave": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"6 0 196 206\" focusable=\"false\"><path d=\"M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z\" fill=\"#FFF7ED\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M74 144L66 172\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M74 144L66 172\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"66\" cy=\"172\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M88 170L86 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M88 170L86 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"86\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M112 170L114 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M112 170L114 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"114\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"156\" rx=\"34\" ry=\"30\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"162\" rx=\"20\" ry=\"21\" fill=\"#FFF7ED\"/><path d=\"M124 130L138 166L124 170L114 136Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M58 120Q100 140 142 120L144 133Q100 154 56 133Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M80 128.5Q82.1 133.9 87.5 136Q82.1 138.1 80 143.5Q77.9 138.1 72.5 136Q77.9 133.9 80 128.5Z\" fill=\"#FBBF24\" stroke=\"#1E1B4B\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M50.0 70.0Q46.0 40.0 42.0 10.0Q67.3 27.6 88.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54.5 60.8Q52.8 45.1 51.0 29.3Q63.2 37.4 75.4 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M44.9 31.6Q43.4 20.8 42.0 10.0Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M150.0 70.0Q154.0 40.0 158.0 10.0Q132.7 27.6 112.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M145.5 60.8Q147.3 45.1 149.0 29.3Q136.8 37.4 124.6 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M155.1 31.6Q156.6 20.8 158.0 10.0Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"#F97316\"/><path d=\"M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z\" fill=\"#FFF7ED\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"none\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"80\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(-14 80 62)\"/><ellipse cx=\"120\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(14 120 62)\"/><path d=\"M69 86 Q78 73 87 86\" stroke=\"#1E1B4B\" stroke-width=\"4.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M113 86 Q122 73 131 86\" stroke=\"#1E1B4B\" stroke-width=\"4.6\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"60\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><ellipse cx=\"140\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><path d=\"M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z\" fill=\"#1E1B4B\"/><path d=\"M91 107 Q100 120 109 107Z\" fill=\"#FB7185\" stroke=\"#1E1B4B\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M128 140Q152 134 166 104\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M128 140Q152 134 166 104\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"166\" cy=\"104\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g stroke=\"#FBBF24\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M178 86q6 6 6 14\"/><path d=\"M184 76q10 9 10 24\"/></g></svg>",
        "cheer": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"6 0 196 206\" focusable=\"false\"><path d=\"M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z\" fill=\"#FFF7ED\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M72 140Q48 132 34 102\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M72 140Q48 132 34 102\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"34\" cy=\"102\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M88 170L78 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M88 170L78 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"78\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M112 170L122 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M112 170L122 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"122\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"156\" rx=\"34\" ry=\"30\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"162\" rx=\"20\" ry=\"21\" fill=\"#FFF7ED\"/><path d=\"M124 130L138 166L124 170L114 136Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M58 120Q100 140 142 120L144 133Q100 154 56 133Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M80 128.5Q82.1 133.9 87.5 136Q82.1 138.1 80 143.5Q77.9 138.1 72.5 136Q77.9 133.9 80 128.5Z\" fill=\"#FBBF24\" stroke=\"#1E1B4B\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M50.0 70.0Q46.0 40.0 42.0 10.0Q67.3 27.6 88.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54.5 60.8Q52.8 45.1 51.0 29.3Q63.2 37.4 75.4 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M44.9 31.6Q43.4 20.8 42.0 10.0Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M150.0 70.0Q154.0 40.0 158.0 10.0Q132.7 27.6 112.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M145.5 60.8Q147.3 45.1 149.0 29.3Q136.8 37.4 124.6 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M155.1 31.6Q156.6 20.8 158.0 10.0Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"#F97316\"/><path d=\"M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z\" fill=\"#FFF7ED\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"none\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"80\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(-14 80 62)\"/><ellipse cx=\"120\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(14 120 62)\"/><ellipse cx=\"78\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M80.4 73.8Q81.57600000000001 76.824 84.60000000000001 78Q81.57600000000001 79.176 80.4 82.2Q79.224 79.176 76.2 78Q79.224 76.824 80.4 73.8Z\" fill=\"#FBBF24\"/><circle cx=\"74.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"122\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M124.4 73.8Q125.57600000000001 76.824 128.6 78Q125.57600000000001 79.176 124.4 82.2Q123.224 79.176 120.2 78Q123.224 76.824 124.4 73.8Z\" fill=\"#FBBF24\"/><circle cx=\"118.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><ellipse cx=\"140\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><path d=\"M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z\" fill=\"#1E1B4B\"/><path d=\"M91 107 Q100 120 109 107Z\" fill=\"#FB7185\" stroke=\"#1E1B4B\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M128 140Q152 132 166 102\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M128 140Q152 132 166 102\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"166\" cy=\"102\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 71Q26.52 77.48 33 80Q26.52 82.52 24 89Q21.48 82.52 15 80Q21.48 77.48 24 71Z\" fill=\"#FBBF24\"/><path d=\"M178 70Q180.24 75.76 186 78Q180.24 80.24 178 86Q175.76 80.24 170 78Q175.76 75.76 178 70Z\" fill=\"#FBBF24\"/><path d=\"M160 28Q161.68 32.32 166 34Q161.68 35.68 160 40Q158.32 35.68 154 34Q158.32 32.32 160 28Z\" fill=\"#FBBF24\"/></svg>",
        "think": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"6 0 196 206\" focusable=\"false\"><path d=\"M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z\" fill=\"#FFF7ED\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M74 144L66 172\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M74 144L66 172\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"66\" cy=\"172\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M88 170L86 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M88 170L86 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"86\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M112 170L114 190\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M112 170L114 190\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"114\" cy=\"190\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"156\" rx=\"34\" ry=\"30\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"162\" rx=\"20\" ry=\"21\" fill=\"#FFF7ED\"/><path d=\"M124 130L138 166L124 170L114 136Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M58 120Q100 140 142 120L144 133Q100 154 56 133Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M80 128.5Q82.1 133.9 87.5 136Q82.1 138.1 80 143.5Q77.9 138.1 72.5 136Q77.9 133.9 80 128.5Z\" fill=\"#FBBF24\" stroke=\"#1E1B4B\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M50.0 70.0Q46.0 40.0 42.0 10.0Q67.3 27.6 88.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54.5 60.8Q52.8 45.1 51.0 29.3Q63.2 37.4 75.4 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M44.9 31.6Q43.4 20.8 42.0 10.0Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M150.0 70.0Q154.0 40.0 158.0 10.0Q132.7 27.6 112.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M145.5 60.8Q147.3 45.1 149.0 29.3Q136.8 37.4 124.6 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M155.1 31.6Q156.6 20.8 158.0 10.0Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"#F97316\"/><path d=\"M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z\" fill=\"#FFF7ED\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"none\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"80\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(-14 80 62)\"/><ellipse cx=\"120\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(14 120 62)\"/><ellipse cx=\"78\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M81.2 72.3Q82.376 75.324 85.4 76.5Q82.376 77.676 81.2 80.7Q80.024 77.676 77 76.5Q80.024 75.324 81.2 72.3Z\" fill=\"#FBBF24\"/><circle cx=\"74.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"122\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M125.2 72.3Q126.376 75.324 129.4 76.5Q126.376 77.676 125.2 80.7Q124.024 77.676 121 76.5Q124.024 75.324 125.2 72.3Z\" fill=\"#FBBF24\"/><circle cx=\"118.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><ellipse cx=\"140\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><path d=\"M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z\" fill=\"#1E1B4B\"/><path d=\"M94 109 Q100 106 106 109\" stroke=\"#1E1B4B\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M126 144Q146 150 136 116\" stroke=\"#1E1B4B\" stroke-width=\"21.4\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M126 144Q146 150 136 116\" stroke=\"#F97316\" stroke-width=\"15\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"136\" cy=\"116\" r=\"8.6\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"160\" cy=\"58\" r=\"4\" fill=\"#2563EB\"/><circle cx=\"172\" cy=\"44\" r=\"6\" fill=\"#2563EB\"/><circle cx=\"186\" cy=\"26\" r=\"8\" fill=\"#2563EB\"/></svg>",
        "face": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"28 2 144 144\" focusable=\"false\"><path d=\"M58 120Q100 140 142 120L144 133Q100 154 56 133Z\" fill=\"#2563EB\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M80 128.5Q82.1 133.9 87.5 136Q82.1 138.1 80 143.5Q77.9 138.1 72.5 136Q77.9 133.9 80 128.5Z\" fill=\"#FBBF24\" stroke=\"#1E1B4B\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M50.0 70.0Q46.0 40.0 42.0 10.0Q67.3 27.6 88.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54.5 60.8Q52.8 45.1 51.0 29.3Q63.2 37.4 75.4 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M44.9 31.6Q43.4 20.8 42.0 10.0Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M150.0 70.0Q154.0 40.0 158.0 10.0Q132.7 27.6 112.0 42.0Z\" fill=\"#F97316\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M145.5 60.8Q147.3 45.1 149.0 29.3Q136.8 37.4 124.6 45.4Z\" fill=\"#FFF7ED\"/><path d=\"M155.1 31.6Q156.6 20.8 158.0 10.0Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z\" fill=\"#7C2D12\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"#F97316\"/><path d=\"M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z\" fill=\"#FFF7ED\"/><path d=\"M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z\" fill=\"none\" stroke=\"#1E1B4B\" stroke-width=\"3.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"80\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(-14 80 62)\"/><ellipse cx=\"120\" cy=\"62\" rx=\"6\" ry=\"3.6\" fill=\"#FFF7ED\" transform=\"rotate(14 120 62)\"/><ellipse cx=\"78\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M80.4 73.8Q81.57600000000001 76.824 84.60000000000001 78Q81.57600000000001 79.176 80.4 82.2Q79.224 79.176 76.2 78Q79.224 76.824 80.4 73.8Z\" fill=\"#FBBF24\"/><circle cx=\"74.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"122\" cy=\"82\" rx=\"9\" ry=\"11.5\" fill=\"#1E1B4B\"/><path d=\"M124.4 73.8Q125.57600000000001 76.824 128.6 78Q125.57600000000001 79.176 124.4 82.2Q123.224 79.176 120.2 78Q123.224 76.824 124.4 73.8Z\" fill=\"#FBBF24\"/><circle cx=\"118.5\" cy=\"87\" r=\"1.8\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><ellipse cx=\"140\" cy=\"100\" rx=\"7.5\" ry=\"4.5\" fill=\"#FB7185\" opacity=\"0.85\"/><path d=\"M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z\" fill=\"#1E1B4B\"/><path d=\"M91 105 Q95.5 111 100 105 Q104.5 111 109 105\" stroke=\"#1E1B4B\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"
    };
    /* ART:END */

    var HINT_MS = 10000;
    var HINT_ROUNDS = 3;
    var doc = document;
    var vi = !/^en/i.test(doc.documentElement.lang || '');
    function T(a, b) { return vi ? a : b; }
    var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var GAME = (location.pathname.split('/').pop() || 'game').replace(/\.html?$/, '') || 'game';

    function load(k) { try { return localStorage.getItem('g9kc_' + k); } catch (e) { return null; } }
    function save(k, v) { try { localStorage.setItem('g9kc_' + k, String(v)); } catch (e) { /* chế độ riêng tư */ } }
    /**
     * Trang game đổi tên sang tiếng Anh ngày 19/12/2026 (docs/nghiep-vu/46-duong-dan-tieng-anh.md).
     * Số đã nhớ (gợi ý đã xem, số ván, kỷ lục) được lưu theo tên trang, nên chép một lần từ tên cũ
     * sang tên mới; khoá cũ để nguyên, không ghi đè số đã có dưới tên mới.
     */
    var RENAMED = { caro: 'gomoku', 'co-vua-3d': 'chess-3d', 'co-vua-thang-dau': 'chess-ladder', 'gap-chuoi': 'chain-fold', 'o-an-quan': 'mandarin-square-capturing' };
    function moveRenamed() {
        for (var old in RENAMED) {
            if (RENAMED[old] !== GAME || load('moved_' + old) !== null) continue;
            try {
                var s = localStorage, keys = ['g9kc_hint_' + old, 'g9kc_plays_' + old, 'g9kc_best_' + old], i, n = Number(s.length) || 0;
                // Kỷ lục theo chế độ chơi có đuôi (best_<trang>_<chế độ>): đọc hết khoá nếu trình duyệt cho.
                for (i = 0; i < n && typeof s.key === 'function'; i++) if (keys.indexOf(s.key(i)) < 0) keys.push(s.key(i));
                for (i = 0; i < keys.length; i++) {
                    var m = /^g9kc_(hint|plays|best)_(.+)$/.exec(keys[i] || '');
                    if (!m || (m[2] !== old && (m[1] !== 'best' || m[2].indexOf(old + '_') !== 0))) continue;
                    var v = s.getItem(keys[i]);
                    var to = 'g9kc_' + m[1] + '_' + GAME + m[2].slice(old.length);
                    if (v !== null && s.getItem(to) === null) s.setItem(to, v);
                }
            } catch (e) { /* chế độ riêng tư: không có gì để chép */ }
            save('moved_' + old, 1);
        }
    }
    moveRenamed();

    function num(n) { return Number(n).toLocaleString(vi ? 'vi-VN' : 'en-US'); }

    var CSS =
        '.g9kc-pic{display:block;flex:none;line-height:0}.g9kc-pic svg{width:100%;height:100%;overflow:visible}' +
        // Vầng sáng sau lưng: viền tím than của Chip vẫn rõ trên nền tối của game.
        '.g9kc-halo{border-radius:50%;background:radial-gradient(closest-side,rgba(255,247,237,.95),rgba(255,247,237,.75) 72%,rgba(255,247,237,0))}' +
        '.g9kc-hello{width:92px;height:92px;padding:6px;transform-origin:50% 90%}' +
        '.g9kc-hello.g9kc-in{animation:g9kc-sway 1.1s ease-in-out 3}' +
        '.g9kc-result{display:flex;align-items:center;gap:10px;max-width:min(92%,380px);text-align:left}' +
        '.g9kc-result .g9kc-pic{width:64px;height:64px;padding:4px}' +
        '.g9kc-result.g9kc-in .g9kc-pic{animation:g9kc-pop .5s cubic-bezier(.2,1.4,.4,1) both}' +
        '.g9kc-say{position:relative;margin:0;padding:8px 12px;border-radius:14px;background:var(--panel,#312e81);color:var(--ink,#f5f3ff);font-size:14px;line-height:1.35}' +
        '.g9kc-say:before{content:"";position:absolute;left:-6px;top:50%;margin-top:-6px;border:6px solid transparent;border-left:0;border-right-color:var(--panel,#312e81)}' +
        '.g9kc-tip{position:fixed;z-index:40;left:max(8px,env(safe-area-inset-left));display:flex;align-items:center;gap:8px;max-width:min(260px,calc(100vw - 72px));' +
        'padding:6px 12px 6px 6px;border-radius:999px;background:var(--panel,#312e81);color:var(--ink,#f5f3ff);font:600 13px/1.3 system-ui,sans-serif;text-align:left;' +
        'box-shadow:0 4px 14px rgba(0,0,0,.35);opacity:.96;cursor:pointer}' +
        '.g9kc-tip.g9kc-bottom{bottom:calc(max(8px,env(safe-area-inset-bottom)) + 48px)}.g9kc-tip.g9kc-top{top:max(8px,env(safe-area-inset-top))}' +
        '.g9kc-tip .g9kc-pic{width:34px;height:34px;padding:2px}' +
        '.g9kc-tip.g9kc-in{animation:g9kc-up .35s ease-out both}.g9kc-tip.g9kc-out{opacity:0;transition:opacity .3s}' +
        '@keyframes g9kc-sway{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}' +
        '@keyframes g9kc-pop{from{transform:scale(.5);opacity:0}}' +
        '@keyframes g9kc-up{from{transform:translateY(10px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.g9kc-hello,.g9kc-result .g9kc-pic,.g9kc-tip{animation:none!important;transition:none!important}}' +
        '@media (min-width:900px) and (min-height:700px){.g9kc-result .g9kc-pic{width:84px;height:84px}.g9kc-say{font-size:15px}.g9kc-hello{width:112px;height:112px}}' +
        '@media (max-height:560px){.g9kc-hello{width:64px;height:64px}.g9kc-result .g9kc-pic{width:48px;height:48px}}';
    var styled = false;
    function style() {
        if (styled) return;
        styled = true;
        var s = doc.createElement('style');
        s.textContent = CSS;
        doc.head.appendChild(s);
    }

    /** Hình Chip (trang trí, trình đọc màn hình bỏ qua; câu chữ đi kèm mới là nội dung). */
    function pic(pose, cls) {
        var d = doc.createElement('span');
        d.className = 'g9kc-pic g9kc-halo' + (cls ? ' ' + cls : '');
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = ART[pose] || ART.face || '';
        return d;
    }
    function drop(el, cls) {
        if (!el) return;
        var old = el.querySelectorAll('.' + cls);
        for (var i = 0; i < old.length; i++) old[i].remove();
    }
    function animate(node) {
        if (reduce) return;
        // Khung hình sau mới gắn lớp, để hoạt ảnh chạy cả khi màn được dựng lại.
        requestAnimationFrame(function () { node.classList.add('g9kc-in'); });
    }

    // ─── Màn chờ ─────────────────────────────────────────────────────────────
    function loading(el) {
        if (!el) return null;
        style();
        drop(el, 'g9kc-hello');
        var p = pic('wave', 'g9kc-hello');
        el.insertBefore(p, el.firstChild);
        animate(p);
        return p;
    }

    // ─── Bong bóng gợi ý ─────────────────────────────────────────────────────
    var tip = null, tipTimer = 0;
    function hide() {
        clearTimeout(tipTimer);
        if (!tip) return;
        var t = tip;
        tip = null;
        if (reduce) { t.remove(); return; }
        t.classList.add('g9kc-out');
        setTimeout(function () { t.remove(); }, 320);
    }
    function hint(text, opts) {
        if (!text) return false;
        var o = opts || {};
        var left = typeof o.ms === 'number' ? o.ms : HINT_MS;
        if (left < 1500) return false; // the first seconds are gone: not worth a bubble
        var seen = parseInt(load('hint_' + GAME), 10) || 0;
        if (seen >= HINT_ROUNDS) return false;
        save('hint_' + GAME, seen + 1);
        style();
        hide();
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'g9kc-tip ' + (o.at === 'top' ? 'g9kc-top' : 'g9kc-bottom');
        b.setAttribute('aria-label', text + '. ' + T('Chạm để tắt', 'Tap to close'));
        b.appendChild(pic('face'));
        var s = doc.createElement('span');
        s.textContent = text;
        b.appendChild(s);
        // Chạm vào bong bóng chỉ tắt bong bóng, không lọt xuống bàn chơi.
        b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        b.addEventListener('click', function (e) { e.stopPropagation(); hide(); });
        // The bottom bubble sits 48 px up, clear of the "End round" link and the sound button most
        // games keep on the bottom edge; lift adds more where a game needs it.
        if (o.lift) b.style[o.at === 'top' ? 'top' : 'bottom'] = 'calc(max(8px, env(safe-area-inset-' + (o.at === 'top' ? 'top' : 'bottom') + ')) + ' + ((o.at === 'top' ? 0 : 48) + (o.lift | 0)) + 'px)';
        doc.body.appendChild(b);
        tip = b;
        animate(b);
        tipTimer = setTimeout(hide, Math.max(0, left));
        return true;
    }

    // ─── Màn kết thúc ────────────────────────────────────────────────────────
    function pick(list, n) { return list[Math.abs(n | 0) % list.length]; }
    /** Câu của Chip. Không trách, không giục, không doạ mất gì: chỉ ghi nhận và rủ chơi tiếp nếu muốn. */
    function words(r) {
        var f = r.format || num;
        var n = (r.plays | 0);
        if (r.isRecord && r.best !== undefined && r.best !== null) {
            return { pose: 'cheer', text: pick([
                T('Kỷ lục mới của bạn! Lần trước tốt nhất là ' + f(r.best) + '.', 'A new personal best! Your best before was ' + f(r.best) + '.'),
                T('Vượt mốc ' + f(r.best) + ' rồi! Chip ghi nhớ kỷ lục mới này.', 'Past ' + f(r.best) + '! Chip will remember this new best.'),
            ], n) };
        }
        if (r.isRecord) {
            return { pose: 'cheer', text: T('Lượt đầu đã có điểm. Đây là mốc đầu tiên của bạn!', 'First round done. That is your first mark!') };
        }
        if (r.won) {
            return { pose: 'cheer', text: pick([
                T('Thắng rồi! Ván này bạn chơi chắc tay lắm.', 'You won! A steady game.'),
                T('Thắng gọn! Chip xem mà thích.', 'A clean win! Chip enjoyed watching.'),
            ], n) };
        }
        if (!r.has) {
            return { pose: 'think', text: pick([
                T('Ván này khó thật. Lúc nào muốn thì mình thử lại nhé.', 'A tricky one. Try again whenever you like.'),
                T('Chưa được lần này cũng không sao, ván sau sẽ khác.', 'Not this time, and that is fine. Every game is new.'),
                T('Chip cũng hay vấp chỗ này. Nghỉ chút rồi thử lại cũng được.', 'Chip trips here too. A short break helps.'),
            ], n) };
        }
        if (r.best !== undefined && r.best !== null) {
            return { pose: 'think', text: pick([
                T('Kỷ lục của bạn vẫn là ' + f(r.best) + '. Thử một cách đi khác xem sao?', 'Your best is still ' + f(r.best) + '. Maybe try a different plan?'),
                T('Lượt này ' + f(r.score) + ', kỷ lục ' + f(r.best) + '. Mỗi lượt là một lần luyện tay.', 'This round ' + f(r.score) + ', best ' + f(r.best) + '. Every round is practice.'),
                T('Chơi hay đấy! Kỷ lục ' + f(r.best) + ' vẫn chờ bạn khi nào muốn.', 'Nice play! Your best of ' + f(r.best) + ' will be here when you want it.'),
            ], n) };
        }
        return { pose: 'think', text: T('Chơi hay đấy!', 'Nice play!') };
    }

    /**
     * Cầu g9kc_mood (docs/nghiep-vu/45-nuoi-chip.md, đợt 2): Nhà của Chip writes Chip's mood here.
     * Sleepy or asleep (long play, night, an under-18 limit close) and written in the last 3 hours:
     * the end screen adds one line suggesting a break. Never a line asking to play more.
     */
    function sleepy() {
        try {
            var m = JSON.parse(load('mood') || 'null');
            return !!m && (m.m === 'sleepy' || m.m === 'asleep') && typeof m.at === 'number' && Date.now() - m.at >= 0 && Date.now() - m.at < 3 * 3600000;
        } catch (e) {
            return false;
        }
    }

    function result(o) {
        o = o || {};
        var has = typeof o.score === 'number' && isFinite(o.score);
        // Lost (a game with winners says won: false) or nothing scored: no record, a kind word instead.
        var counts = has && o.won !== false && (o.lower || o.score > 0);
        var key = 'best_' + GAME + (o.key ? '_' + String(o.key).replace(/[^\w-]/g, '').slice(0, 24) : '');
        var plays = (parseInt(load('plays_' + GAME), 10) || 0) + 1;
        save('plays_' + GAME, plays);
        var best = o.best, isRecord = o.isRecord;
        if (best === undefined && isRecord === undefined) {
            var raw = load(key), prev = raw === null ? null : Number(raw);
            if (prev !== null && !isFinite(prev)) prev = null;
            best = prev;
            isRecord = counts && (prev === null || (o.lower ? o.score < prev : o.score > prev));
            if (isRecord) save(key, o.score);
        }
        var w = words({ score: o.score, has: counts, best: best, isRecord: !!isRecord, won: !!o.won, format: o.format, plays: plays });
        var rest = sleepy();
        if (rest) w = { pose: w.pose, text: w.text + ' ' + T('Mình hơi buồn ngủ rồi, mình nghỉ chút nhé?', 'I am a bit sleepy. Shall we take a short break?'), rest: true };
        // A game with its own text in every language says the line itself (o.say gets what Chip knows).
        if (typeof o.say === 'function') {
            var said = o.say({ score: o.score, has: counts, best: best, isRecord: !!isRecord, won: !!o.won, plays: plays, rest: rest });
            if (said) w = { pose: w.pose, text: String(said), rest: rest };
        }
        var el = o.el;
        if (!el) return w;
        style();
        hide();
        drop(el, 'g9kc-result');
        var row = doc.createElement('div');
        row.className = 'g9kc-result';
        row.appendChild(pic(w.pose));
        var p = doc.createElement('p');
        p.className = 'g9kc-say';
        p.textContent = w.text;
        row.appendChild(p);
        var go = el.querySelector('.go');
        if (go && go.parentNode === el) el.insertBefore(row, go); else el.appendChild(row);
        animate(row);
        return w;
    }

    /** Chip's picture alone, for chip-coach.js. */
    function draw(el, pose) {
        if (!el) return;
        style();
        el.textContent = '';
        el.appendChild(pic(pose));
    }

    window.G9KChip = { version: 1, loading: loading, hint: hint, result: result, hide: hide, draw: draw, poses: Object.keys(ART) };
})();
