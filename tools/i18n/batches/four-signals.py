#!/usr/bin/env python3
"""Strings of the "Bốn tín hiệu" campaign, 12 languages (vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it).

    python3 tools/i18n/batches/four-signals.py > tools/i18n/batches/four-signals.json
    node tools/i18n/add-keys.mjs --replace tools/i18n/batches/four-signals.json

The four words themselves stay in Vietnamese in every language: they are the signal. Wording rules
(docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md): curious, family-friendly, free, badges and decorations only, nothing
drawn, nobody against anybody; tests/player/four-signals.test.ts scans every string.
"""
import json

S = {}

def k(key, *values):
    assert len(values) == 12, key
    S[key] = list(values)

k("signals.kicker",
  "Chiến dịch 21/12 – 17/01",
  "Campaign 21 Dec – 17 Jan",
  "活动 12月21日 – 1月17日",
  "Campaña 21 dic – 17 ene",
  "अभियान 21 दिसंबर – 17 जनवरी",
  "حملة 21 ديسمبر – 17 يناير",
  "Campagne 21 déc. – 17 janv.",
  "Campanha 21 dez – 17 jan",
  "Кампания 21 дек – 17 янв",
  "キャンペーン 12/21〜1/17",
  "캠페인 12/21 – 1/17",
  "Campagna 21 dic – 17 gen")
k("signals.title",
  "Bốn tín hiệu", "Four Signals", "四个信号", "Cuatro señales", "चार संकेत", "أربع إشارات",
  "Quatre signaux", "Quatro sinais", "Четыре сигнала", "4つのシグナル", "네 개의 신호", "Quattro segnali")
k("signals.tagline",
  "Đêm Đông chí, Chíp bắt được một tín hiệu lạ từ vũ trụ, gồm 4 mảnh. Mỗi tuần cả nhóm giải mã một mảnh, tức một chữ.",
  "On the night of the winter solstice, Chíp picks up a strange signal from space, in 4 pieces. Each week your group decodes one piece: one word.",
  "冬至之夜，Chíp 收到一段来自宇宙的奇怪信号，共 4 段。每周小组一起解开一段，也就是一个词。",
  "La noche del solsticio de invierno, Chíp capta una señal extraña del espacio, en 4 partes. Cada semana tu grupo descifra una: una palabra.",
  "शीत अयनांत की रात Chíp को अंतरिक्ष से एक अजीब संकेत मिलता है, 4 टुकड़ों में। हर हफ़्ते आपका समूह एक टुकड़ा यानी एक शब्द खोलता है।",
  "في ليلة الانقلاب الشتوي يلتقط Chíp إشارة غريبة من الفضاء من 4 أجزاء. كل أسبوع يفك فريقك جزءًا واحدًا: كلمة واحدة.",
  "La nuit du solstice d'hiver, Chíp capte un signal étrange venu de l'espace, en 4 morceaux. Chaque semaine, votre groupe en décode un : un mot.",
  "Na noite do solstício de inverno, Chíp capta um sinal estranho do espaço, em 4 partes. A cada semana o grupo decifra uma: uma palavra.",
  "В ночь зимнего солнцестояния Chíp ловит странный сигнал из космоса из 4 частей. Каждую неделю группа расшифровывает одну часть — одно слово.",
  "冬至の夜、Chíp は宇宙から届いた不思議なシグナルを受信。4つのかけらに分かれています。毎週グループで1つずつ、つまり1語ずつ解読します。",
  "동지 밤, Chíp이 우주에서 온 이상한 신호를 받았어요. 4조각이에요. 매주 모둠이 한 조각, 곧 한 단어씩 풀어요.",
  "Nella notte del solstizio d'inverno Chíp capta uno strano segnale dallo spazio, in 4 pezzi. Ogni settimana il gruppo ne decifra uno: una parola.")
k("signals.motto",
  "Khoa học thật, không bịa", "Real science, nothing made up", "真科学，不编造", "Ciencia real, nada inventado",
  "असली विज्ञान, कुछ भी गढ़ा हुआ नहीं", "علم حقيقي، بلا اختلاق", "De la vraie science, rien d'inventé", "Ciência real, nada inventado",
  "Настоящая наука, ничего выдуманного", "本物の科学、作り話なし", "진짜 과학, 지어낸 것 없음", "Scienza vera, niente di inventato")
k("signals.rules",
  "Miễn phí. Phần thưởng chỉ là huy hiệu và đồ trang trí; ai làm đủ cũng đạt. Không cần thức khuya.",
  "Free. Rewards are only badges and decorations; everyone who does enough gets them. No need to stay up late.",
  "免费。奖励只有徽章和装饰；做到的人都能得到。不需要熬夜。",
  "Gratis. Las recompensas son solo insignias y adornos; quien hace lo suficiente las consigue. No hace falta trasnochar.",
  "मुफ़्त। इनाम सिर्फ़ बैज और सजावट हैं; जो पूरा करे, सबको मिलते हैं। देर रात जागने की ज़रूरत नहीं।",
  "مجاني. المكافآت شارات وزينة فقط، ويحصل عليها كل من يُكمل المطلوب. لا داعي للسهر.",
  "Gratuit. Les récompenses ne sont que des badges et des décorations ; tous ceux qui en font assez les obtiennent. Inutile de veiller tard.",
  "Grátis. As recompensas são só emblemas e enfeites; todo mundo que faz o suficiente ganha. Não precisa ficar acordado até tarde.",
  "Бесплатно. Награды — только значки и украшения; их получает каждый, кто сделал достаточно. Не нужно не спать ночью.",
  "無料。ごほうびはバッジと飾りだけ。条件を満たせば誰でももらえます。夜ふかしは不要です。",
  "무료예요. 보상은 배지와 꾸미기 아이템뿐이고, 충분히 하면 누구나 받아요. 밤늦게 깨어 있을 필요 없어요.",
  "Gratis. Le ricompense sono solo distintivi e decorazioni; chi fa abbastanza le ottiene. Non serve fare tardi.")
k("signals.diagram",
  "Sơ đồ: bốn chữ ở bốn góc, nối vào dấu hỏi ở giữa", "Diagram: four words in the corners, joined to a question mark in the middle",
  "示意图：四个词在四角，连向中间的问号", "Diagrama: cuatro palabras en las esquinas, unidas a un signo de interrogación en el centro",
  "चित्र: चार कोनों में चार शब्द, बीच के प्रश्नचिह्न से जुड़े", "مخطط: أربع كلمات في الزوايا موصولة بعلامة استفهام في الوسط",
  "Schéma : quatre mots aux quatre coins, reliés à un point d'interrogation au centre", "Diagrama: quatro palavras nos cantos, ligadas a um ponto de interrogação no meio",
  "Схема: четыре слова по углам, соединённые с вопросительным знаком в центре", "図：四隅の4語が中央の「？」につながる",
  "그림: 네 모서리의 네 단어가 가운데 물음표로 이어져요", "Schema: quattro parole agli angoli, collegate a un punto interrogativo al centro")
k("signals.locked",
  "Chưa giải mã", "Not decoded yet", "尚未解开", "Aún sin descifrar", "अभी खुला नहीं", "لم تُفك بعد",
  "Pas encore décodé", "Ainda não decifrado", "Ещё не расшифровано", "未解読", "아직 못 풀었어요", "Non ancora decifrato")
k("signals.decoded",
  "Đã giải mã", "Decoded", "已解开", "Descifrado", "खुल गया", "فُكَّت", "Décodé", "Decifrado", "Расшифровано", "解読済み", "풀었어요", "Decifrato")
k("signals.chapter",
  "Chương {n}", "Chapter {n}", "第 {n} 章", "Capítulo {n}", "अध्याय {n}", "الفصل {n}", "Chapitre {n}", "Capítulo {n}", "Глава {n}", "第{n}章", "{n}장", "Capitolo {n}")
k("signals.phase.live",
  "Đang diễn ra", "On now", "进行中", "En curso", "अभी चल रहा है", "جارٍ الآن", "En cours", "Acontecendo", "Идёт сейчас", "開催中", "진행 중", "In corso")
k("signals.phase.locked",
  "Mở sau", "Opens in", "开启倒计时", "Abre en", "खुलने में", "يفتح بعد", "Ouvre dans", "Abre em", "Откроется через", "開始まで", "열리기까지", "Apre tra")
k("signals.phase.past",
  "Đã khép lại", "Closed", "已结束", "Cerrado", "समाप्त", "انتهى", "Terminé", "Encerrado", "Завершено", "終了", "끝났어요", "Concluso")
k("signals.ch1.title",
  "Giữ lửa qua đêm dài nhất", "Keep the fire through the longest night", "守住最长夜里的火", "Mantener el fuego en la noche más larga",
  "सबसे लंबी रात में आग जलाए रखना", "حافظوا على النار في أطول ليلة", "Garder le feu pendant la nuit la plus longue", "Manter o fogo na noite mais longa",
  "Сохранить огонь в самую длинную ночь", "いちばん長い夜、火を灯し続けよう", "가장 긴 밤, 불씨 지키기", "Tenere acceso il fuoco nella notte più lunga")
k("signals.ch1.goal",
  "Mỗi lượt chơi game bất kỳ là một đốm lửa, tối đa {cap} đốm mỗi người mỗi ngày (game sự kiện Giáng Sinh cũng tính). Góp đủ lửa là giải mã chữ thứ nhất.",
  "Each round of any game is a spark, at most {cap} per person a day (Christmas event games count too). Enough sparks decode the first word.",
  "任意游戏玩一局就是一点火花，每人每天最多 {cap} 点（圣诞活动的游戏也算）。火花够了就解开第一个词。",
  "Cada partida de cualquier juego es una chispa, máximo {cap} por persona y día (los juegos del evento de Navidad cuentan). Con suficientes chispas se descifra la primera palabra.",
  "किसी भी गेम का हर राउंड एक चिंगारी है, हर व्यक्ति के लिए दिन में अधिकतम {cap} (क्रिसमस इवेंट के गेम भी गिने जाते हैं)। पर्याप्त चिंगारियाँ पहला शब्द खोलती हैं।",
  "كل جولة في أي لعبة شرارة، بحد أقصى {cap} للشخص في اليوم (ألعاب فعالية الميلاد تُحتسب أيضًا). الشرر الكافي يفك الكلمة الأولى.",
  "Chaque partie de n'importe quel jeu est une étincelle, {cap} au plus par personne et par jour (les jeux de l'événement de Noël comptent). Assez d'étincelles décodent le premier mot.",
  "Cada rodada de qualquer jogo é uma faísca, no máximo {cap} por pessoa por dia (os jogos do evento de Natal contam). Faíscas suficientes decifram a primeira palavra.",
  "Каждый раунд любой игры — искра, не больше {cap} в день на человека (игры рождественского события тоже считаются). Хватит искр — расшифровано первое слово.",
  "どのゲームでも1回遊ぶと火花1つ。1人1日{cap}つまで（クリスマスイベントのゲームも数えます）。火花が集まれば1語目を解読。",
  "어떤 게임이든 한 판이 불씨 하나, 한 사람 하루 최대 {cap}개예요 (크리스마스 이벤트 게임도 쳐요). 불씨가 모이면 첫 단어가 풀려요.",
  "Ogni partita a qualsiasi gioco è una scintilla, al massimo {cap} a persona al giorno (contano anche i giochi dell'evento di Natale). Con abbastanza scintille si decifra la prima parola.")
