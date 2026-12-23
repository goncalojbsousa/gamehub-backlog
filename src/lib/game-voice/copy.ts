/**
 * Labels of "Góp ý cùng Chip" on a game page and under a guide, in the 12 site languages
 * (order of src/constants/locales). Read on the server only: the page passes its own language down.
 */
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

const TEXT = {
    title: ['Góp ý cùng Chip', 'Tell Chip what you think', '和 Chip 一起提意见', 'Opina con Chip', 'Chip को बताएँ', 'شارك رأيك مع Chip', 'Donne ton avis à Chip', 'Dê sua opinião ao Chip', 'Расскажи Chip', 'Chip に感想を伝えよう', 'Chip에게 의견 보내기', 'Di’ la tua a Chip'],
    lead: ['Chạm vào thẻ đúng ý bạn. Không cần tài khoản.', 'Tap the tags that fit. No account needed.', '点选符合你想法的标签，无需账号。', 'Toca las etiquetas que encajen. Sin cuenta.', 'जो सही लगे उस टैग पर टैप करें। खाता ज़रूरी नहीं।', 'المس البطاقات التي توافق رأيك. لا حاجة إلى حساب.', 'Touche les étiquettes qui te parlent. Sans compte.', 'Toque nas etiquetas que combinam. Sem conta.', 'Нажми на подходящие метки. Аккаунт не нужен.', '当てはまるタグをタップしてください。アカウントは不要です。', '맞는 태그를 눌러 주세요. 계정은 필요 없어요.', 'Tocca le etichette giuste per te. Senza account.'],
    kind_LIKE: ['Điều tốt', 'What’s good', '优点', 'Lo bueno', 'अच्छी बातें', 'ما أعجبك', 'Les plus', 'O que é bom', 'Хорошо', 'よいところ', '좋은 점', 'Cosa va bene'],
    kind_PROBLEM: ['Chưa ổn', 'Not quite right', '不足', 'Lo mejorable', 'जो ठीक नहीं', 'ما يحتاج إلى تحسين', 'Les moins', 'O que falta acertar', 'Не очень', '気になるところ', '아쉬운 점', 'Cosa non va'],
    kind_IDEA: ['Gợi ý', 'Suggestions', '建议', 'Sugerencias', 'सुझाव', 'اقتراحات', 'Suggestions', 'Sugestões', 'Предложения', '提案', '제안', 'Suggerimenti'],
    favourite: ['Game thủ thích nhất: {tag} ({n})', 'Players’ favourite: {tag} ({n})', '玩家最喜欢：{tag}（{n}）', 'Lo que más gusta: {tag} ({n})', 'सबसे पसंदीदा: {tag} ({n})', 'الأكثر إعجابًا: {tag} ({n})', 'Le préféré des joueurs : {tag} ({n})', 'O favorito dos jogadores: {tag} ({n})', 'Больше всего нравится: {tag} ({n})', '一番人気：{tag}（{n}）', '가장 좋아하는 점: {tag} ({n})', 'Il preferito dai giocatori: {tag} ({n})'],
    thanks: ['Chip đã ghi lại. Cảm ơn bạn!', 'Chip noted it. Thank you!', 'Chip 记下了，谢谢你！', 'Chip lo ha anotado. ¡Gracias!', 'Chip ने लिख लिया। धन्यवाद!', 'سجّلها Chip. شكرًا لك!', 'Chip l’a noté. Merci !', 'Chip anotou. Obrigado!', 'Chip записал. Спасибо!', 'Chip がメモしました。ありがとう！', 'Chip이 적어 두었어요. 고마워요!', 'Chip ha preso nota. Grazie!'],
    rate: ['Bạn vừa bấm khá nhiều. Nghỉ một chút rồi bấm tiếp nhé.', 'That’s a lot of taps. Take a short break, then go on.', '你刚才点了很多次，休息一下再继续吧。', 'Has tocado bastante. Descansa un poco y sigue.', 'आपने काफ़ी टैप किए। थोड़ा रुककर फिर करें।', 'لمست كثيرًا الآن. استرح قليلًا ثم تابع.', 'Ça fait beaucoup d’un coup. Petite pause, puis continue.', 'Você tocou bastante. Descanse um pouco e continue.', 'Много нажатий подряд. Сделай паузу и продолжай.', 'たくさん押しましたね。少し休んでから続けてください。', '많이 눌렀어요. 잠시 쉬었다가 계속해 주세요.', 'Hai toccato parecchio. Una breve pausa, poi continua.'],
    failed: ['Chưa gửi được. Bạn thử lại nhé.', 'It didn’t go through. Please try again.', '没有发送成功，请再试一次。', 'No se ha enviado. Inténtalo de nuevo.', 'भेजा नहीं जा सका। फिर कोशिश करें।', 'لم يتم الإرسال. حاول مرة أخرى.', 'L’envoi a échoué. Réessaie.', 'Não foi enviado. Tente de novo.', 'Не отправилось. Попробуй ещё раз.', '送れませんでした。もう一度お試しください。', '보내지 못했어요. 다시 시도해 주세요.', 'Invio non riuscito. Riprova.'],
    note: ['Viết thêm, chỉ gửi riêng', 'Write more, in private', '写详细一点（不公开）', 'Escribe más, en privado', 'और लिखें, निजी रूप से', 'اكتب المزيد بشكل خاص', 'Écris-en plus, en privé', 'Escreva mais, em particular', 'Написать подробнее, лично', 'くわしく書く（非公開）', '더 자세히 쓰기 (비공개)', 'Scrivi di più, in privato'],
    noteTeam: ['Chỉ đội Game9K đọc, không hiện công khai. Đừng ghi tên thật, số điện thoại hay địa chỉ.', 'Only the Game9K team reads this; it is never public. Leave out real names, phone numbers and addresses.', '只有 Game9K 团队能看到，不会公开。请不要写真实姓名、电话或地址。', 'Solo lo lee el equipo de Game9K; nunca es público. No pongas nombres reales, teléfonos ni direcciones.', 'इसे सिर्फ़ Game9K टीम पढ़ती है, यह सार्वजनिक नहीं होता। असली नाम, फ़ोन या पता न लिखें।', 'يقرؤه فريق Game9K فقط ولا يُنشر أبدًا. لا تكتب اسمك الحقيقي أو هاتفك أو عنوانك.', 'Seule l’équipe Game9K le lit, jamais public. N’écris ni vrai nom, ni téléphone, ni adresse.', 'Só a equipe Game9K lê; nunca é público. Não escreva nome real, telefone nem endereço.', 'Читает только команда Game9K, это не публикуется. Не пиши настоящее имя, телефон и адрес.', '読むのは Game9K チームだけで、公開されません。本名、電話番号、住所は書かないでね。', 'Game9K 팀만 읽고 공개되지 않아요. 실명, 전화번호, 주소는 쓰지 마세요.', 'Lo legge solo il team Game9K, non è mai pubblico. Niente nomi veri, telefoni o indirizzi.'],
    noteStudio: ['Chỉ đội Game9K và studio làm game này đọc, không hiện công khai và không kèm tên bạn. Đừng ghi tên thật, số điện thoại hay địa chỉ.', 'Only the Game9K team and this game’s studio read this. It is never public and does not carry your name. Leave out real names, phone numbers and addresses.', '只有 Game9K 团队和本游戏的工作室能看到，不会公开，也不附带你的名字。请不要写真实姓名、电话或地址。', 'Solo lo leen el equipo de Game9K y el estudio del juego. Nunca es público ni lleva tu nombre. No pongas nombres reales, teléfonos ni direcciones.', 'इसे सिर्फ़ Game9K टीम और इस गेम का स्टूडियो पढ़ता है। यह सार्वजनिक नहीं होता और आपका नाम नहीं दिखता। असली नाम, फ़ोन या पता न लिखें।', 'يقرؤه فريق Game9K واستوديو هذه اللعبة فقط. لا يُنشر أبدًا ولا يحمل اسمك. لا تكتب اسمك الحقيقي أو هاتفك أو عنوانك.', 'Seuls l’équipe Game9K et le studio de ce jeu le lisent. Jamais public, sans ton nom. N’écris ni vrai nom, ni téléphone, ni adresse.', 'Só a equipe Game9K e o estúdio deste jogo leem. Nunca é público nem leva seu nome. Não escreva nome real, telefone nem endereço.', 'Читают только команда Game9K и студия этой игры. Это не публикуется и не содержит твоего имени. Не пиши настоящее имя, телефон и адрес.', '読むのは Game9K チームとこのゲームのスタジオだけ。公開されず、名前も付きません。本名、電話番号、住所は書かないでね。', 'Game9K 팀과 이 게임의 스튜디오만 읽어요. 공개되지 않고 이름도 붙지 않아요. 실명, 전화번호, 주소는 쓰지 마세요.', 'Lo leggono solo il team Game9K e lo studio del gioco. Mai pubblico e senza il tuo nome. Niente nomi veri, telefoni o indirizzi.'],
    noteAbout: ['Bạn muốn nói về', 'This is about', '你想说的是', 'Se trata de', 'यह किस बारे में है', 'هذا عن', 'Ça concerne', 'É sobre', 'О чём это', '内容', '무엇에 대한 이야기인가요', 'Riguarda'],
    noteText: ['Lời góp ý của bạn', 'Your words', '你的意见', 'Tus palabras', 'आपकी बात', 'كلماتك', 'Tes mots', 'Suas palavras', 'Твои слова', 'あなたの声', '내 의견', 'Le tue parole'],
    noteSend: ['Gửi riêng', 'Send privately', '私下发送', 'Enviar en privado', 'निजी रूप से भेजें', 'أرسل بشكل خاص', 'Envoyer en privé', 'Enviar em particular', 'Отправить лично', '非公開で送る', '비공개로 보내기', 'Invia in privato'],
    noteMasked: ['Chip đã che thông tin cá nhân để giữ an toàn cho bạn. Phần còn lại đã gửi.', 'Chip covered personal details to keep you safe. The rest was sent.', 'Chip 遮住了个人信息来保护你，其余内容已发送。', 'Chip tapó los datos personales para protegerte. Lo demás se envió.', 'आपकी सुरक्षा के लिए Chip ने निजी जानकारी छिपा दी। बाकी भेज दिया गया।', 'أخفى Chip المعلومات الشخصية لحمايتك، وأُرسل الباقي.', 'Chip a masqué les infos personnelles pour te protéger. Le reste est envoyé.', 'Chip cobriu os dados pessoais para proteger você. O resto foi enviado.', 'Chip скрыл личные данные, чтобы тебя защитить. Остальное отправлено.', 'あなたを守るため、Chip が個人情報を隠しました。残りは送りました。', '안전을 위해 Chip이 개인정보를 가렸어요. 나머지는 보냈어요.', 'Chip ha coperto i dati personali per proteggerti. Il resto è stato inviato.'],
    noteRate: ['Bạn đã gửi vài đoạn trong giờ này. Lát nữa viết tiếp nhé.', 'You’ve sent a few in the last hour. Write more a bit later.', '你这一小时已发送了几条，稍后再写吧。', 'Ya enviaste varios en esta hora. Sigue un poco más tarde.', 'आप इस घंटे कुछ भेज चुके हैं। थोड़ी देर बाद और लिखें।', 'أرسلت عدة رسائل خلال هذه الساعة. تابع بعد قليل.', 'Tu en as déjà envoyé plusieurs cette heure-ci. Continue un peu plus tard.', 'Você já enviou alguns nesta hora. Escreva mais daqui a pouco.', 'За этот час ты уже отправил(а) несколько. Продолжай чуть позже.', 'この1時間に何件か送りました。少しあとで続けてね。', '한 시간 동안 몇 개 보냈어요. 조금 뒤에 더 써 주세요.', 'Ne hai già inviati alcuni in quest’ora. Continua più tardi.'],
    ideas: ['Ý tưởng cho game này', 'Ideas for this game', '这款游戏的点子', 'Ideas para este juego', 'इस गेम के लिए विचार', 'أفكار لهذه اللعبة', 'Idées pour ce jeu', 'Ideias para este jogo', 'Идеи для этой игры', 'このゲームのアイデア', '이 게임을 위한 아이디어', 'Idee per questo gioco'],
    ideasLead: ['Đội Game9K viết lại từ góp ý của game thủ.', 'Written by the Game9K team from players’ feedback.', '由 Game9K 团队根据玩家意见整理。', 'Escritas por el equipo de Game9K a partir de las opiniones.', 'Game9K टीम ने खिलाड़ियों के सुझावों से लिखे।', 'كتبها فريق Game9K من ملاحظات اللاعبين.', 'Rédigées par l’équipe Game9K d’après vos avis.', 'Escritas pela equipe Game9K a partir das sugestões.', 'Команда Game9K написала их по отзывам игроков.', 'プレイヤーの声をもとに Game9K チームが書いています。', '플레이어 의견을 바탕으로 Game9K 팀이 정리했어요.', 'Scritte dal team Game9K dai suggerimenti dei giocatori.'],
    plus: ['+1 Mình cũng muốn', '+1 Me too', '+1 我也想要', '+1 Yo también', '+1 मुझे भी चाहिए', '+1 وأنا أيضًا', '+1 Moi aussi', '+1 Eu também', '+1 Я тоже хочу', '+1 わたしも', '+1 나도 원해요', '+1 Anch’io'],
    plusDone: ['Bạn đã +1', 'You added +1', '你已 +1', 'Ya has dado +1', 'आपने +1 किया', 'أضفت +1', 'Tu as mis +1', 'Você deu +1', 'Твой +1 учтён', '+1 しました', '+1 했어요', 'Hai messo +1'],
    wants: ['{n} game thủ mong muốn', 'Want this: {n}', '想要：{n}', 'Lo quieren: {n}', 'चाहने वाले: {n}', 'يريدونها: {n}', 'Demandes : {n}', 'Querem isto: {n}', 'Хотят: {n}', 'ほしい人：{n}', '원하는 사람: {n}', 'La vogliono: {n}'],
    st_REVIEW: ['Đang xem', 'Being looked at', '查看中', 'En revisión', 'देखा जा रहा है', 'قيد المراجعة', 'En cours d’examen', 'Em análise', 'Рассматривается', '確認中', '검토 중', 'In esame'],
    st_PLANNED: ['Sẽ làm', 'Planned', '计划中', 'Previsto', 'योजना में', 'مخطط له', 'Prévu', 'Planejada', 'В планах', '対応予定', '반영 예정', 'In programma'],
    st_DONE: ['Đã làm', 'Done', '已完成', 'Hecho', 'हो गया', 'تم', 'Fait', 'Feita', 'Сделано', '対応済み', '반영 완료', 'Fatto'],
    st_DECLINED: ['Đã cân nhắc, chưa làm', 'Considered, not for now', '已考虑，暂不做', 'Estudiada, por ahora no', 'विचार किया, अभी नहीं', 'دُرست، ليس الآن', 'Étudié, pas pour l’instant', 'Avaliada, por enquanto não', 'Обдумали, пока нет', '検討済み、今は見送り', '검토했지만 아직은 안 해요', 'Valutata, per ora no'],
    share: ['Chia sẻ', 'Share', '分享', 'Compartir', 'शेयर करें', 'مشاركة', 'Partager', 'Compartilhar', 'Поделиться', 'シェア', '공유', 'Condividi'],
    shareIdea: ['Chia sẻ ý tưởng: {idea}', 'Share the idea: {idea}', '分享点子：{idea}', 'Compartir la idea: {idea}', 'विचार शेयर करें: {idea}', 'شارك الفكرة: {idea}', 'Partager l’idée : {idea}', 'Compartilhar a ideia: {idea}', 'Поделиться идеей: {idea}', 'アイデアをシェア：{idea}', '아이디어 공유: {idea}', 'Condividi l’idea: {idea}'],
    shareAsk: ['Game thủ Game9K mong: {idea} — vào +1 cùng mình!', 'Game9K players want: {idea} — come +1 with me!', 'Game9K 玩家想要：{idea}——来和我一起 +1！', 'En Game9K queremos: {idea}. ¡Ven a dar +1 conmigo!', 'Game9K खिलाड़ी चाहते हैं: {idea} — मेरे साथ +1 करें!', 'لاعبو Game9K يريدون: {idea} — تعال وأضف +1 معي!', 'Les joueurs de Game9K veulent : {idea}. Viens mettre +1 avec moi !', 'Jogadores da Game9K querem: {idea}. Venha dar +1 comigo!', 'Игроки Game9K хотят: {idea} — поставь +1 вместе со мной!', 'Game9K のプレイヤーの願い：{idea} — いっしょに +1 しよう！', 'Game9K 플레이어의 바람: {idea} — 같이 +1 해요!', 'I giocatori di Game9K vorrebbero: {idea}. Vieni a mettere +1 con me!'],
    shareDone: ['Game9K đã làm theo góp ý của game thủ! {idea}', 'Game9K did what players asked for! {idea}', 'Game9K 实现了玩家的建议！{idea}', '¡Game9K hizo lo que pedían los jugadores! {idea}', 'Game9K ने खिलाड़ियों का सुझाव पूरा किया! {idea}', 'نفّذ Game9K اقتراح اللاعبين! {idea}', 'Game9K a suivi l’avis des joueurs ! {idea}', 'A Game9K fez o que os jogadores pediram! {idea}', 'Game9K сделал то, о чём просили игроки! {idea}', 'Game9K がプレイヤーの声を形にしました！{idea}', 'Game9K가 플레이어 의견을 반영했어요! {idea}', 'Game9K ha realizzato ciò che chiedevano i giocatori! {idea}'],
    strip: ['Bản mới ngày {date}: đã làm theo {n} góp ý', 'New version {date}: built on {n} player requests', '{date} 新版本：采纳了 {n} 条意见', 'Versión nueva del {date}: hecha con {n} opiniones', '{date} का नया वर्शन: {n} सुझावों पर बना', 'إصدار جديد {date}: نفّذنا {n} من الاقتراحات', 'Nouvelle version du {date} : {n} avis suivis', 'Versão nova de {date}: feita com {n} sugestões', 'Новая версия {date}: учтено отзывов — {n}', '{date} の新バージョン：{n} 件の声を反映', '{date} 새 버전: 의견 {n}개를 반영했어요', 'Nuova versione del {date}: {n} suggerimenti realizzati'],
    readUpdate: ['Xem tin cập nhật', 'Read the update', '查看更新', 'Ver la novedad', 'अपडेट पढ़ें', 'اقرأ التحديث', 'Lire la nouveauté', 'Ver a novidade', 'Читать об обновлении', 'お知らせを見る', '업데이트 보기', 'Leggi la novità'],
    play: ['Chơi ngay', 'Play now', '立即玩', 'Jugar ya', 'अभी खेलें', 'العب الآن', 'Jouer', 'Jogar agora', 'Играть', '今すぐ遊ぶ', '바로 플레이', 'Gioca ora'],
} as const;

