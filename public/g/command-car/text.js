/** Chip Ra Lệnh · every word of the game, [Vietnamese, English] (docs/nghiep-vu/109-chip-ra-lenh.md). Facts and sources: docs/nghiep-vu/109b-nguon-chip-ra-lenh.md. */
(function () {
    'use strict';
    var TEXT = {
        TITLE: ['Chip Ra Lệnh', 'Chip in Command'],
        PLACES: [
            { name: ['Sân tập', 'Practice yard'], skill: ['Xếp lệnh theo thứ tự', 'In order'] },
            { name: ['Mặt Trăng', 'The Moon'], skill: ['Vòng lặp', 'Loops'] },
            { name: ['Sao Hoả', 'Mars'], skill: ['Điều kiện', 'Conditions'] },
            { name: ['Chiều Sao Hoả', 'Mars at dusk'], skill: ['Hàm', 'Functions'] },
        ],
        LEVELS: [
            [['Lăn bánh', 'Rolling out'], ['Khúc cua đầu tiên', 'The first corner'], ['Mẫu đá bên đường', 'A sample by the road'], ['Đường chữ S', 'The S bend'], ['Hai lối, một mẫu đá', 'Two ways, one sample'], ['Quay đầu xe', 'Turning around'], ['Hai ngõ cụt', 'Two dead ends']],
            [['Sáu bước như một', 'Six steps as one'], ['Bậc thang đá', 'Stone stairs'], ['Ba cạnh bằng nhau', 'Three equal sides'], ['Hai đoạn dài', 'Two long legs'], ['Vòng quanh hố lớn', 'Around the crater'], ['Leo dốc hai chặng', 'Two climbs'], ['Ba hốc đá', 'Three alcoves']],
            [['Chưa biết bao xa', 'How far? Nobody knows'], ['Rẽ ở ô đèn', 'Turn at the lights'], ['Gặp đá thì rẽ', 'Turn at the rocks'], ['Gặp đèn, gặp đá', 'Lamp or rock?'], ['Men theo vách đá', 'Follow the wall'], ['Đổi bên bám vách', 'The other wall'], ['Đèn báo mẫu đá', 'Lights by the samples']],
            [['Ba lần như nhau', 'Three times the same'], ['Bốn ngả đường', 'Crossroads'], ['Cạnh dài, cạnh ngắn', 'Long side, short side'], ['Bậc thang đổi hướng', 'Stairs that turn'], ['Đi, về, rồi đi tiếp', 'There, back and on'], ['Bốn góc nhọn', 'Four corners'], ['Chuyến gom cuối', 'The last trip']],
        ],
        IDEAS: [
            [
                ['Trạm cách xe hai ô. Mỗi khối “Đi tới” đưa xe đi một ô.', 'The station is two tiles away. Each “Forward” moves the rover one tile.'],
                ['“Rẽ phải” chỉ xoay xe tại chỗ. Xoay xong, xe vẫn cần “Đi tới”.', '“Turn right” only turns the rover on the spot. It still needs “Forward” after that.'],
                ['Ngồi vào ghế của Chip: bên phải của xe là bên nào?', 'Sit in Chip’s seat: which side is the rover’s right?'],
                ['Chia đường thành từng đoạn thẳng, giữa hai đoạn là một lần rẽ.', 'Cut the road into straight parts, with one turn between two parts.'],
                ['Cả hai lối đều tới trạm. Lối nào đi ngang mẫu đá?', 'Both ways reach the station. Which one passes the sample?'],
                ['Muốn quay đầu thì rẽ cùng một phía hai lần.', 'To turn around, turn the same way twice.'],
                ['Có thể đi qua trạm trước rồi quay lại. Miễn là xe dừng ở trạm sau cùng.', 'You may pass the station and come back, as long as the rover stops there at the end.'],
            ],
            [
                ['Đếm xem “Đi tới” cần mấy lần, rồi cho vào một khối “Lặp”.', 'Count how many times “Forward” is needed, then put it in one “Repeat”.'],
                ['Tìm một bậc thang mẫu. Bậc nào cũng giống bậc đó.', 'Find one stair. Every other stair is the same.'],
                ['Một cạnh rồi một lần rẽ. Làm mấy lần thì hết?', 'One side, then one turn. How many times?'],
                ['Hai đoạn dài khác nhau, nên cần hai vòng lặp.', 'The two legs have different lengths, so use two loops.'],
                ['Trong một vòng lặp có thể đặt thêm một vòng lặp nữa.', 'A loop can hold another loop.'],
                ['Hai chặng đầu giống hệt nhau. Phần còn lại thì đi thẳng.', 'The first two climbs are the same. The rest is straight.'],
                ['Vào hốc rồi quay ra có dùng lại cùng mấy lệnh không?', 'Going in and coming out: are they the same commands?'],
            ],
            [
                ['“Lặp tới trạm” cứ chạy cho đến khi xe đứng ở trạm. Không cần đếm.', '“Until station” goes on until the rover is at the station. No counting.'],
                ['Mỗi bước hỏi một câu: có đang đứng trên ô đèn không?', 'Ask one question at every step: am I standing on a light?'],
                ['Trước mặt bị chặn thì làm gì? Không bị chặn thì làm gì?', 'What to do when the way ahead is blocked? And when it is not?'],
                ['Hai dấu hiệu khác nhau thì cần hai khối “Nếu”.', 'Two different signs need two “If” blocks.'],
                ['Luôn giữ vách đá ở bên phải xe: tới một ô là thử rẽ phải.', 'Keep the wall on the rover’s right: after each tile, try turning right.'],
                ['Bám vách bên phải thì bỏ sót mẫu đá. Thử bám bên kia xem.', 'Following the right wall misses the sample. What about the other side?'],
                ['Ô đèn chỉ lối vào hốc đá. Hết đường thì quay đầu.', 'A light shows the way in. At a dead end, turn around.'],
            ],
            [
                ['Ghép một đoạn mẫu vào khung A. Rồi gọi A mấy lần?', 'Build one piece inside A. How many times do you call A?'],
                ['Chuyến đi và chuyến về giống nhau ở chỗ nào?', 'What do going out and coming back have in common?'],
                ['A có thể là một cạnh dài. Có cạnh còn dài hơn A một ô.', 'A can be one long side. Some sides are one tile longer than A.'],
                ['Ba bậc đầu giống nhau. Tới góc thì rẽ, rồi lại một bậc nữa.', 'Three stairs are the same. Turn at the corner, then one more.'],
                ['Thử cho một lần rẽ vào A luôn, xem đi và về có gọn hơn không.', 'Try putting a turn inside A. Do there and back get shorter?'],
                ['A đi qua một góc nhọn. Giữa hai góc có thêm một lần rẽ.', 'A goes around one corner. There is one more turn between corners.'],
                ['Mỗi ngả đường: vào, lấy mẫu, quay ra. Phần nào lặp lại y hệt?', 'Every branch: in, sample, out. Which part is exactly the same?'],
            ],
        ],
        BLOCK: { F: ['Đi tới', 'Forward'], L: ['Rẽ trái', 'Turn left'], R: ['Rẽ phải', 'Turn right'], n: ['Lặp', 'Repeat'], u: ['Lặp tới trạm', 'Until station'], i: ['Nếu', 'If'], e: ['Nếu – không', 'If – else'], A: ['Gọi A', 'Call A'] },
        COND: { o: ['đang ở ô đèn', 'on a light'], b: ['trước mặt bị chặn', 'blocked ahead'], l: ['bên trái trống', 'left is open'], r: ['bên phải trống', 'right is open'] },
        NEW: {
            n: ['Khối mới: “Lặp”. Bỏ lệnh vào trong, chạm vào con số để đổi số lần.', 'New block: “Repeat”. Put commands inside, tap the number to change it.'],
            u: ['Khối mới: “Lặp tới trạm”. Xe làm mãi các lệnh bên trong cho tới khi đến trạm.', 'New block: “Until station”. The rover keeps going until it is there.'],
            i: ['Khối mới: “Nếu”. Lệnh bên trong chỉ chạy khi câu hỏi có câu trả lời là “đúng”.', 'New block: “If”. The commands inside run only when the answer is yes.'],
            e: ['Khối mới: “Nếu – không”. Đúng thì chạy hàng trên, sai thì chạy hàng dưới.', 'New block: “If – else”. Yes runs the top row, no runs the bottom row.'],
            A: ['Khung mới: “A”. Ghép lệnh vào khung A một lần, rồi gọi A bao nhiêu lần cũng được.', 'New frame: “A”. Fill A once, then call it as often as you like.'],
        },
        END: {
            rock: ['Ôi, đụng đá! Xem khối đang viền đỏ nhé.', 'Bump, a rock! Look at the block outlined in red.'],
            edge: ['Hết đường rồi. Xem khối đang viền đỏ nhé.', 'No road there. Look at the block outlined in red.'],
            short: ['Hết lệnh mà xe chưa tới trạm.', 'Out of commands, and not at the station yet.'],
            passed: ['Xe đi qua trạm mất rồi. Phải dừng đúng ở trạm.', 'The rover drove past the station. It has to stop there.'],
            missing: ['Tới trạm rồi, nhưng còn mẫu đá chưa lấy.', 'At the station, but a sample is still out there.'],
            endless: ['Vòng lặp này chạy mãi không xong.', 'This loop never ends.'],
            empty: ['Kéo một khối lệnh vào đây trước nhé.', 'Drag a command in here first.'],
            full: ['Tối đa 40 khối thôi. Thử gộp bằng vòng lặp xem?', '40 blocks at most. Could a loop do it?'],
        },
        BOOK: [
            { head: ['Chương trình là gì?', 'What is a program?'], text: ['Chương trình là các lệnh xếp theo thứ tự. Máy làm đúng từng lệnh, không đoán ý mình. Đổi chỗ hai lệnh là ra kết quả khác.', 'A program is a list of commands in order. A machine does exactly what each one says and never guesses. Swap two commands and the result changes.'] },
            { head: ['Vòng lặp', 'Loops'], text: ['Việc nào lặp lại thì chỉ viết một lần rồi bảo máy làm nhiều lần. Chương trình ngắn hơn, dễ đọc hơn và sửa một chỗ là xong.', 'Write a repeated job once and tell the machine how often. The program is shorter, easier to read, and fixed in one place.'] },
            { head: ['Điều kiện', 'Conditions'], text: ['“Nếu… thì…” giúp máy tự chọn việc theo điều nó đo được. Nhờ vậy một chương trình chạy được trên nhiều con đường.', '“If… then…” lets a machine choose by what it senses. One program can then handle many roads.'] },
            { head: ['Hàm', 'Functions'], text: ['Hàm là một nhóm lệnh có tên. Đặt tên một lần, gọi nhiều lần. Chương trình lớn được ghép từ rất nhiều hàm nhỏ.', 'A function is a group of commands with a name. Name it once, call it many times. Big programs are made of many small functions.'] },
            { head: ['Tìm lỗi', 'Debugging'], text: ['Lập trình viên nào cũng gặp lỗi. Cách làm là chạy từng lệnh, tìm lệnh đầu tiên sai ý mình, rồi chỉ sửa chỗ đó. Nút “Từng lệnh” dùng để làm việc này.', 'Every programmer meets bugs. Run one command at a time, find the first one that goes wrong, and fix only that. The “Step” button is made for it.'] },
            { head: ['Vì sao xe trên Sao Hoả phải nhận cả danh sách lệnh?', 'Why do Mars rovers get a whole list?'], text: ['Tín hiệu từ Trái Đất tới Sao Hoả mất khoảng 3 đến 22 phút, tuỳ hai hành tinh gần hay xa. Không thể lái trực tiếp như xe đồ chơi, nên người ta gửi trước một danh sách lệnh rồi chờ xe báo về.', 'A signal takes about 3 to 22 minutes to reach Mars, depending on how far apart the planets are. Nobody can steer live, so people send a list of commands and wait for the rover to report back.'] },
            { head: ['Xe chạy trên Mặt Trăng', 'Driving on the Moon'], text: ['Năm 1970, xe Lunokhod 1 của Liên Xô lăn bánh trên Mặt Trăng. Đó là xe điều khiển từ xa đầu tiên chạy trên một thiên thể khác. Mặt Trăng gần hơn nhiều, tín hiệu chỉ mất hơn một giây.', 'In 1970 the Soviet Lunokhod 1 drove on the Moon, the first remote-controlled rover on another world. The Moon is much closer: a signal needs just over a second.'] },
            { head: ['Hoàng hôn màu xanh', 'A blue sunset'], text: ['Trên Sao Hoả, bầu trời quanh Mặt Trời lúc lặn có màu xanh. Bụi rất mịn trong không khí để ánh sáng xanh đi về phía ta nhiều hơn các màu khác.', 'On Mars the sky around the setting Sun is blue. Very fine dust lets blue light through towards us better than other colours.'] },
        ],
    };
    if (typeof module === 'object' && module.exports) module.exports = TEXT; else window.CarText = TEXT;
})();