k("signals.ch1.chip",
  "Vì sao có mùa? Trục Trái Đất nghiêng 23,44°. Ngày Đông chí, nửa bắc ngả xa Mặt Trời nhất: ngày ngắn nhất, đêm dài nhất năm.",
  "Why are there seasons? The Earth's axis tilts 23.44°. At the December solstice the northern half leans farthest from the Sun: the shortest day and longest night of the year.",
  "为什么有四季？地轴倾斜 23.44°。冬至时北半球离太阳倾得最远：一年中白天最短、夜晚最长。",
  "¿Por qué hay estaciones? El eje de la Tierra está inclinado 23,44°. En el solsticio de diciembre el hemisferio norte se aleja más del Sol: el día más corto y la noche más larga del año.",
  "मौसम क्यों होते हैं? पृथ्वी की धुरी 23.44° झुकी है। दिसंबर अयनांत पर उत्तरी आधा सूर्य से सबसे दूर झुका होता है: साल का सबसे छोटा दिन, सबसे लंबी रात।",
  "لماذا توجد الفصول؟ محور الأرض مائل 23.44°. في انقلاب ديسمبر يميل النصف الشمالي أبعد ما يكون عن الشمس: أقصر نهار وأطول ليل في السنة.",
  "Pourquoi y a-t-il des saisons ? L'axe de la Terre est incliné de 23,44°. Au solstice de décembre, l'hémisphère nord penche le plus loin du Soleil : le jour le plus court et la nuit la plus longue.",
  "Por que existem estações? O eixo da Terra é inclinado 23,44°. No solstício de dezembro o hemisfério norte fica mais afastado do Sol: o dia mais curto e a noite mais longa do ano.",
  "Почему бывают времена года? Ось Земли наклонена на 23,44°. В декабрьское солнцестояние северное полушарие сильнее всего отклонено от Солнца: самый короткий день и самая длинная ночь.",
  "なぜ季節があるの？地軸は23.44°傾いています。冬至には北半球が太陽からいちばん遠くへ傾き、1年で昼が最も短く夜が最も長くなります。",
  "왜 계절이 있을까요? 지구 자전축은 23.44° 기울어 있어요. 동지에는 북반구가 태양에서 가장 멀리 기울어서 낮이 가장 짧고 밤이 가장 길어요.",
  "Perché ci sono le stagioni? L'asse terrestre è inclinato di 23,44°. Al solstizio di dicembre l'emisfero nord è il più lontano dal Sole: il giorno più corto e la notte più lunga dell'anno.")
k("signals.ch2.title",
  "Mở thêm điều mới", "Open something new", "打开新东西", "Abrir algo nuevo", "कुछ नया खोलना", "افتحوا شيئًا جديدًا",
  "Ouvrir quelque chose de nouveau", "Abrir algo novo", "Открыть что-то новое", "新しいことをひらこう", "새로운 것 열기", "Aprire qualcosa di nuovo")
k("signals.ch2.goal",
  "Mỗi bước: một thành viên thử game chưa chơi bao giờ hoặc mở một chặng; Trái Đất của nhóm mở thêm một mục; nhóm hoàn thành một chặng; hoặc có thêm một bạn mới vào nhóm (chỉ tính một lần). Đủ {need} bước là giải mã.",
  "Each step: a member tries a game they never played or opens a stage; the group's Earth opens a new item; the group completes a stage; or a new friend joins the group (counted once). {need} steps decode the word.",
  "每一步：一名成员试玩从没玩过的游戏或开启一个阶段；小组的地球新开一项；小组完成一个阶段；或有新朋友加入小组（只算一次）。满 {need} 步即解开。",
  "Cada paso: un miembro prueba un juego que nunca jugó o abre una etapa; la Tierra del grupo abre algo nuevo; el grupo completa una etapa; o un amigo nuevo entra al grupo (cuenta una vez). Con {need} pasos se descifra.",
  "हर कदम: कोई सदस्य कभी न खेला गया गेम आज़माए या एक पड़ाव खोले; समूह की पृथ्वी पर कुछ नया खुले; समूह एक पड़ाव पूरा करे; या कोई नया दोस्त समूह में आए (एक बार गिना जाता है)। {need} कदम शब्द खोलते हैं।",
  "كل خطوة: عضو يجرب لعبة لم يلعبها قط أو يفتح مرحلة؛ أرض الفريق تفتح عنصرًا جديدًا؛ الفريق يُكمل مرحلة؛ أو ينضم صديق جديد (يُحتسب مرة واحدة). {need} خطوات تفك الكلمة.",
  "Chaque étape : un membre essaie un jeu jamais joué ou ouvre une étape ; la Terre du groupe ouvre un nouvel élément ; le groupe termine une étape ; ou un nouvel ami rejoint le groupe (compté une fois). {need} étapes décodent le mot.",
  "Cada passo: um membro testa um jogo que nunca jogou ou abre uma etapa; a Terra do grupo abre um item novo; o grupo conclui uma etapa; ou um amigo novo entra no grupo (conta uma vez). {need} passos decifram a palavra.",
  "Каждый шаг: участник пробует игру, в которую никогда не играл, или открывает этап; на Земле группы открывается новый пункт; группа проходит этап; или в группу вступает новый друг (считается один раз). {need} шага — слово расшифровано.",
  "1ステップ＝メンバーが遊んだことのないゲームを試す・ステージを開く、グループの地球に新しい項目が開く、グループがステージを完了する、または新しい仲間がグループに入る（1回だけ数えます）。{need}ステップで解読。",
  "한 걸음: 모둠원이 처음 해 보는 게임을 하거나 구간을 열기, 모둠 지구에 새 항목 열기, 모둠이 구간 완료, 또는 새 친구가 모둠에 들어오기(한 번만 쳐요). {need}걸음이면 풀려요.",
  "Ogni passo: un membro prova un gioco mai giocato o apre una tappa; la Terra del gruppo apre un nuovo elemento; il gruppo completa una tappa; o un nuovo amico entra nel gruppo (conta una volta). {need} passi decifrano la parola.")
k("signals.ch2.chip",
  "Lạ chưa: Trái Đất gần Mặt Trời nhất (cận nhật) đúng lúc Việt Nam đang lạnh nhất. Mùa do trục nghiêng, không do khoảng cách.",
  "Surprise: the Earth is closest to the Sun (perihelion) right when Việt Nam is coldest. Seasons come from the tilt, not the distance.",
  "想不到吧：地球离太阳最近（近日点）时，正是越南最冷的时候。季节来自地轴倾斜，而不是距离。",
  "Sorpresa: la Tierra está más cerca del Sol (perihelio) justo cuando Vietnam está más frío. Las estaciones vienen de la inclinación, no de la distancia.",
  "हैरानी की बात: पृथ्वी सूर्य के सबसे पास (उपसौर) ठीक तब होती है जब वियतनाम में सबसे ठंड होती है। मौसम झुकाव से बनते हैं, दूरी से नहीं।",
  "مفاجأة: تكون الأرض أقرب ما يكون إلى الشمس (الحضيض) حين تكون فيتنام في أبرد أيامها. الفصول من الميل لا من المسافة.",
  "Surprise : la Terre est au plus près du Soleil (périhélie) juste quand le Viêt Nam a le plus froid. Les saisons viennent de l'inclinaison, pas de la distance.",
  "Surpresa: a Terra fica mais perto do Sol (periélio) justo quando o Vietnã está mais frio. As estações vêm da inclinação, não da distância.",
  "Сюрприз: Земля ближе всего к Солнцу (перигелий) как раз тогда, когда во Вьетнаме холоднее всего. Времена года — от наклона, а не от расстояния.",
  "おどろき：地球が太陽にいちばん近づく（近日点）のは、ベトナムがいちばん寒い時期。季節は傾きで決まり、距離ではありません。",
  "신기하죠: 지구가 태양에 가장 가까울 때(근일점)가 바로 베트남이 가장 추운 때예요. 계절은 거리가 아니라 기울기 때문이에요.",
  "Sorpresa: la Terra è più vicina al Sole (perielio) proprio quando in Vietnam fa più freddo. Le stagioni dipendono dall'inclinazione, non dalla distanza.")
k("signals.ch3.title",
  "Chuỗi kiểm chứng", "Fact-check chain", "核实链", "Cadena de verificación", "जाँच की कड़ी", "سلسلة التحقق",
  "Chaîne de vérification", "Corrente de verificação", "Цепочка проверки", "確かめチェーン", "검증 사슬", "Catena di verifica")
k("signals.ch3.goal",
  "Mỗi ngày Chíp nhận 3 tin về vũ trụ, có 1 tin sai. Chọn tin sai rồi xem lời giải kèm nguồn. Tham gia đủ {need}/7 ngày là giải mã, đúng hay sai đều tính.",
  "Each day Chíp receives 3 pieces of news about space; 1 is wrong. Pick the wrong one, then read the answer with its source. Take part on {need} of 7 days to decode; right or wrong both count.",
  "Chíp 每天收到 3 条宇宙消息，其中 1 条是错的。选出错的那条，再看附带出处的解答。参与满 {need}/7 天即解开，对错都算。",
  "Cada día Chíp recibe 3 noticias del espacio; 1 es falsa. Elige la falsa y lee la explicación con su fuente. Participa {need} de 7 días para descifrar; aciertes o no, cuenta.",
  "हर दिन Chíp को अंतरिक्ष की 3 ख़बरें मिलती हैं; 1 ग़लत है। ग़लत चुनिए, फिर स्रोत सहित जवाब पढ़िए। 7 में से {need} दिन भाग लें तो शब्द खुलता है; सही हो या ग़लत, गिना जाता है।",
  "كل يوم يتلقى Chíp ثلاثة أخبار عن الفضاء، واحد منها خاطئ. اختر الخاطئ ثم اقرأ الشرح مع مصدره. شارك {need} من 7 أيام لتُفك الكلمة؛ الصواب والخطأ كلاهما يُحتسب.",
  "Chaque jour, Chíp reçoit 3 nouvelles de l'espace ; 1 est fausse. Choisissez la fausse, puis lisez l'explication avec sa source. Participez {need} jours sur 7 pour décoder ; juste ou faux, tout compte.",
  "Todo dia Chíp recebe 3 notícias do espaço; 1 é falsa. Escolha a falsa e leia a explicação com a fonte. Participe de {need} dos 7 dias para decifrar; certo ou errado, conta.",
  "Каждый день Chíp получает 3 новости о космосе; 1 неверная. Выберите неверную и прочитайте разбор с источником. Участвуйте {need} из 7 дней — и слово расшифровано; верно или нет — неважно.",
  "毎日 Chíp に宇宙のニュースが3つ届き、1つはまちがい。まちがいを選んで、出典つきの解説を読もう。7日のうち{need}日参加で解読。正解でも不正解でも数えます。",
  "Chíp은 매일 우주 소식 3개를 받는데 1개가 틀렸어요. 틀린 걸 고르고 출처가 있는 풀이를 읽어요. 7일 중 {need}일 참여하면 풀려요. 맞든 틀리든 다 쳐요.",
  "Ogni giorno Chíp riceve 3 notizie sullo spazio; 1 è sbagliata. Scegli quella sbagliata e leggi la spiegazione con la fonte. Partecipa {need} giorni su 7 per decifrare; giusto o sbagliato, conta.")