export type VoiceCopy = { [K in keyof typeof TEXT]: string };

export function voiceCopy(locale: string): VoiceCopy {
    const i = Math.max(0, LOCALES.indexOf(locale as (typeof LOCALES)[number]));
    return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as VoiceCopy;
}

/** The picture and preview of a shared idea, in Vietnamese as every share link (crawlers send no language). */
export interface IdeaCard {
    title: string;
    description: string;
    /** On the picture: the small line, then the idea on Chip's board, then the call. */
    lead: string;
    idea: string;
    call: string;
    done: boolean;
}

export function ideaCard(idea: { title: string; status: string; votes: number }, gameTitle: string): IdeaCard {
    const done = idea.status === 'DONE';
    const vi = voiceCopy('vi');
    return {
        title: (done ? vi.shareDone : vi.shareAsk).replace('{idea}', idea.title),
        description: done ? `${gameTitle} đã có bản mới. Chơi ngay trên Game9K, không cần cài đặt.` : `Ý tưởng cho ${gameTitle}. Một chạm là +1, không cần tài khoản.`,
        lead: done ? 'Game9K đã làm theo góp ý của game thủ!' : 'Game thủ Game9K mong:',
        idea: idea.title,
        call: done ? 'Vào chơi bản mới!' : 'Vào +1 cùng mình!',
        done,
    };
}
