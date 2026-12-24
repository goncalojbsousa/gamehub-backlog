(function (root, words) { if (typeof module === 'object' && module.exports) module.exports = words; else (root.TowerLang = root.TowerLang || {}).vi = words; })(this, {
    title: 'Chip chinh phục tháp cao nhất Thế Giới',
    sub: 'Cùng đội kỹ sư xây tháp cao {height} m qua sáu chặng, từ móng tới chóp.',
    start: 'Bắt đầu xây', resume: 'Xây tiếp', again: 'Xây lại từ đầu', book: 'Sổ kỹ sư', best: 'Kỷ lục', none: 'chưa có',
    stage: 'Chặng {n}/6', next: 'Chặng tiếp theo', finish: 'Xem tháp hoàn thành', points: '{n} điểm', close: 'Đóng', pause: 'Tạm dừng', go: 'Chơi tiếp', home: 'Về màn đầu',
    sure: 'Xây lại từ đầu?', sureSay: 'Lượt đang xây sẽ dừng ở đây. Kỷ lục và sổ kỹ sư vẫn còn.', yes: 'Xây lại', no: 'Thôi',
    mute: 'Tắt tiếng', sound: 'Bật tiếng', real: 'Ngoài đời', m: '{n} m', deg: '{n} °C', kmh: '{n} km/h', kg: '{n} kg',
    base: 'Móng', core: 'Lõi ba cánh', wind: 'Chống gió', pump: 'Bơm bê tông', heat: 'Trời nóng', spire: 'Chóp tháp',

    baseTip: 'Giữ nút để khoan. Thả ra khi sức bám vào vùng xanh.', baseShort: 'Chưa đủ bám. Giữ thêm một chút nữa.', baseGood: 'Bám chắc!', baseDeep: 'Sâu hơn mức cần. Lần sau thả sớm hơn nhé.',
    drill: 'Giữ để khoan', grip: 'Sức bám', pile: 'Cọc {n}/5', sand: 'Cát rời', rock: 'Đá cát kết yếu', silt: 'Đá bột kết', water: 'Nước ngầm mặn',
    rustTip: 'Nước ngầm rất mặn. Bật dòng điện nhỏ rồi xem cốt thép qua nhiều năm.', current: 'Dòng điện chống gỉ', on: 'Bật', off: 'Tắt', years: 'Năm thứ {n}', done: 'Xong móng', steelOk: 'Cốt thép còn tốt', steelRust: 'Cốt thép gỉ dần',

    coreTip: 'Chạm một cánh để đặt khối. Giữ bọt nước ở giữa vòng tròn.', coreHint: 'Thử đặt vào cánh đang nhẹ nhất xem sao.', nextBlock: 'Khối sắp đặt', left: 'Còn {n}', wingA: 'Cánh sau', wingB: 'Cánh trái', wingC: 'Cánh phải', level: 'Cân bằng',

    windTip: 'Đổi bề ngang từng đoạn sao cho đỉnh tháp lắc ít nhất.', windHint: 'Các đoạn bằng nhau thì xoáy gió cùng nhịp. Thử cho mỗi đoạn một bề ngang khác.', windPlan: 'Thử đổi mặt bằng sang ba cánh xem.',
    square: 'Hình vuông', wing: 'Ba cánh', area: 'Diện tích sàn {n}/{need}', areaLow: 'Cần thêm diện tích sàn', speed: 'Sức gió', test: 'Thử gió mạnh', topSway: 'Đỉnh lắc {n} m', chart: 'Độ lắc theo sức gió', wider: 'Đoạn {n}: rộng hơn', slimmer: 'Đoạn {n}: hẹp hơn',

    pumpTip: 'Giữ nút để tăng áp lực, thả để giảm. Giữ kim trong vùng xanh.', pumpHold: 'Giữ để bơm', pressure: 'Áp lực', pumpHigh: 'Áp lực cao quá, thả nhẹ', pumpLow: 'Áp lực thấp quá, bơm thêm', pumpOk: 'Bê tông lên đều',

    heatTip: 'Bê tông tới nơi phải mát, nhiều nhất {limit} °C. Chọn lượng đá rồi cho xe chạy.', heatNight: 'Ban ngày nóng quá, đá cũng không đủ. Thử đổ ban đêm xem.', heatMore: 'Hơi nóng. Xe sau thêm đá nhé.', heatLess: 'Mát quá mức cần. Xe sau bớt đá.', heatGood: 'Vừa đẹp!',
    ice: 'Đá lạnh', day: 'Ban ngày', night: 'Ban đêm', send: 'Cho xe chạy', truck: 'Xe {n}/5', noIce: 'Nếu không có đá: {n} °C', iceRule: '10 kg đá làm mát khoảng {n} °C', road: 'Đường đi {n} phút', air: 'Trời {n} °C',

    spireTip: 'Giữ nút trái hoặc phải để chóp luôn thẳng khi gió thổi.', leftBtn: 'Đẩy sang trái', rightBtn: 'Đẩy sang phải', raised: 'Đã nâng {n} m', gust: 'Gió', spireHint: 'Nhìn mũi tên gió: gió sắp đổi chiều thì đẩy nhẹ trước.',

    r1: 'Xong chặng này!', r2: 'Làm tốt lắm!', r3: 'Tuyệt vời!', doneTitle: 'Tháp đã xong!', doneSay: 'Cao {height} m, {floors} tầng.', record: 'Kỷ lục mới!', yourSway: 'Tháp của bạn lắc nhiều nhất {n} m trong hầm gió.', playAgain: 'Xây tháp nữa',
    bookSay: 'Mỗi chặng mở một trang. Số liệu có nguồn, đang chờ tiến sĩ xem lại.', locked: 'Xây xong chặng này để mở trang.', source: 'Nguồn', model: 'Trong game là mô hình đơn giản để chơi, không phải phép tính thiết kế. Công trường thật chỉ dành cho người được đào tạo; không tự leo lên nhà cao tầng hay giàn giáo.',

    n1t: 'Cọc ma sát', n1: 'Dưới {tower} là cát và đá yếu. Tháp đứng trên bè bê tông dày {raft} m và các cọc đường kính {pilewide} m. Các tài liệu ghi cọc dài khoảng {pilelow} tới {pilehigh} m. Cọc giữ được tháp chủ yếu nhờ ma sát giữa thân cọc và đất đá xung quanh.',
    n2t: 'Dòng điện chống gỉ', n2: 'Nước ngầm ở đây mặn hơn nước biển. Kỹ sư dùng bê tông đặc, ít thấm nước, và đặt thêm hệ bảo vệ catốt dưới bè móng: một dòng điện nhỏ làm thép khó bị gỉ. Nếu thiếu bảo vệ, cốt thép sẽ gỉ dần theo năm tháng.',
    n3t: 'Lõi có ba cánh đỡ', n3: 'Mặt bằng tháp có hình chữ Y. Lõi sáu cạnh ở giữa được ba cánh tựa vào, cánh này đỡ cho cánh kia. Nhờ vậy tháp khó bị xoắn và đứng vững trước gió.',
    n4t: 'Làm rối gió', n4: 'Các cánh lùi vào dần theo hình xoắn ốc, nên bề ngang tháp thay đổi theo độ cao và xoáy gió không kịp thành nhịp. Đội thiết kế đã thử hơn {tests} lần trong hầm gió. Các nguồn ghi đỉnh tháp lắc khoảng {swaylow} tới {swayhigh} m khi gió mạnh.',
    n5t: 'Bê tông lên cao', n5: 'Tháng 11 năm {pumpyear}, bê tông của tháp được bơm lên cao {pumphigh} m, một kỷ lục thế giới lúc đó. Bê tông phải đủ lỏng để chảy trong ống dài, nhưng khi khô lại phải rất chắc.',
    n6t: 'Đá lạnh trong bê tông', n6: 'Mùa hè ở {city}, nhiệt độ trong bóng râm có thể hơn {shade} °C. Bê tông nóng quá sẽ đông nhanh và dễ nứt, nên người ta thay một phần nước bằng đá bào, và đổ vào ban đêm. Mức thường dùng là không quá {limit} °C.',
    n7t: 'Chóp tháp', n7: 'Chóp có hơn {spiresteel} tấn thép. Nó được lắp trong lòng tháp rồi dùng kích thuỷ lực nâng dần lên, cao hơn {spirehigh} m.',
    n8t: 'Cao nhất thế giới, tính tới năm {asof}', n8: '{tower} ở {city} cao {height} m, có {floors} tầng, mở cửa năm {opened}. Tính tới năm {asof}, đây là toà nhà cao nhất thế giới. {next} ở Ả Rập Xê Út đang xây: tháng {nextseen} đã qua {nextnow} m, dự kiến cao hơn {nextplan} m và xong năm {nextdue}.',
});