k("signals.ch3.chip",
  "Nhà khoa học không tin ngay: họ kiểm lại bằng số đo. Mình cũng làm vậy.",
  "Scientists don't believe things straight away: they check with measurements. So do we.",
  "科学家不会马上相信：他们用测量来核实。我们也一样。",
  "Los científicos no se lo creen a la primera: lo comprueban con mediciones. Nosotros también.",
  "वैज्ञानिक तुरंत यक़ीन नहीं करते: वे माप से जाँचते हैं। हम भी यही करते हैं।",
  "العلماء لا يصدّقون فورًا: يتحققون بالقياس. ونحن كذلك.",
  "Les scientifiques ne croient pas tout de suite : ils vérifient par la mesure. Nous aussi.",
  "Cientistas não acreditam de cara: eles conferem com medições. Nós também.",
  "Учёные не верят сразу: они проверяют измерениями. Мы тоже.",
  "科学者はすぐには信じません。測って確かめます。わたしたちも同じ。",
  "과학자는 바로 믿지 않아요. 측정으로 확인해요. 우리도 그래요.",
  "Gli scienziati non ci credono subito: controllano con le misure. Anche noi.")
k("signals.ch4.title",
  "Phòng thí nghiệm quỹ đạo", "Orbit lab", "轨道实验室", "Laboratorio de órbitas", "कक्षा प्रयोगशाला", "مختبر المدارات",
  "Labo des orbites", "Laboratório de órbitas", "Лаборатория орбит", "軌道ラボ", "궤도 실험실", "Laboratorio delle orbite")
k("signals.ch4.goal",
  "Tuần lễ Ba Vật Thể: thử cho ba ngôi sao kéo nhau trong phòng thí nghiệm. Có huy hiệu Nhà quỹ đạo là giải mã chữ cuối.",
  "Week of Three Bodies: let three stars pull on each other in the lab. The Orbit Maker badge decodes the last word.",
  "三个天体周：在实验室里让三颗星互相牵引。获得“轨道家”徽章即解开最后一个词。",
  "Semana de los Tres Cuerpos: deja que tres estrellas se atraigan en el laboratorio. La insignia Creador de órbitas descifra la última palabra.",
  "तीन पिंडों का सप्ताह: प्रयोगशाला में तीन तारों को एक-दूसरे को खींचने दीजिए। 'कक्षा निर्माता' बैज आख़िरी शब्द खोलता है।",
  "أسبوع الأجسام الثلاثة: دع ثلاثة نجوم يجذب بعضها بعضًا في المختبر. شارة «صانع المدارات» تفك الكلمة الأخيرة.",
  "Semaine des trois corps : laissez trois étoiles s'attirer dans le labo. Le badge Faiseur d'orbites décode le dernier mot.",
  "Semana dos Três Corpos: deixe três estrelas se atraírem no laboratório. O emblema Criador de órbitas decifra a última palavra.",
  "Неделя трёх светил: пусть три звезды притягивают друг друга в лаборатории. Значок «Мастер орбит» расшифровывает последнее слово.",
  "3つの天体ウィーク：ラボで3つの星を引き合わせてみよう。「軌道メーカー」バッジで最後の1語を解読。",
  "세 천체 주간: 실험실에서 별 세 개가 서로 당기게 해 보세요. '궤도 메이커' 배지를 받으면 마지막 단어가 풀려요.",
  "Settimana dei tre corpi: fai attrarre tre stelle nel laboratorio. Il distintivo Creatore di orbite decifra l'ultima parola.")
k("signals.ch4.chip",
  "Hai vật kéo nhau thì quỹ đạo tính trước được. Thêm vật thứ ba, mọi thứ khó đoán hẳn.",
  "With two bodies pulling on each other, the orbit can be worked out ahead. Add a third and it gets much harder to predict.",
  "两个天体互相吸引，轨道可以提前算出。加上第三个，就难预测多了。",
  "Con dos cuerpos que se atraen, la órbita se puede calcular. Con un tercero se vuelve mucho más difícil de predecir.",
  "दो पिंड एक-दूसरे को खींचें तो कक्षा पहले से निकाली जा सकती है। तीसरा जोड़िए, अनुमान बहुत मुश्किल हो जाता है।",
  "جسمان يتجاذبان يمكن حساب مدارهما مسبقًا. أضف ثالثًا فيصعب التنبؤ كثيرًا.",
  "Avec deux corps qui s'attirent, l'orbite se calcule d'avance. Ajoutez-en un troisième et tout devient bien plus dur à prévoir.",
  "Com dois corpos se atraindo, a órbita pode ser calculada antes. Com um terceiro, fica bem mais difícil prever.",
  "Если притягиваются два тела, орбиту можно рассчитать заранее. Добавьте третье — и предсказать гораздо труднее.",
  "2つの天体なら軌道は前もって計算できます。3つ目が加わると、ぐっと予測しにくくなります。",
  "두 천체가 서로 당기면 궤도를 미리 계산할 수 있어요. 세 번째가 들어오면 훨씬 예측하기 어려워져요.",
  "Con due corpi che si attraggono l'orbita si calcola in anticipo. Aggiungine un terzo e diventa molto più difficile da prevedere.")
k("signals.ch4.event",
  "Tuần lễ Ba Vật Thể", "Week of Three Bodies", "三个天体周", "Semana de los Tres Cuerpos", "तीन पिंडों का सप्ताह", "أسبوع الأجسام الثلاثة",
  "Semaine des trois corps", "Semana dos Três Corpos", "Неделя трёх светил", "3つの天体ウィーク", "세 천체 주간", "Settimana dei tre corpi")
k("signals.ch4.lab",
  "Vào phòng thí nghiệm", "Open the lab", "进入实验室", "Abrir el laboratorio", "प्रयोगशाला खोलें", "افتح المختبر",
  "Ouvrir le labo", "Abrir o laboratório", "Открыть лабораторию", "ラボをひらく", "실험실 열기", "Apri il laboratorio")
k("signals.ch4.preparing",
  "Đang chuẩn bị", "Being prepared", "准备中", "En preparación", "तैयारी चल रही है", "قيد التحضير", "En préparation", "Em preparação", "Готовится", "準備中", "준비 중", "In preparazione")
k("signals.ship.me",
  "Của riêng bạn", "Just you", "你自己", "Solo tú", "सिर्फ़ आप", "أنت وحدك", "Vous seul", "Só você", "Только вы", "あなただけ", "나 혼자", "Solo tu")
k("signals.ship.family",
  "Gia đình", "Family", "家庭", "Familia", "परिवार", "العائلة", "Famille", "Família", "Семья", "家族", "가족", "Famiglia")
k("signals.fire",
  "{n}/{target} đốm lửa", "{n}/{target} sparks", "{n}/{target} 点火花", "{n}/{target} chispas", "{n}/{target} चिंगारियाँ", "{n}/{target} شرارة",
  "{n}/{target} étincelles", "{n}/{target} faíscas", "{n}/{target} искр", "火花 {n}/{target}", "불씨 {n}/{target}", "{n}/{target} scintille")
k("signals.fireToday",
  "Hôm nay bạn góp {n}/{cap}", "You added {n}/{cap} today", "今天你贡献了 {n}/{cap}", "Hoy aportaste {n}/{cap}", "आज आपने {n}/{cap} जोड़ीं", "أضفت اليوم {n}/{cap}",
  "Aujourd'hui : {n}/{cap}", "Hoje você somou {n}/{cap}", "Сегодня вы добавили {n}/{cap}", "今日のあなた {n}/{cap}", "오늘 내 불씨 {n}/{cap}", "Oggi hai aggiunto {n}/{cap}")
k("signals.steps",
  "{n}/{need} bước", "{n}/{need} steps", "{n}/{need} 步", "{n}/{need} pasos", "{n}/{need} कदम", "{n}/{need} خطوات",
  "{n}/{need} étapes", "{n}/{need} passos", "{n}/{need} шагов", "{n}/{need} ステップ", "{n}/{need}걸음", "{n}/{need} passi")
k("signals.days",
  "{n}/{need} ngày tham gia", "{n}/{need} days taken part", "参与 {n}/{need} 天", "{n}/{need} días participados", "{n}/{need} दिन भाग लिया", "{n}/{need} أيام مشاركة",
  "{n}/{need} jours de participation", "{n}/{need} dias de participação", "{n}/{need} дней участия", "参加 {n}/{need} 日", "참여 {n}/{need}일", "{n}/{need} giorni di partecipazione")
k("signals.orbitHolders",
  "{n} thành viên có huy hiệu Nhà quỹ đạo", "{n} members have the Orbit Maker badge", "{n} 名成员获得“轨道家”徽章", "{n} miembros tienen la insignia Creador de órbitas",
  "{n} सदस्यों के पास 'कक्षा निर्माता' बैज है", "{n} أعضاء لديهم شارة «صانع المدارات»", "{n} membres ont le badge Faiseur d'orbites", "{n} membros têm o emblema Criador de órbitas",
  "Значок «Мастер орбит» у {n} участников", "「軌道メーカー」バッジ {n}人", "'궤도 메이커' 배지 {n}명", "{n} membri hanno il distintivo Creatore di orbite")
k("signals.play",
  "Chơi một game", "Play a game", "玩一局游戏", "Jugar un juego", "एक गेम खेलें", "العب لعبة", "Jouer à un jeu", "Jogar um jogo", "Сыграть в игру", "ゲームで遊ぶ", "게임 하기", "Gioca a un gioco")
k("signals.signIn",
  "Đăng nhập để lưu tiến độ của bạn và của nhóm. Chưa đăng nhập vẫn xem được lịch.",
  "Sign in to keep your and your group's progress. You can see the calendar without signing in.",
  "登录以保存你和小组的进度。不登录也能查看日程。",
  "Inicia sesión para guardar tu progreso y el de tu grupo. Sin sesión también puedes ver el calendario.",
  "अपनी और समूह की प्रगति सहेजने के लिए साइन इन करें। बिना साइन इन के भी कैलेंडर देख सकते हैं।",
  "سجّل الدخول لحفظ تقدّمك وتقدّم فريقك. يمكنك رؤية التقويم دون تسجيل الدخول.",
  "Connectez-vous pour garder votre progression et celle du groupe. Le calendrier se voit sans connexion.",
  "Entre para guardar seu progresso e o do grupo. Dá para ver o calendário sem entrar.",
  "Войдите, чтобы сохранять свой прогресс и прогресс группы. Календарь виден и без входа.",
  "ログインすると、あなたとグループの進みぐあいが保存されます。ログインしなくても日程は見られます。",
  "로그인하면 나와 모둠의 진행이 저장돼요. 로그인하지 않아도 일정은 볼 수 있어요.",
  "Accedi per salvare i tuoi progressi e quelli del gruppo. Il calendario si vede anche senza accesso.")
