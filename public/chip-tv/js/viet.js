// viet.js — hiểu câu tiếng Việt: đổi sang câu tiếng Anh đơn giản mà bộ máy hoạt hình đọc được.
(function () {
  // [tiếng Việt (có thể nhiều cách, cách nhau bằng |), từ tiếng Anh]
  const NOUN = `con rồng|rồng:dragon
khủng long:dinosaur
người máy|rô bốt|robot|rô-bốt:robot
con chó|chó|cún|cún con:dog
con mèo|mèo:cat
con bò|bò:cow
con heo|heo|lợn:pig
con ngựa|ngựa:horse
kỳ lân:unicorn
ngựa vằn:zebra
hươu cao cổ:giraffe
con voi|voi:elephant
sư tử|hổ|cọp:lion
con gấu|gấu:bear
con cừu|cừu:sheep
con chuột|chuột:mouse
con thỏ|thỏ:bunny
cá mập:shark
cá voi:whale
con cá|cá:fish
bạch tuộc:octopus
chim cánh cụt:penguin
con vịt|vịt:duck
con chim|chim:bird
con gà|gà:chicken
con ong|ong:bee
con rắn|rắn:snake
con ếch|ếch:frog
con rùa|rùa:turtle
con ốc sên|ốc sên:snail
con khỉ|khỉ:monkey
con nhện|nhện:spider
con bướm|bướm:butterfly
quái vật:monster
phi hành gia:astronaut
cướp biển:pirate
nhà vua|vua|công chúa|hoàng tử|nữ hoàng:king
đầu bếp:chef
ninja:ninja
chú hề:clown
bà ngoại|bà nội|ông ngoại|ông nội|cụ già:grandma
em bé:baby
hiệp sĩ:knight
cảnh sát|công an:police
lính cứu hỏa|lính cứu hoả:firefighter
bạn nhỏ|người bạn|bạn|bé|cậu bé|cô bé|mẹ|bố|ba|anh|chị|thầy giáo|cô giáo:person
bánh pizza|pizza:pizza
bánh kem|bánh sinh nhật|bánh ngọt:cake
bánh donut|bánh vòng|donut:donut
bánh mì kẹp|hamburger:burger
quả chuối|chuối:banana
quả táo|táo:apple
cây kem|kem:ice cream
xương rồng:cactus
cái cây|cây thông|cây:tree
bông hoa|hoa:flower
ngôi nhà|căn nhà|nhà:house
tiệm|cửa hàng|quán:shop
lâu đài:castle
ô tô|xe hơi|xe ô tô:car
tàu hỏa|tàu hoả|xe lửa:train
máy bay:airplane
trực thăng:helicopter
tên lửa|tàu vũ trụ|phi thuyền:rocket
thuyền|con thuyền:boat
xe đạp:bicycle
quả bóng|trái bóng:ball
bóng bay:balloon
món quà|hộp quà|quà:present
quả dứa|trái thơm:pineapple
mặt trời:sun
đám mây:cloud
ngôi sao:star
cầu vồng:rainbow
cuốn sách|quyển sách|sách:book
cái mũ|mũ|nón:hat
người tuyết:snowman`;
  const VERB = `nhảy múa|khiêu vũ|múa:dance
nhảy:jump
bay:fly
ăn:eat
ngủ:sleep
cười:laugh
khóc:cry
hát:sing
xoay|quay:spin
lộn nhào:flip
nổ tung|phát nổ|nổ:explode
rơi|ngã:fall
chạy:run
đi bộ|đi dạo:walk
bơi:swim
vẫy tay|vẫy:wave
rung|lắc:shake
tưng tưng|nảy:bounce
trôi|lơ lửng:float
đánh nhau|chiến đấu|đấu|đánh:fight
yêu|thương|thích:love
ôm:hug
hôn:kiss
đá:kick
ném:throw
mở:open
xây:build
tặng:give
đuổi theo|đuổi|rượt:chase
trốn:hide
biến mất:vanish
lớn lên|to ra|phình to:grow
thu nhỏ|teo lại:shrink
tan chảy|chảy:melt
đóng băng:freeze
hét|la lên:scream
nấu ăn|nấu:cook
đọc:read
chơi:play
lái:drive
cưỡi:ride
phun lửa:breathe fire
hắt xì:sneeze
ợ:burp
xì hơi:fart`;
  const ADJ = `khổng lồ|to lớn|to|lớn|bự:giant
tí hon|nhỏ xíu|bé xíu|nhỏ:tiny
màu đỏ|đỏ:red
màu xanh dương|xanh dương|xanh da trời:blue
màu xanh lá|xanh lá|màu xanh|xanh:green
màu vàng|vàng:yellow
màu tím|tím:purple
màu hồng|hồng:pink
màu cam|cam:orange
màu đen|đen:black
màu trắng|trắng:white
buồn ngủ|ngái ngủ:sleepy
vui vẻ|vui:happy
buồn bã|buồn:sad
tức giận|giận dữ|giận:angry
ngốc nghếch|ngộ nghĩnh:silly
đáng sợ|ma quái:spooky
lấp lánh:sparkly
bảy sắc|cầu vồng:rainbow
béo|mập:fat
cao:tall
nhanh:fast
chậm:slow
lạnh:frozen
nóng|bốc lửa|rực lửa:burning
xinh|xinh đẹp|đẹp:pretty`;
  const PLACE = `công viên|sân chơi|khu vườn|vườn:park
bãi biển|biển:beach
mặt trăng|cung trăng|vũ trụ|không gian|sao hỏa|sao hoả:moon
thành phố|phố|siêu thị|bệnh viện:city
khu rừng|rừng:forest
sa mạc:desert
đại dương|đáy biển|dưới nước|hồ bơi:ocean
bắc cực|nam cực|núi tuyết|trên núi:north pole
núi lửa|hang động:volcano
nhà bếp|bếp:kitchen
bữa tiệc|tiệc sinh nhật|phòng khách|ở nhà:party
trường học|lớp học|trường:school
vương quốc|cung điện:castle
nông trại|trang trại|làng quê:farm
xứ kẹo|vương quốc kẹo:candy land`;
  // từ đệm: bỏ qua, hoặc đổi thành từ nối
  const FILL = `một|con|cái|chiếc|quả|trái|những|các|chú|cô|ông|bà|người|đang|sẽ|đã|rất|quá|thật|bị|được|hãy|lại|rồi|cùng|thì|là:
và|với|cùng với:and
trên|ở|tại|đến|tới|dưới|trong|lên|ra|vào:on`;

  const DICT = new Map(), EN2VI = new Map();
  function load(src, type) {
    for (const line of src.split('\n')) {
      const i = line.lastIndexOf(':'), keys = line.slice(0, i).split('|'), en = line.slice(i + 1);
      for (const k of keys) if (!DICT.has(type + k)) DICT.set(type + k, en);
      if (type !== 'f' && !EN2VI.has(en)) EN2VI.set(en, keys[0].replace(/^(con|cái|quả|bông|ngôi|đám|màu) /, ''));
    }
  }
  load(NOUN, 'n'); load(VERB, 'v'); load(ADJ, 'a'); load(PLACE, 'p'); load(FILL, 'f');

  const tokens = (s) => String(s).normalize('NFC').split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean);
  const isChip = (w) => Chip.isName(w);

  function segment(words) {
    const out = [];
    let i = 0, lastNoun = false;
    while (i < words.length) {
      let hit = null;
      // bỏ loại từ đứng trước danh từ ghép: "con cá mập", "cây xương rồng"
      if (/^(con|cái|cây|quả|bông)$/i.test(words[i]) && [3, 2].some((n) => i + n < words.length && DICT.has('n' + words.slice(i + 1, i + 1 + n).join(' ').toLowerCase()))) { i++; continue; }
      for (let len = Math.min(4, words.length - i); len >= 1 && !hit; len--) {
        const p = words.slice(i, i + len).join(' ').toLowerCase();
        // sau "trên/ở…" thì ưu tiên nơi chốn; "xương rồng", "cầu vồng" theo cụm dài nhất
        const prevOn = out.length && out[out.length - 1].type === 'f' && out[out.length - 1].en === 'on';
        const order = prevOn ? ['p', 'n', 'a', 'v', 'f'] : lastNoun ? ['a', 'v', 'n', 'p', 'f'] : ['n', 'v', 'a', 'p', 'f'];
        for (const t of order) if (DICT.has(t + p)) { hit = { type: t, en: DICT.get(t + p), len, vi: p }; break; }
      }
      if (!hit) {
        const w = words[i];
        if (isChip(w)) hit = { type: 'name', en: 'Chip', len: 1 };
        else if (/^\p{Lu}/u.test(w)) hit = { type: 'name', en: w, len: 1 };
        else hit = { type: '?', en: '', len: 1 };
      }
      out.push(hit); i += hit.len;
      if (hit.type === 'n') lastNoun = true; else if (hit.type !== 'a') lastNoun = false;
    }
    return out;
  }

  // Câu có phải tiếng Việt không: có dấu, hoặc khớp được nhiều từ trong từ điển
  function isVietnamese(text) {
    const s = String(text).normalize('NFC').toLowerCase().replace(/ch[íìỉĩị]p/g, 'chip');
    if (/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/.test(s)) return true;
    const w = tokens(s);
    return w.some((x) => ['con', 'nhay', 'bay'].includes(x) && DICT.has('n' + w.join(' ')));
  }

  function toEnglish(text) {
    const segs = segment(tokens(text)).filter((s) => s.type !== '?' && !(s.type === 'f' && !s.en));
    const out = [];
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.type === 'n') {
        // tiếng Việt đặt tính từ sau danh từ, tiếng Anh đặt trước
        const adjs = [];
        while (segs[i + 1] && segs[i + 1].type === 'a') adjs.push(segs[++i].en);
        out.push('a', ...adjs, s.en);
      } else if (s.type === 'p') {
        if (out[out.length - 1] !== 'on') out.push('on');
        out.push('the', s.en);
      } else out.push(s.en);
    }
    return out.join(' ');
  }

  const PHRASES = { 'And THEN…': 'Rồi sau đó…', 'Blah blah blah…': 'Bla bla bla…', 'Double trouble!': 'Nhân đôi rắc rối!', 'FEED ME!': 'CHO ĂN ĐI!', 'Guess what?!': 'Đoán xem?!', 'Hello!': 'Xin chào!', 'Hey!!': 'Này!!', 'Hi there!': 'Chào bạn!', 'HELLOOOO!!!': 'XIN CHÀOOOO!!!', 'Howdy!': 'Chào nhé!', 'HOT HOT HOT!': 'NÓNG NÓNG NÓNG!', 'I wonder…': 'Không biết nhỉ…', 'Snack time?': 'Ăn vặt không?', 'So… hungry…': 'Đói… quá…', 'THUD!': 'BỊCH!', 'CRACK!': 'RẮC!' };

  window.Vi = {
    isVietnamese, toEnglish, segment,
    on: false,
    word: (en) => EN2VI.get(String(en).toLowerCase()) || en,
    label(label, key) { return this.on ? (EN2VI.get(key) || '') : label; },
    say(t) { return this.on && PHRASES[t] ? PHRASES[t] : t; },
  };
  const P = Stage.prototype;
  for (const fn of ['text', 'bubble']) {
    const i = fn === 'text' ? 2 : 1, old = P[fn];
    P[fn] = function (...a) { a[i] = Vi.say(a[i]); return old.apply(this, a); };
  }
})();
