/** Chữ của Chip Thắp Sáng Thành Phố: [tiếng Việt, tiếng Anh]. */
(function (root) {
    'use strict';
    var api = {
        TITLE: ['Chip Thắp Sáng Thành Phố', 'Chip Lights Up the City'],
        KIT: { sun: ['Mặt trời', 'Solar'], wind: ['Gió', 'Wind'], hydro: ['Thuỷ điện', 'Hydro'], bat: ['Pin trữ', 'Battery'], gas: ['Khí', 'Gas'], line: ['Dây điện', 'Lines'] },
        USE: { home: ['Khu nhà ở', 'Homes'], school: ['Trường học', 'School'], clinic: ['Bệnh viện', 'Hospital'], works: ['Nhà máy', 'Factory'] },
        WHEN: { home: ['Cần nhiều nhất vào buổi tối', 'Needs most in the evening'], school: ['Chỉ cần điện ban ngày', 'Needs power in the daytime only'], clinic: ['Cần điện suốt ngày đêm, được cấp trước', 'Needs power day and night, served first'], works: ['Cần nhiều trong giờ làm việc', 'Needs most in working hours'] },
        ABOUT: { sun: ['Có điện khi trời sáng', 'Works while the sun is up'], wind: ['Theo sức gió từng giờ', 'Follows the wind, hour by hour'], hydro: ['Dùng khi cần, nước trong hồ có hạn', 'Used when needed, the lake is limited'], bat: ['Cất điện thừa, trả lại lúc thiếu', 'Stores what is spare for later'], gas: ['Bật khi cần, nhiều CO₂', 'On when needed, more CO₂'] },
        PAD: { sun: ['Bãi nhiều nắng: tấm pin mặt trời hoặc pin trữ', 'Sunny ground: solar or a battery'], wind: ['Bãi nhiều gió: tua-bin hoặc pin trữ', 'Windy ground: a turbine or a battery'], water: ['Bờ sông: chỉ đặt được đập thuỷ điện', 'Riverside: only a hydro dam fits'], flat: ['Bãi trống: tấm pin mặt trời, pin trữ hoặc nhà máy khí', 'Open ground: solar, a battery or a gas plant'] },
        SKY: { clear: ['Trời nắng', 'Sunny'], fair: ['Có mây', 'Some clouds'], cloud: ['Nhiều mây', 'Cloudy'] },
        WIND: { sea: ['gió mạnh về đêm', 'windy at night'], calm: ['đêm lặng gió', 'still at night'], gale: ['trưa gió rất to', 'gale at noon'], even: ['gió đều', 'steady wind'] },
        LEVELS: [['Ngôi trường ven biển', 'The seaside school'], ['Buổi tối ở xóm nhỏ', 'Evening in the village'], ['Gió từ biển vào', 'Wind from the sea'], ['Nước từ trên núi', 'Water from the hills'], ['Xưởng gỗ mở cửa', 'The workshop opens'], ['Bệnh viện không ngủ', 'The hospital never sleeps'], ['Phố bên nhà máy', 'The factory quarter'], ['Ngày nhiều mây', 'A cloudy day'], ['Đêm lặng gió', 'A still night'], ['Trưa gió lớn', 'Gale at noon'], ['Thị xã năm khu', 'Five districts'], ['Cả thành phố sáng đèn', 'The whole city shines']],
        /** Việc cần làm ở bốn màn đầu, từng bước. */
        TEACH: {
            put: ['Chạm món đang sáng, rồi chạm bãi trống.', 'Tap the glowing card, then the empty ground.'], link: ['Kéo từ nguồn điện tới nơi cần điện.', 'Drag from the source to the place that needs power.'],
            run: ['Đủ điện cả ngày rồi. Bấm Chạy ngày!', 'Power for the whole day. Press Run the day!'], peek: ['Vuốt trên biểu đồ để xem thử từng giờ.', 'Slide along the chart to see any hour.'],
            2: ['Trường học tan lúc chiều. Khu nhà thì tối mới cần nhiều điện.', 'School ends in the afternoon. Homes need most in the evening.'],
            chain: ['Điện đi tiếp được qua một khu. Nối các khu với nhau nhé.', 'Power passes on through a district. Link districts together.'],
        },
        WHY: { far: ['Xa quá, dây không tới. Thử nối qua chỗ ở giữa.', 'Too far for one line. Try going through a place in between.'], none: ['Hết dây rồi. Chạm một dây để gỡ và dùng lại.', 'No lines left. Tap a line to take it back.'], empty: ['Chỗ này chưa có nguồn điện.', 'There is no source here yet.'], have: ['Hai nơi này đã nối rồi.', 'These two are already linked.'], place: ['Món này không hợp với bãi này.', 'This does not fit that ground.'] },
        END: [['Thành phố còn tối nhiều chỗ', 'Many places are still dark'], ['Đã có ánh sáng!', 'There is light!'], ['Gần như sáng cả ngày!', 'Bright nearly all day!'], ['Sáng đèn đủ 24 giờ!', 'Lights on for all 24 hours!']],
        FINE: ['Game là mô hình đơn giản: mỗi dây chở như nhau, chưa tính hao hụt trên dây. Số liệu có nguồn, đang chờ tiến sĩ xem lại.', 'This is a simple model: every line carries the same, and losses in lines are left out. The figures have sources and await review by a scientist.'],
    };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.LightText = api;
})(this);