k("signals.signInCta",
  "Đăng nhập", "Sign in", "登录", "Iniciar sesión", "साइन इन", "تسجيل الدخول", "Se connecter", "Entrar", "Войти", "ログイン", "로그인", "Accedi")
k("signals.noGroup",
  "Bạn đang giải mã một mình. Lập nhóm với bạn bè hoặc gia đình để cùng góp lửa.",
  "You're decoding on your own. Make a group with friends or family to add sparks together.",
  "你正在独自解码。和朋友或家人建个小组，一起添火花吧。",
  "Estás descifrando solo. Crea un grupo con amigos o familia para sumar chispas juntos.",
  "आप अकेले खोल रहे हैं। दोस्तों या परिवार के साथ समूह बनाइए और साथ में चिंगारियाँ जोड़िए।",
  "أنت تفك الرموز وحدك. أنشئ فريقًا مع الأصدقاء أو العائلة لتضيفوا الشرر معًا.",
  "Vous décodez seul. Créez un groupe avec des amis ou la famille pour ajouter des étincelles ensemble.",
  "Você está decifrando sozinho. Crie um grupo com amigos ou família para somar faíscas juntos.",
  "Вы расшифровываете в одиночку. Создайте группу с друзьями или семьёй, чтобы добавлять искры вместе.",
  "今はひとりで解読中。友だちや家族とグループをつくって、いっしょに火花を集めよう。",
  "지금은 혼자 풀고 있어요. 친구나 가족과 모둠을 만들어 같이 불씨를 모아요.",
  "Stai decifrando da solo. Crea un gruppo con amici o famiglia per aggiungere scintille insieme.")
k("signals.makeGroup",
  "Lập nhóm", "Make a group", "建小组", "Crear grupo", "समूह बनाएँ", "أنشئ فريقًا", "Créer un groupe", "Criar grupo", "Создать группу", "グループをつくる", "모둠 만들기", "Crea un gruppo")
k("signals.unavailable",
  "Chưa đọc được tiến độ lúc này. Lịch vẫn đúng; tải lại sau ít phút nhé.",
  "Progress can't be read right now. The calendar is still right; reload in a few minutes.",
  "暂时读不到进度。日程依然准确，过几分钟再刷新吧。",
  "Ahora no se puede leer el progreso. El calendario sigue bien; recarga en unos minutos.",
  "अभी प्रगति पढ़ी नहीं जा सकी। कैलेंडर सही है; कुछ मिनट बाद फिर लोड करें।",
  "تعذّرت قراءة التقدّم الآن. التقويم صحيح؛ أعد التحميل بعد دقائق.",
  "La progression n'est pas lisible pour le moment. Le calendrier reste juste ; rechargez dans quelques minutes.",
  "Não deu para ler o progresso agora. O calendário continua certo; recarregue em alguns minutos.",
  "Сейчас прогресс не читается. Календарь верный; обновите страницу через несколько минут.",
  "いまは進みぐあいを読めません。日程は正しいので、数分後に再読み込みしてください。",
  "지금은 진행 상황을 못 읽었어요. 일정은 맞아요. 몇 분 뒤 새로고침해 주세요.",
  "Ora non si riesce a leggere il progresso. Il calendario è giusto; ricarica tra qualche minuto.")
k("signals.retry",
  "Thử lại", "Try again", "重试", "Reintentar", "फिर कोशिश करें", "أعد المحاولة", "Réessayer", "Tentar de novo", "Повторить", "もう一度", "다시 시도", "Riprova")
k("signals.sky.title",
  "Hẹn giờ trên trời (không bắt buộc)", "Sky appointments (optional)", "天象约定（可选）", "Citas en el cielo (opcional)", "आसमान की मुलाक़ातें (वैकल्पिक)", "مواعيد في السماء (اختيارية)",
  "Rendez-vous dans le ciel (facultatif)", "Encontros no céu (opcional)", "Встречи на небе (по желанию)", "空のお約束（自由参加）", "하늘 약속 (선택)", "Appuntamenti in cielo (facoltativi)")
k("signals.sky.note",
  "Có mặt đúng giờ là phần thêm cho vui, có huy hiệu Tôi đã ở đó. Giải mã chương không cần thức khuya; trẻ em cứ ngủ ngon.",
  "Being there on time is an extra, with the \"I was there\" badge. Decoding a chapter never needs staying up; children, sleep well.",
  "准点到场只是额外的乐趣，有“我在现场”徽章。解开章节不需要熬夜，小朋友安心睡吧。",
  "Estar a la hora es un extra, con la insignia «Yo estuve ahí». Descifrar un capítulo nunca exige trasnochar; niños, a dormir tranquilos.",
  "समय पर मौजूद रहना एक अतिरिक्त मज़ा है, 'मैं वहाँ था' बैज के साथ। अध्याय खोलने के लिए जागना कभी ज़रूरी नहीं; बच्चे आराम से सोएँ।",
  "الحضور في الموعد إضافة ممتعة مع شارة «كنت هناك». فك الفصل لا يحتاج إلى السهر أبدًا؛ نوم هانئ للأطفال.",
  "Être là à l'heure est un bonus, avec le badge « J'y étais ». Décoder un chapitre n'exige jamais de veiller ; les enfants, dormez bien.",
  "Estar lá na hora é um extra, com o emblema \"Eu estava lá\". Decifrar um capítulo nunca exige ficar acordado; crianças, durmam bem.",
  "Быть вовремя — приятный бонус со значком «Я был там». Чтобы расшифровать главу, не нужно не спать; дети, спите спокойно.",
  "時間ぴったりに見るのはおまけの楽しみ（「その場にいた」バッジつき）。章の解読に夜ふかしは要りません。子どもはぐっすり寝てね。",
  "제시간에 보는 건 덤이에요('그 자리에 있었어요' 배지). 장을 푸는 데 밤샘은 필요 없어요. 어린이는 푹 자요.",
  "Esserci all'ora giusta è un extra, con il distintivo «Io c'ero». Decifrare un capitolo non richiede mai di fare tardi; bambini, dormite sereni.")
k("signals.sky.solstice",
  "Đông chí: đêm dài nhất năm", "December solstice: the longest night", "冬至：一年中最长的夜", "Solsticio de diciembre: la noche más larga",
  "दिसंबर अयनांत: साल की सबसे लंबी रात", "انقلاب ديسمبر: أطول ليلة", "Solstice de décembre : la nuit la plus longue", "Solstício de dezembro: a noite mais longa",
  "Декабрьское солнцестояние: самая длинная ночь", "冬至：1年でいちばん長い夜", "동지: 가장 긴 밤", "Solstizio di dicembre: la notte più lunga")
k("signals.sky.perihelion",
  "Trái Đất gần Mặt Trời nhất (cận nhật)", "Earth closest to the Sun (perihelion)", "地球离太阳最近（近日点）", "La Tierra más cerca del Sol (perihelio)",
  "पृथ्वी सूर्य के सबसे पास (उपसौर)", "الأرض في أقرب نقطة من الشمس (الحضيض)", "La Terre au plus près du Soleil (périhélie)", "A Terra mais perto do Sol (periélio)",
  "Земля ближе всего к Солнцу (перигелий)", "地球が太陽にいちばん近い（近日点）", "지구가 태양에 가장 가까워요 (근일점)", "La Terra più vicina al Sole (perielio)")
k("signals.sky.meteors",
  "Mưa sao băng Quadrantids, đỉnh khoảng 3–4/1", "Quadrantid meteors, peak around 3–4 Jan", "象限仪座流星雨，极大约在1月3–4日", "Lluvia de Cuadrántidas, máximo hacia el 3–4 de enero",
  "क्वाड्रेंटिड उल्का वर्षा, चरम लगभग 3–4 जनवरी", "زخات الربعيات، ذروتها نحو 3–4 يناير", "Quadrantides, pic vers le 3–4 janvier", "Chuva Quadrântidas, pico por volta de 3–4 de janeiro",
  "Квадрантиды, пик около 3–4 января", "しぶんぎ座流星群、極大は1月3〜4日ごろ", "사분의자리 유성우, 극대는 1월 3–4일쯤", "Quadrantidi, picco intorno al 3–4 gennaio")
k("signals.sky.error",
  "±{n} phút", "±{n} min", "±{n} 分钟", "±{n} min", "±{n} मिनट", "±{n} دقيقة", "±{n} min", "±{n} min", "±{n} мин", "±{n}分", "±{n}분", "±{n} min")
k("signals.sky.vn",
  "giờ Việt Nam", "Việt Nam time", "越南时间", "hora de Vietnam", "वियतनाम समय", "بتوقيت فيتنام", "heure du Viêt Nam", "horário do Vietnã", "время Вьетнама", "ベトナム時間", "베트남 시간", "ora del Vietnam")
k("signals.fermi.title",
  "Dấu hỏi ở giữa", "The question mark in the middle", "中间的问号", "El signo de interrogación del centro", "बीच का प्रश्नचिह्न", "علامة الاستفهام في الوسط",
  "Le point d'interrogation du milieu", "O ponto de interrogação do meio", "Вопросительный знак в центре", "まんなかの「？」", "가운데 물음표", "Il punto interrogativo al centro")
k("signals.fermi.locked",
  "Ngày 14/01, dấu hỏi sẽ thành một câu hỏi.", "On 14 January the question mark becomes a question.", "1月14日，问号会变成一个问题。", "El 14 de enero el signo se convierte en una pregunta.",
  "14 जनवरी को प्रश्नचिह्न एक सवाल बन जाएगा।", "في 14 يناير تصبح العلامة سؤالًا.", "Le 14 janvier, le point d'interrogation devient une question.", "Em 14 de janeiro o ponto vira uma pergunta.",
  "14 января знак станет вопросом.", "1月14日、「？」がひとつの問いになります。", "1월 14일, 물음표가 질문이 돼요.", "Il 14 gennaio il punto interrogativo diventa una domanda.")
k("signals.fermi.question",
  "Vũ trụ rộng thế, sao chưa ai gọi mình?", "The universe is so big, so why hasn't anyone called us?", "宇宙这么大，为什么还没有谁联系我们？", "El universo es tan grande… ¿por qué nadie nos ha llamado?",
  "ब्रह्मांड इतना बड़ा है, फिर किसी ने हमें पुकारा क्यों नहीं?", "الكون واسع جدًا، فلماذا لم يتصل بنا أحد؟", "L'univers est si grand, pourquoi personne ne nous a appelés ?", "O universo é tão grande; por que ninguém nos chamou?",
  "Вселенная такая большая — почему же нам никто не позвонил?", "宇宙はこんなに広いのに、なぜ誰からも連絡がないの？", "우주가 이렇게 넓은데, 왜 아무도 우리를 부르지 않았을까요?", "L'universo è così grande: perché nessuno ci ha chiamati?")
k("signals.fermi.note",
  "Nhà vật lý Enrico Fermi hỏi câu này năm 1950; người ta gọi là nghịch lý Fermi. Chưa ai biết câu trả lời, và đó là phần thú vị.",
  "Physicist Enrico Fermi asked this in 1950; it is called the Fermi paradox. Nobody knows the answer yet, and that's the fun part.",
  "物理学家恩里科·费米在 1950 年提出这个问题，人们称之为费米悖论。还没有人知道答案，这正是有趣之处。",
  "El físico Enrico Fermi lo preguntó en 1950; se llama paradoja de Fermi. Nadie sabe aún la respuesta, y eso es lo divertido.",
  "भौतिकविद एनरिको फ़र्मी ने 1950 में यह पूछा था; इसे फ़र्मी विरोधाभास कहते हैं। अभी किसी को जवाब नहीं पता, यही मज़ेदार है।",
  "طرح الفيزيائي إنريكو فيرمي هذا السؤال عام 1950، ويُسمّى مفارقة فيرمي. لا أحد يعرف الجواب بعد، وهذا هو الممتع.",
  "Le physicien Enrico Fermi l'a demandé en 1950 ; c'est le paradoxe de Fermi. Personne ne connaît encore la réponse, et c'est ça qui est amusant.",
  "O físico Enrico Fermi perguntou isso em 1950; é o paradoxo de Fermi. Ninguém sabe a resposta ainda, e essa é a graça.",
  "Физик Энрико Ферми задал этот вопрос в 1950 году; это называют парадоксом Ферми. Ответа пока никто не знает — в этом и интерес.",
  "物理学者エンリコ・フェルミが1950年に問いかけた、フェルミのパラドックス。答えはまだ誰も知りません。そこがおもしろいところ。",
  "물리학자 엔리코 페르미가 1950년에 던진 질문으로, 페르미 역설이라고 해요. 아직 아무도 답을 몰라요. 그래서 재미있죠.",
  "Il fisico Enrico Fermi se lo chiese nel 1950; si chiama paradosso di Fermi. Nessuno conosce ancora la risposta, ed è questo il bello.")
k("signals.fermi.answer",
  "Viết suy nghĩ của bạn", "Write what you think", "写下你的想法", "Escribe lo que piensas", "अपनी सोच लिखिए", "اكتب ما تفكر فيه",
  "Écrire ce que vous en pensez", "Escreva o que você acha", "Написать, что вы думаете", "考えを書いてみる", "내 생각 쓰기", "Scrivi cosa ne pensi")
k("signals.done.title",
  "Giải mã Bốn tín hiệu", "Four Signals decoded", "四个信号已解开", "Cuatro señales descifradas", "चारों संकेत खुल गए", "فُكّت الإشارات الأربع",
  "Quatre signaux décodés", "Quatro sinais decifrados", "Четыре сигнала расшифрованы", "4つのシグナル解読", "네 신호 해독 완료", "Quattro segnali decifrati")
k("signals.done.body",
  "Bạn có huy hiệu Giải mã Bốn tín hiệu. Trái Đất của nhóm đủ 4 chữ có thêm chảo ăng-ten 📡.",
  "You have the Four Signals badge. The Earth of a group with all 4 words gets a dish antenna 📡.",
  "你获得了“四个信号”徽章。集齐 4 个词的小组，地球上会多一个碟形天线 📡。",
  "Tienes la insignia Cuatro señales. La Tierra de un grupo con las 4 palabras gana una antena parabólica 📡.",
  "आपको 'चार संकेत' बैज मिला। चारों शब्द वाले समूह की पृथ्वी पर डिश एंटीना 📡 लगता है।",
  "حصلت على شارة «أربع إشارات». أرض الفريق الذي يملك الكلمات الأربع تحصل على هوائي طبقي 📡.",
  "Vous avez le badge Quatre signaux. La Terre d'un groupe qui a les 4 mots reçoit une antenne parabolique 📡.",
  "Você tem o emblema Quatro sinais. A Terra de um grupo com as 4 palavras ganha uma antena parabólica 📡.",
  "У вас значок «Четыре сигнала». Земля группы со всеми 4 словами получает антенну-тарелку 📡.",
  "「4つのシグナル」バッジを獲得。4語そろったグループの地球にはパラボラアンテナ 📡 が立ちます。",
  "'네 신호' 배지를 받았어요. 네 단어를 모은 모둠의 지구에는 접시 안테나 📡가 생겨요.",
  "Hai il distintivo Quattro segnali. La Terra di un gruppo con tutte e 4 le parole riceve un'antenna parabolica 📡.")
k("signals.decor",
  "Chảo ăng-ten Bốn tín hiệu", "Four Signals dish antenna", "四个信号碟形天线", "Antena de Cuatro señales", "चार संकेत डिश एंटीना", "هوائي أربع إشارات",
  "Antenne Quatre signaux", "Antena Quatro sinais", "Антенна «Четыре сигнала»", "4つのシグナルのアンテナ", "네 신호 접시 안테나", "Antenna Quattro segnali")
k("signals.next.title",
  "Tín hiệu tiếp theo: đêm Mùng 1 Tết", "Next signal: the night of Tết's first day", "下一个信号：春节初一之夜", "Próxima señal: la noche del primer día del Tết",
  "अगला संकेत: तेत के पहले दिन की रात", "الإشارة التالية: ليلة أول أيام تيت", "Prochain signal : la nuit du premier jour du Têt", "Próximo sinal: a noite do primeiro dia do Tết",
  "Следующий сигнал: ночь первого дня Тета", "次のシグナル：テト元日の夜", "다음 신호: 뗏 첫날 밤", "Prossimo segnale: la notte del primo giorno del Tết")
k("signals.next.body",
  "Nhật thực hình khuyên lúc {time} giờ Việt Nam, thấy ở Nam Mỹ, Đại Tây Dương và Tây Phi (Việt Nam không thấy). Hẹn nhau ở sự kiện Tết nhé.",
  "An annular solar eclipse at {time} Việt Nam time, seen from South America, the Atlantic and West Africa (not from Việt Nam). See you at the Tết event.",
  "越南时间 {time} 发生日环食，在南美、大西洋和西非可见（越南看不到）。春节活动见！",
  "Un eclipse anular a las {time}, hora de Vietnam, visible desde Sudamérica, el Atlántico y África occidental (no desde Vietnam). Nos vemos en el evento del Tết.",
  "वियतनाम समय {time} पर वलयाकार सूर्यग्रहण, दक्षिण अमेरिका, अटलांटिक और पश्चिम अफ़्रीका से दिखेगा (वियतनाम से नहीं)। तेत इवेंट में मिलते हैं।",
  "كسوف حلقي للشمس عند {time} بتوقيت فيتنام، يُرى من أمريكا الجنوبية والأطلسي وغرب أفريقيا (لا يُرى من فيتنام). نلتقي في فعالية تيت.",
  "Une éclipse annulaire à {time}, heure du Viêt Nam, visible d'Amérique du Sud, de l'Atlantique et d'Afrique de l'Ouest (pas du Viêt Nam). Rendez-vous à l'événement du Têt.",
  "Um eclipse anular às {time}, horário do Vietnã, visível da América do Sul, do Atlântico e da África Ocidental (não do Vietnã). Até o evento do Tết.",
  "Кольцеобразное солнечное затмение в {time} по времени Вьетнама, видно из Южной Америки, Атлантики и Западной Африки (не из Вьетнама). Встретимся на событии Тета.",
  "ベトナム時間 {time} に金環日食。南米・大西洋・西アフリカで見られます（ベトナムからは見えません）。テトのイベントで会いましょう。",
  "베트남 시간 {time}에 금환일식이 있어요. 남아메리카, 대서양, 서아프리카에서 보여요(베트남에서는 안 보여요). 뗏 이벤트에서 만나요.",
  "Un'eclissi anulare alle {time}, ora del Vietnam, visibile da Sud America, Atlantico e Africa occidentale (non dal Vietnam). Ci vediamo all'evento del Tết.")
k("signals.next.open",
  "Xem sự kiện Tết", "See the Tết event", "查看春节活动", "Ver el evento del Tết", "तेत इवेंट देखें", "اعرض فعالية تيت",
  "Voir l'événement du Têt", "Ver o evento do Tết", "Открыть событие Тета", "テトのイベントを見る", "뗏 이벤트 보기", "Vedi l'evento del Tết")
k("signals.share",
  "Chia sẻ chữ này", "Share this word", "分享这个词", "Compartir esta palabra", "यह शब्द साझा करें", "شارك هذه الكلمة",
  "Partager ce mot", "Compartilhar esta palavra", "Поделиться словом", "この言葉をシェア", "이 단어 공유", "Condividi questa parola")
k("signals.shareText",
  "Mình vừa giải mã chữ “{word}” trong Bốn tín hiệu trên Game9K!", "I just decoded the word “{word}” in Four Signals on Game9K!",
  "我在 Game9K 的“四个信号”里解开了“{word}”！", "¡Acabo de descifrar la palabra «{word}» en Cuatro señales de Game9K!",
  "मैंने Game9K के 'चार संकेत' में “{word}” शब्द खोल लिया!", "فككت للتو كلمة «{word}» في «أربع إشارات» على Game9K!",
  "Je viens de décoder le mot « {word} » dans Quatre signaux sur Game9K !", "Acabei de decifrar a palavra “{word}” em Quatro sinais no Game9K!",
  "Я расшифровал слово «{word}» в «Четырёх сигналах» на Game9K!", "Game9K の「4つのシグナル」で「{word}」を解読したよ！",
  "Game9K '네 신호'에서 “{word}” 단어를 풀었어요!", "Ho appena decifrato la parola «{word}» in Quattro segnali su Game9K!")
k("signals.banner.before",
  "Bắt đầu đêm Đông chí, 21/12", "Starts on the solstice night, 21 Dec", "冬至之夜开始（12月21日）", "Empieza la noche del solsticio, 21 dic",
  "शीत अयनांत की रात शुरू, 21 दिसंबर", "تبدأ ليلة الانقلاب، 21 ديسمبر", "Commence la nuit du solstice, 21 déc.", "Começa na noite do solstício, 21 dez",
  "Начало в ночь солнцестояния, 21 декабря", "冬至の夜スタート（12/21）", "동지 밤에 시작, 12/21", "Inizia la notte del solstizio, 21 dic")
k("signals.banner.open",
  "Xem tín hiệu", "See the signal", "查看信号", "Ver la señal", "संकेत देखें", "اعرض الإشارة", "Voir le signal", "Ver o sinal", "Смотреть сигнал", "シグナルを見る", "신호 보기", "Vedi il segnale")
k("signals.letters",
  "{n}/4 chữ", "{n}/4 words", "{n}/4 个词", "{n}/4 palabras", "{n}/4 शब्द", "{n}/4 كلمات", "{n}/4 mots", "{n}/4 palavras", "{n}/4 слов", "{n}/4 語", "{n}/4 단어", "{n}/4 parole")
k("signals.sources",
  "Nguồn số liệu", "Sources", "数据来源", "Fuentes", "स्रोत", "المصادر", "Sources", "Fontes", "Источники", "出典", "출처", "Fonti")
k("signals.sources.body",
  "Giờ Đông chí, cận nhật, nhật thực: tính bằng mã Hẹn giờ thiên văn (phần tử quỹ đạo NASA JPL; bảng nhật thực NASA GSFC). Mưa sao băng: lịch IMO.",
  "Solstice, perihelion and eclipse times: computed by the sky-appointment code (NASA JPL orbital elements; NASA GSFC eclipse tables). Meteor shower: IMO calendar.",
  "冬至、近日点和日食时间：由“天象约定”代码计算（NASA JPL 轨道根数；NASA GSFC 日食表）。流星雨：IMO 日历。",
  "Solsticio, perihelio y eclipse: calculados con el código de citas del cielo (elementos orbitales NASA JPL; tablas de eclipses NASA GSFC). Lluvia de meteoros: calendario IMO.",
  "अयनांत, उपसौर और ग्रहण के समय: आसमान-मुलाक़ात कोड से निकाले गए (NASA JPL कक्षीय तत्व; NASA GSFC ग्रहण तालिका)। उल्का वर्षा: IMO कैलेंडर।",
  "أوقات الانقلاب والحضيض والكسوف: محسوبة بشيفرة مواعيد السماء (عناصر مدارية من NASA JPL؛ جداول كسوف NASA GSFC). زخات الشهب: تقويم IMO.",
  "Solstice, périhélie et éclipse : calculés par le code des rendez-vous du ciel (éléments orbitaux NASA JPL ; tables d'éclipses NASA GSFC). Pluie d'étoiles filantes : calendrier IMO.",
  "Solstício, periélio e eclipse: calculados pelo código dos encontros no céu (elementos orbitais NASA JPL; tabelas de eclipses NASA GSFC). Chuva de meteoros: calendário IMO.",
  "Солнцестояние, перигелий и затмение: расчёт кода «встреч на небе» (орбитальные элементы NASA JPL; таблицы затмений NASA GSFC). Метеорный поток: календарь IMO.",
  "冬至・近日点・日食の時刻：空のお約束のコードで計算（NASA JPL の軌道要素、NASA GSFC の日食表）。流星群：IMO カレンダー。",
  "동지·근일점·일식 시각: 하늘 약속 코드로 계산(NASA JPL 궤도 요소, NASA GSFC 일식표). 유성우: IMO 달력.",
  "Solstizio, perielio ed eclissi: calcolati dal codice degli appuntamenti in cielo (elementi orbitali NASA JPL; tabelle delle eclissi NASA GSFC). Sciame meteorico: calendario IMO.")
k("signals.group.open",
  "Xem cả chiến dịch", "See the whole campaign", "查看整个活动", "Ver toda la campaña", "पूरा अभियान देखें", "اعرض الحملة كاملة",
  "Voir toute la campagne", "Ver a campanha toda", "Вся кампания", "キャンペーン全体を見る", "캠페인 전체 보기", "Vedi tutta la campagna")
k("badge.fourSignals.name",
  "Giải mã Bốn tín hiệu", "Four Signals decoder", "四个信号解码者", "Descifrador de Cuatro señales", "चार संकेत डिकोडर", "فاكّ الإشارات الأربع",
  "Décodeur des Quatre signaux", "Decifrador dos Quatro sinais", "Расшифровщик «Четырёх сигналов»", "4つのシグナル解読者", "네 신호 해독가", "Decifratore dei Quattro segnali")
k("badge.fourSignals.desc",
  "Giải mã đủ 4 chữ của chiến dịch Bốn tín hiệu (21/12/2026 – 17/01/2027).",
  "Decode all 4 words of the Four Signals campaign (21 Dec 2026 – 17 Jan 2027).",
  "解开“四个信号”活动的全部 4 个词（2026/12/21 – 2027/1/17）。",
  "Descifra las 4 palabras de la campaña Cuatro señales (21 dic 2026 – 17 ene 2027).",
  "'चार संकेत' अभियान के चारों शब्द खोलें (21 दिसंबर 2026 – 17 जनवरी 2027)।",
  "فك الكلمات الأربع في حملة «أربع إشارات» (21 ديسمبر 2026 – 17 يناير 2027).",
  "Décodez les 4 mots de la campagne Quatre signaux (21 déc. 2026 – 17 janv. 2027).",
  "Decifre as 4 palavras da campanha Quatro sinais (21 dez 2026 – 17 jan 2027).",
  "Расшифруйте все 4 слова кампании «Четыре сигнала» (21.12.2026 – 17.01.2027).",
  "「4つのシグナル」キャンペーンの4語をすべて解読（2026/12/21〜2027/1/17）。",
  "'네 신호' 캠페인의 네 단어를 모두 풀기 (2026/12/21 – 2027/1/17).",
  "Decifra tutte e 4 le parole della campagna Quattro segnali (21 dic 2026 – 17 gen 2027).")


# ── Đợt B · chương 3 ──
k("signals.quiz.prompt",
  "Tin nào sai?", "Which one is wrong?", "哪条是错的？", "¿Cuál es falsa?", "कौन-सी ग़लत है?", "أيّها خاطئ؟", "Laquelle est fausse ?", "Qual é a falsa?", "Какая неверна?", "まちがいはどれ？", "어느 게 틀렸을까요?", "Quale è sbagliata?")
k("signals.quiz.today",
  "Hôm nay", "Today", "今天", "Hoy", "आज", "اليوم", "Aujourd'hui", "Hoje", "Сегодня", "今日", "오늘", "Oggi")
k("signals.quiz.catchup",
  "Làm bù ngày {date}", "Catch up: {date}", "补做 {date}", "Recuperar: {date}", "छूटा दिन: {date}", "تعويض: {date}", "Rattraper : {date}", "Recuperar: {date}", "Наверстать: {date}", "{date} のぶん", "{date} 몫 하기", "Recupera: {date}")
k("signals.quiz.right",
  "Chính xác! Đây là tin sai.", "Spot on! This is the wrong one.", "答对了！这条是错的。", "¡Exacto! Esta es la falsa.", "बिल्कुल सही! यही ग़लत है।", "أحسنت! هذا هو الخاطئ.", "Exact ! C'est la fausse.", "Isso! Esta é a falsa.", "Точно! Вот неверная.", "正解！これがまちがい。", "정답! 이게 틀린 소식이에요.", "Esatto! È questa quella sbagliata.")
k("signals.quiz.notQuite",
  "Chưa đúng, không sao: tin sai là tin được đánh dấu.", "Not this time, that's fine: the wrong one is marked.", "没猜中也没关系：错的那条已标出。", "Esta vez no, no pasa nada: la falsa está marcada.", "इस बार नहीं, कोई बात नहीं: ग़लत वाली चिह्नित है।", "ليس هذه المرة، لا بأس: الخاطئ مُعلَّم.", "Pas cette fois, ce n'est pas grave : la fausse est marquée.", "Não foi dessa vez, tudo bem: a falsa está marcada.", "Не угадали — не страшно: неверная отмечена.", "おしい、だいじょうぶ。まちがいに印がついています。", "아쉽지만 괜찮아요. 틀린 소식에 표시했어요.", "Non stavolta, nessun problema: quella sbagliata è segnata.")
k("signals.quiz.counted",
  "Đã tính một ngày tham gia, đúng hay sai đều tính.", "One day taken part counted, right or wrong.", "已记一天参与，对错都算。", "Cuenta como un día de participación, aciertes o no.", "एक दिन की भागीदारी गिनी गई, सही हो या ग़लत।", "احتُسب يوم مشاركة، صوابًا كان أم خطأ.", "Un jour de participation compté, juste ou faux.", "Um dia de participação contado, certo ou errado.", "День участия засчитан, верно или нет.", "参加1日ぶんをカウント。正解でも不正解でも。", "참여 하루로 쳤어요. 맞든 틀리든요.", "Un giorno di partecipazione contato, giusto o sbagliato.")
k("signals.quiz.source",
  "Nguồn", "Source", "出处", "Fuente", "स्रोत", "المصدر", "Source", "Fonte", "Источник", "出典", "출처", "Fonte")
k("signals.quiz.check",
  "Tự kiểm", "Check it yourself", "自己核实", "Compruébalo tú", "ख़ुद जाँचें", "تحقّق بنفسك", "Vérifiez vous-même", "Confira você mesmo", "Проверьте сами", "自分で確かめる", "직접 확인", "Verifica da te")
k("signals.quiz.openMap",
  "Mở bản đồ Hệ Mặt Trời", "Open the Solar System map", "打开太阳系地图", "Abrir el mapa del Sistema Solar", "सौरमंडल का नक़्शा खोलें", "افتح خريطة المجموعة الشمسية", "Ouvrir la carte du Système solaire", "Abrir o mapa do Sistema Solar", "Открыть карту Солнечной системы", "太陽系マップをひらく", "태양계 지도 열기", "Apri la mappa del Sistema solare")
k("signals.quiz.signIn",
  "Đăng nhập để chọn tin sai và được tính ngày tham gia.", "Sign in to pick and have the day counted.", "登录后才能选择并计入参与天数。", "Inicia sesión para elegir y que cuente el día.", "चुनने और दिन गिनवाने के लिए साइन इन करें।", "سجّل الدخول لتختار ويُحتسب اليوم.", "Connectez-vous pour choisir et faire compter la journée.", "Entre para escolher e contar o dia.", "Войдите, чтобы выбрать и засчитать день.", "ログインすると選べて、参加日にカウントされます。", "로그인하면 고를 수 있고 참여일로 쳐요.", "Accedi per scegliere e far contare il giorno.")
k("signals.quiz.closed",
  "Chuỗi kiểm chứng đã khép lại; xem lại lời giải những ngày bạn đã làm.", "The fact-check chain is closed; read again the answers of the days you did.", "核实链已结束；可回看你做过那些天的解答。", "La cadena se cerró; repasa las respuestas de los días que hiciste.", "जाँच की कड़ी बंद हो गई; अपने किए दिनों के जवाब फिर पढ़ें।", "أُغلقت سلسلة التحقق؛ راجع إجابات الأيام التي شاركت فيها.", "La chaîne est close ; relisez les réponses des jours faits.", "A corrente encerrou; releia as respostas dos dias que você fez.", "Цепочка завершена; перечитайте разборы своих дней.", "確かめチェーンは終了。やった日の解説を読み返せます。", "검증 사슬이 끝났어요. 한 날의 풀이를 다시 볼 수 있어요.", "La catena è chiusa; rileggi le risposte dei giorni fatti.")
k("signals.quiz.error",
  "Chưa gửi được, thử lại nhé.", "Couldn't send, please try again.", "没发送成功，请再试一次。", "No se pudo enviar, inténtalo otra vez.", "भेजा नहीं जा सका, फिर कोशिश करें।", "تعذّر الإرسال، حاول مجددًا.", "Envoi impossible, réessayez.", "Não deu para enviar, tente de novo.", "Не отправилось, попробуйте ещё раз.", "送れませんでした。もう一度どうぞ。", "보내지 못했어요. 다시 해 주세요.", "Invio non riuscito, riprova.")
k("signals.quiz.langNote",
  "", "", "题目只有越南语和英语版本。", "Las preguntas están en vietnamita e inglés.", "सवाल वियतनामी और अंग्रेज़ी में हैं।", "الأسئلة بالفيتنامية والإنجليزية.", "Les questions sont en vietnamien et en anglais.", "As perguntas estão em vietnamita e inglês.", "Вопросы на вьетнамском и английском.", "問題はベトナム語と英語です。", "문제는 베트남어와 영어로 돼 있어요.", "Le domande sono in vietnamita e inglese.")

# ── Khối Lạnh (hư cấu), chủ dự án duyệt 17/12/2026; phim docs/video/07-phim-60s-bon-tin-hieu.md ──
k("signals.story.label",
  "Câu chuyện · hư cấu", "Story · fiction", "故事 · 虚构", "Historia · ficción", "कहानी · काल्पनिक", "قصة · خيال", "Histoire · fiction", "História · ficção", "История · вымысел", "ストーリー・フィクション", "이야기 · 허구", "Storia · finzione")
k("signals.story.name",
  "Khối Lạnh", "the Cold Ball", "寒冰球", "la Bola Fría", "ठंडा गोला", "الكرة الباردة", "la Boule Froide", "a Bola Fria", "Холодный Ком", "コールドボール", "차가운 공", "la Palla Fredda")
k("signals.story.ch1",
  "Đêm Đông chí, radar của Chíp nháy: một hòn tuyết khổng lồ tên Khối Lạnh xuất hiện ở rìa Hệ Mặt Trời, ngoài quỹ đạo Sao Hải Vương. Việc đầu tiên: giữ lửa sưởi ấm hành tinh của nhóm qua đêm dài nhất.",
  "On the solstice night Chíp's radar blinks: a giant snowball called the Cold Ball appears at the edge of the Solar System, beyond Neptune's orbit. First job: keep a fire going to warm your group's planet through the longest night.",
  "冬至之夜，Chíp 的雷达闪了一下：一个名叫“寒冰球”的巨大雪球出现在太阳系边缘、海王星轨道之外。第一件事：守住火，让小组的星球暖暖地度过最长的夜。",
  "La noche del solsticio, el radar de Chíp parpadea: una bola de nieve gigante, la Bola Fría, aparece en el borde del Sistema Solar, más allá de la órbita de Neptuno. Lo primero: mantener el fuego para calentar el planeta del grupo en la noche más larga.",
  "अयनांत की रात Chíp का रडार टिमटिमाता है: 'ठंडा गोला' नाम का एक विशाल बर्फ़ का गोला सौरमंडल के किनारे, नेप्च्यून की कक्षा के पार दिखता है। पहला काम: सबसे लंबी रात में समूह के ग्रह को गर्म रखने के लिए आग जलाए रखना।",
  "في ليلة الانقلاب يومض رادار Chíp: كرة ثلج عملاقة اسمها «الكرة الباردة» تظهر عند حافة المجموعة الشمسية، خلف مدار نبتون. المهمة الأولى: إبقاء النار مشتعلة لتدفئة كوكب الفريق في أطول ليلة.",
  "La nuit du solstice, le radar de Chíp clignote : une boule de neige géante, la Boule Froide, apparaît au bord du Système solaire, au-delà de l'orbite de Neptune. Premier travail : garder le feu pour réchauffer la planète du groupe pendant la nuit la plus longue.",
  "Na noite do solstício, o radar de Chíp pisca: uma bola de neve gigante, a Bola Fria, aparece na borda do Sistema Solar, além da órbita de Netuno. Primeira tarefa: manter o fogo aceso para aquecer o planeta do grupo na noite mais longa.",
  "В ночь солнцестояния радар Chíp мигает: на краю Солнечной системы, за орбитой Нептуна, появляется гигантский снежный ком — Холодный Ком. Первое дело: поддерживать огонь и согреть планету группы в самую длинную ночь.",
  "冬至の夜、Chíp のレーダーが光った。太陽系のはし、海王星の軌道の外に、巨大な雪玉「コールドボール」があらわれた。まずは火を灯して、いちばん長い夜もグループの星をあたためよう。",
  "동지 밤, Chíp의 레이더가 깜빡여요. 해왕성 궤도 바깥, 태양계 가장자리에 '차가운 공'이라는 거대한 눈덩이가 나타났어요. 첫 번째 일: 가장 긴 밤 동안 불을 지펴 모둠 행성을 따뜻하게 지키기.",
  "Nella notte del solstizio il radar di Chíp lampeggia: una palla di neve gigante, la Palla Fredda, compare al bordo del Sistema solare, oltre l'orbita di Nettuno. Primo compito: tenere acceso il fuoco per scaldare il pianeta del gruppo nella notte più lunga.")
k("signals.story.ch2",
  "Khối Lạnh trôi chậm vào trong và càng lăn càng to. Mình cũng có quy luật hòn tuyết lăn: rủ thêm một người là thêm một đôi mắt, hòn tuyết của nhóm lớn dần.",
  "The Cold Ball drifts slowly inward and grows as it rolls. We have a snowball rule too: one more friend is one more pair of eyes, and your group's snowball grows.",
  "寒冰球慢慢向内漂来，越滚越大。我们也有滚雪球的规律：多邀一个人就多一双眼睛，小组的雪球越滚越大。",
  "La Bola Fría avanza despacio hacia dentro y crece al rodar. Nosotros también tenemos la regla de la bola de nieve: un amigo más es un par de ojos más, y la bola del grupo crece.",
  "ठंडा गोला धीरे-धीरे भीतर की ओर बढ़ता है और लुढ़कते हुए बड़ा होता जाता है। हमारे पास भी बर्फ़ के गोले का नियम है: एक और दोस्त यानी एक और जोड़ी आँखें, और समूह का गोला बढ़ता है।",
  "تنجرف الكرة الباردة ببطء نحو الداخل وتكبر كلما تدحرجت. ولدينا نحن أيضًا قاعدة كرة الثلج: صديق إضافي يعني عينين إضافيتين، فتكبر كرة الفريق.",
  "La Boule Froide dérive lentement vers l'intérieur et grossit en roulant. Nous aussi, nous avons la règle de la boule de neige : un ami de plus, c'est une paire d'yeux de plus, et la boule du groupe grossit.",
  "A Bola Fria vem devagar para dentro e cresce ao rolar. Nós também temos a regra da bola de neve: mais um amigo é mais um par de olhos, e a bola do grupo cresce.",
  "Холодный Ком медленно дрейфует внутрь и растёт, катясь. У нас тоже есть правило снежного кома: ещё один друг — ещё одна пара глаз, и ком группы растёт.",
  "コールドボールはゆっくり内側へ進み、転がるほど大きくなる。わたしたちにも雪だるま式のルールがある。仲間がひとり増えれば目もふたつ増えて、グループの雪玉も大きくなる。",
  "차가운 공은 천천히 안쪽으로 다가오며 구를수록 커져요. 우리에게도 눈덩이 법칙이 있어요. 친구 한 명이 늘면 눈도 한 쌍 늘고, 모둠의 눈덩이가 커져요.",
  "La Palla Fredda scivola piano verso l'interno e cresce rotolando. Anche noi abbiamo la regola della palla di neve: un amico in più è un paio d'occhi in più, e la palla del gruppo cresce.")
k("signals.story.ch3",
  "Khối Lạnh nghe được mọi tín hiệu radio từ Trái Đất, nên tin đồn lan khắp nơi. Có một thứ nó không bao giờ nghe được: điều bạn đang nghĩ. Kế hoạch thật thì giữ trong đầu.",
  "The Cold Ball hears every radio signal from the Earth, so rumours spread everywhere. One thing it can never hear: what you are thinking. Keep the real plan in your head.",
  "寒冰球能听到地球发出的所有无线电信号，所以流言到处传。但有一样东西它永远听不到：你在想什么。真正的计划就放在脑子里。",
  "La Bola Fría oye todas las señales de radio de la Tierra, así que los rumores corren por todas partes. Hay algo que nunca puede oír: lo que piensas. El plan de verdad, guárdalo en la cabeza.",
  "ठंडा गोला पृथ्वी के हर रेडियो संकेत को सुन लेता है, इसलिए अफ़वाहें हर जगह फैलती हैं। एक चीज़ वह कभी नहीं सुन पाता: आप क्या सोच रहे हैं। असली योजना दिमाग़ में रखिए।",
  "تسمع الكرة الباردة كل إشارة راديو من الأرض، لذلك تنتشر الشائعات في كل مكان. شيء واحد لا تسمعه أبدًا: ما تفكر فيه. احتفظ بالخطة الحقيقية في رأسك.",
  "La Boule Froide entend tous les signaux radio de la Terre, alors les rumeurs circulent partout. Une chose qu'elle n'entend jamais : ce que vous pensez. Le vrai plan, gardez-le dans votre tête.",
  "A Bola Fria ouve todos os sinais de rádio da Terra, então os boatos se espalham por toda parte. Uma coisa ela nunca ouve: o que você está pensando. O plano de verdade fica na cabeça.",
  "Холодный Ком слышит все радиосигналы Земли, поэтому слухи разлетаются повсюду. Одного он не услышит никогда: того, о чём вы думаете. Настоящий план держите в голове.",
  "コールドボールは地球のラジオ信号をぜんぶ聞いているので、うわさがあちこちに広がる。でも、あなたが考えていることだけは聞こえない。本当の計画は頭の中にしまっておこう。",
  "차가운 공은 지구의 라디오 신호를 모두 들어서 소문이 곳곳에 퍼져요. 하지만 절대 듣지 못하는 게 하나 있어요. 바로 여러분의 생각이에요. 진짜 계획은 머릿속에 두세요.",
  "La Palla Fredda sente tutti i segnali radio della Terra, così le voci girano ovunque. Una cosa non può sentirla mai: ciò che pensi. Il piano vero tienilo in testa.")
k("signals.story.ch4",
  "Trong phòng thí nghiệm, mình tính đường bay dùng lực hút của Sao Mộc và Mặt Trời để lái Khối Lạnh tới gần Mặt Trời. Mỗi người xong phòng thí nghiệm góp một mảnh kế hoạch.",
  "In the lab we work out a path that uses the pull of Jupiter and the Sun to steer the Cold Ball close to the Sun. Everyone who finishes the lab adds one piece of the plan.",
  "在实验室里，我们计算一条借助木星和太阳引力的路线，把寒冰球引到太阳附近。每个完成实验室的人都贡献一块计划。",
  "En el laboratorio calculamos una ruta que usa la atracción de Júpiter y del Sol para llevar la Bola Fría cerca del Sol. Cada persona que termina el laboratorio aporta una pieza del plan.",
  "प्रयोगशाला में हम बृहस्पति और सूर्य के खिंचाव से ठंडे गोले को सूर्य के पास ले जाने का रास्ता निकालते हैं। जो भी प्रयोगशाला पूरी करे, वह योजना का एक टुकड़ा जोड़ता है।",
  "في المختبر نحسب مسارًا يستخدم جاذبية المشتري والشمس لتوجيه الكرة الباردة قرب الشمس. كل من يُنهي المختبر يضيف قطعة من الخطة.",
  "Dans le labo, on calcule une trajectoire qui utilise l'attraction de Jupiter et du Soleil pour mener la Boule Froide près du Soleil. Chaque personne qui termine le labo ajoute une pièce du plan.",
  "No laboratório calculamos uma rota que usa a atração de Júpiter e do Sol para levar a Bola Fria perto do Sol. Cada pessoa que termina o laboratório soma uma peça do plano.",
  "В лаборатории мы рассчитываем путь, который с помощью притяжения Юпитера и Солнца уведёт Холодный Ком к Солнцу. Каждый, кто прошёл лабораторию, добавляет кусочек плана.",
  "ラボでは、木星と太陽の引力を使ってコールドボールを太陽の近くへみちびくルートを計算する。ラボを終えた人は、計画のかけらを1つずつ持ち寄る。",
  "실험실에서 목성과 태양의 끌어당김을 이용해 차가운 공을 태양 가까이로 이끄는 길을 계산해요. 실험실을 마친 사람마다 계획 조각을 하나씩 보태요.",
  "Nel laboratorio calcoliamo una rotta che usa l'attrazione di Giove e del Sole per portare la Palla Fredda vicino al Sole. Chi finisce il laboratorio aggiunge un pezzo del piano.")
k("signals.story.end",
  "Sao Mộc kéo Khối Lạnh lệch hướng, nó bay gần Mặt Trời, băng thăng hoa và nó thành một sao chổi tuyệt đẹp rồi bay đi. Không một phát súng: chỉ có trọng lực, toán học và rất nhiều người cùng nghĩ.",
  "Jupiter pulls the Cold Ball off course, it passes close to the Sun, its ice turns to vapour, and it becomes a beautiful comet that flies away. Not a single shot: only gravity, maths and many people thinking together.",
  "木星把寒冰球拉偏，它飞近太阳，冰升华成气，变成一颗美丽的彗星飞走了。没有一枪一弹：只有引力、数学和许多人一起思考。",
  "Júpiter desvía la Bola Fría, pasa cerca del Sol, su hielo se vuelve vapor y se convierte en un cometa precioso que se aleja. Ni un disparo: solo gravedad, matemáticas y mucha gente pensando junta.",
  "बृहस्पति ठंडे गोले का रास्ता मोड़ देता है, वह सूर्य के पास से गुज़रता है, उसकी बर्फ़ भाप बनती है और वह एक सुंदर धूमकेतु बनकर चला जाता है। एक भी गोली नहीं: बस गुरुत्व, गणित और साथ सोचते बहुत सारे लोग।",
  "يجذب المشتري الكرة الباردة عن مسارها، فتمر قرب الشمس، ويتحول جليدها إلى بخار، وتصبح مذنبًا جميلًا يبتعد. ولا طلقة واحدة: فقط الجاذبية والرياضيات وكثير من الناس يفكرون معًا.",
  "Jupiter dévie la Boule Froide, elle passe près du Soleil, sa glace devient vapeur et elle devient une magnifique comète qui s'en va. Pas un seul tir : seulement la gravité, les maths et beaucoup de gens qui réfléchissent ensemble.",
  "Júpiter desvia a Bola Fria, ela passa perto do Sol, o gelo vira vapor e ela se torna um cometa lindo que vai embora. Nenhum tiro: só gravidade, matemática e muita gente pensando junto.",
  "Юпитер уводит Холодный Ком с курса, тот проходит рядом с Солнцем, лёд превращается в пар, и он становится красивой кометой, которая улетает прочь. Ни одного выстрела: только гравитация, математика и множество людей, думающих вместе.",
  "木星がコールドボールの向きを変え、太陽の近くを通ると氷が気体になって、きれいな彗星になって飛んでいった。一発の弾もなし。引力と数学と、いっしょに考えたたくさんの人たちだけ。",
  "목성이 차가운 공의 방향을 바꾸자 태양 가까이 지나며 얼음이 기체로 변했고, 아름다운 혜성이 되어 날아갔어요. 총 한 발 없이, 중력과 수학과 함께 생각한 많은 사람들만으로요.",
  "Giove devia la Palla Fredda, che passa vicino al Sole, il ghiaccio diventa vapore e lei diventa una splendida cometa che se ne va. Nemmeno un colpo: solo gravità, matematica e tante persone che pensano insieme.")
k("signals.story.note",
  "Khối Lạnh là câu chuyện hư cấu của Game9K (trong không gian không có mặt đất để \"lăn\" to ra). Sao chổi là thật: nhân sao chổi là \"quả cầu tuyết bẩn\" bằng băng và bụi (Fred Whipple, 1950); gần Mặt Trời băng thăng hoa thành đầu và đuôi, đuôi luôn chĩa ra xa Mặt Trời.",
  "The Cold Ball is a Game9K story, fiction (in space there is no ground to \"roll\" on and grow). Comets are real: a comet's nucleus is a \"dirty snowball\" of ice and dust (Fred Whipple, 1950); near the Sun its ice turns to vapour, making the head and the tail, which always points away from the Sun.",
  "寒冰球是 Game9K 的虚构故事（太空里没有地面可以“滚”大）。彗星是真的：彗核是冰和尘埃组成的“脏雪球”（弗雷德·惠普尔，1950）；靠近太阳时冰升华形成彗头和彗尾，彗尾总是背向太阳。",
  "La Bola Fría es una historia de ficción de Game9K (en el espacio no hay suelo para «rodar» y crecer). Los cometas son reales: el núcleo es una «bola de nieve sucia» de hielo y polvo (Fred Whipple, 1950); cerca del Sol el hielo se vuelve vapor y forma la cabeza y la cola, que siempre apunta lejos del Sol.",
  "ठंडा गोला Game9K की काल्पनिक कहानी है (अंतरिक्ष में लुढ़ककर बढ़ने के लिए ज़मीन नहीं होती)। धूमकेतु असली हैं: उनका नाभिक बर्फ़ और धूल का 'गंदा बर्फ़ का गोला' है (फ़्रेड व्हिपल, 1950); सूर्य के पास बर्फ़ भाप बनकर सिर और पूँछ बनाती है, और पूँछ हमेशा सूर्य से दूर रहती है।",
  "الكرة الباردة قصة خيالية من Game9K (لا أرض في الفضاء «لتتدحرج» عليها وتكبر). المذنبات حقيقية: نواة المذنب «كرة ثلج متسخة» من جليد وغبار (فريد ويبل، 1950)؛ قرب الشمس يتحول الجليد إلى بخار مكوّنًا الرأس والذيل، والذيل يتجه دائمًا بعيدًا عن الشمس.",
  "La Boule Froide est une histoire inventée par Game9K (dans l'espace, pas de sol pour « rouler » et grossir). Les comètes sont réelles : leur noyau est une « boule de neige sale » de glace et de poussière (Fred Whipple, 1950) ; près du Soleil la glace se vaporise en tête et en queue, qui pointe toujours à l'opposé du Soleil.",
  "A Bola Fria é uma história de ficção do Game9K (no espaço não há chão para «rolar» e crescer). Cometas são reais: o núcleo é uma «bola de neve suja» de gelo e poeira (Fred Whipple, 1950); perto do Sol o gelo vira vapor e forma a cabeça e a cauda, que sempre aponta para longe do Sol.",
  "Холодный Ком — выдуманная история Game9K (в космосе нет земли, чтобы «катиться» и расти). Кометы настоящие: ядро кометы — «грязный снежок» изо льда и пыли (Фред Уиппл, 1950); у Солнца лёд превращается в пар, образуя голову и хвост, который всегда направлен от Солнца.",
  "コールドボールは Game9K のフィクション（宇宙には「転がって」大きくなる地面はありません）。彗星は本物：核は氷とちりの「よごれた雪玉」（フレッド・ホイップル、1950年）。太陽に近づくと氷が気体になって頭と尾ができ、尾はいつも太陽と反対を向きます。",
  "차가운 공은 Game9K의 허구 이야기예요(우주에는 '굴러서' 커질 땅이 없어요). 혜성은 진짜예요. 혜성의 핵은 얼음과 먼지로 된 '더러운 눈덩이'이고(프레드 휘플, 1950), 태양 가까이에서 얼음이 기체가 되어 머리와 꼬리를 만들어요. 꼬리는 늘 태양 반대쪽을 향해요.",
  "La Palla Fredda è una storia inventata da Game9K (nello spazio non c'è terreno su cui «rotolare» e crescere). Le comete sono vere: il nucleo è una «palla di neve sporca» di ghiaccio e polvere (Fred Whipple, 1950); vicino al Sole il ghiaccio diventa vapore e forma la chioma e la coda, che punta sempre lontano dal Sole.")
k("signals.story.map",
  "Hình minh hoạ câu chuyện, không phải toạ độ thật", "Story picture, not real coordinates", "故事插图，不是真实坐标", "Ilustración de la historia, no son coordenadas reales", "कहानी का चित्र, असली निर्देशांक नहीं", "رسم للقصة، وليست إحداثيات حقيقية", "Illustration de l'histoire, pas de vraies coordonnées", "Ilustração da história, não são coordenadas reais", "Иллюстрация к истории, не настоящие координаты", "物語のイラスト（本物の座標ではありません）", "이야기 그림이에요. 실제 좌표가 아니에요", "Illustrazione della storia, non coordinate reali")
k("signals.planPieces",
  "{n} mảnh kế hoạch từ cả Game9K", "{n} plan pieces from all of Game9K", "全 Game9K 共 {n} 块计划", "{n} piezas del plan de todo Game9K", "पूरे Game9K से योजना के {n} टुकड़े", "{n} قطعة من الخطة من كل Game9K", "{n} pièces du plan de tout Game9K", "{n} peças do plano de todo o Game9K", "{n} кусочков плана со всего Game9K", "Game9K 全体で計画のかけら {n} 個", "Game9K 전체에서 계획 조각 {n}개", "{n} pezzi del piano da tutto Game9K")
k("signals.snowball",
  "Hòn tuyết của nhóm: {n} người", "Your group's snowball: {n} people", "小组的雪球：{n} 人", "La bola del grupo: {n} personas", "समूह का गोला: {n} लोग", "كرة الفريق: {n} أشخاص", "La boule du groupe : {n} personnes", "A bola do grupo: {n} pessoas", "Ком группы: {n} чел.", "グループの雪玉：{n}人", "모둠 눈덩이: {n}명", "La palla del gruppo: {n} persone")
k("signals.snowballNew",
  "Có bạn mới vào nhóm tuần này", "A new friend joined this week", "本周有新朋友加入", "Un amigo nuevo se unió esta semana", "इस हफ़्ते एक नया दोस्त जुड़ा", "انضم صديق جديد هذا الأسبوع", "Un nouvel ami a rejoint cette semaine", "Um amigo novo entrou esta semana", "На этой неделе пришёл новый друг", "今週、新しい仲間が入りました", "이번 주에 새 친구가 들어왔어요", "Un nuovo amico è entrato questa settimana")

if __name__ == "__main__":
    print(json.dumps(S, ensure_ascii=False, indent=0))
