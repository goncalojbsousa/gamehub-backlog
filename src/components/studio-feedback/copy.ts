/**
 * Wording of "Góp ý của game thủ" on /studio/insights (doc 95 §3.2) in the 12 site languages (order of
 * src/constants/locales). Loaded with that section only.
 */
import { useLanguage } from '@/src/context/languageContext';

const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

const TEXT = {
    title: ['Góp ý của game thủ', 'What players say', '玩家意见', 'Lo que dicen los jugadores', 'खिलाड़ियों की राय', 'آراء اللاعبين', 'L’avis des joueurs', 'O que os jogadores dizem', 'Отзывы игроков', 'プレイヤーの声', '플레이어 의견', 'Cosa dicono i giocatori'],
    lead: ["Đọc để làm bản mới tốt hơn. Lời góp ý do Admin Game9K chọn và gửi cho studio, không kèm người viết là ai. Xin đừng đăng lại nơi công khai.", "Read it to make your next version better. Admin Game9K picks and sends these to you, without saying who wrote them. Please do not repost them publicly.", "用来改进你的下一个版本。意见由 Admin Game9K 挑选并转给你，不说明是谁写的。请勿公开转发。", "Léelo para mejorar tu próxima versión. Admin Game9K elige y te envía estas opiniones, sin decir quién las escribió. No las publiques.", "अगला वर्शन बेहतर बनाने के लिए पढ़ें। Admin Game9K इन्हें चुनकर भेजता है, यह बताए बिना कि किसने लिखा। कृपया सार्वजनिक रूप से दोबारा पोस्ट न करें।", "اقرأها لتحسين إصدارك القادم. يختارها Admin Game9K ويرسلها إليك دون ذكر كاتبها. رجاءً لا تعد نشرها علنًا.", "À lire pour améliorer votre prochaine version. Admin Game9K choisit et vous envoie ces avis, sans dire qui les a écrits. Merci de ne pas les republier.", "Leia para melhorar a próxima versão. O Admin Game9K escolhe e envia estas opiniões, sem dizer quem escreveu. Não republique.", "Читайте, чтобы улучшить следующую версию. Отзывы отбирает и присылает Admin Game9K, не называя авторов. Пожалуйста, не публикуйте их.", "次のバージョンの改善に役立ててください。Admin Game9K が選んで送ります。誰が書いたかは伝えません。公開の場に転載しないでください。", "다음 버전을 더 좋게 만드는 데 써 주세요. Admin Game9K가 골라 보내며 누가 썼는지는 알리지 않아요. 공개적으로 다시 올리지 마세요.", "Leggili per migliorare la prossima versione. Admin Game9K li sceglie e te li invia, senza dire chi li ha scritti. Non ripubblicarli."],
    game: ['Game', 'Game', '游戏', 'Juego', 'गेम', 'اللعبة', 'Jeu', 'Jogo', 'Игра', 'ゲーム', '게임', 'Gioco'],
    version: ['Bản game', 'Version', '版本', 'Versión', 'वर्शन', 'الإصدار', 'Version', 'Versão', 'Версия', 'バージョン', '버전', 'Versione'],
    everyVersion: ['Mọi bản', 'All versions', '所有版本', 'Todas', 'सभी वर्शन', 'كل الإصدارات', 'Toutes', 'Todas', 'Все версии', 'すべて', '모든 버전', 'Tutte'],
    live: ['đang chạy', 'live', '当前', 'activa', 'लाइव', 'الحالي', 'en ligne', 'no ar', 'текущая', '公開中', '현재', 'attiva'],
    noVersion: ['chưa rõ bản', 'version unknown', '版本未知', 'versión desconocida', 'वर्शन अज्ञात', 'إصدار غير معروف', 'version inconnue', 'versão desconhecida', 'версия неизвестна', 'バージョン不明', '버전 알 수 없음', 'versione sconosciuta'],
    kind_LIKE: ['Điều tốt', 'What’s good', '优点', 'Lo bueno', 'अच्छी बातें', 'ما أعجبهم', 'Les plus', 'O que é bom', 'Хорошо', 'よいところ', '좋은 점', 'Cosa va bene'],
    kind_PROBLEM: ['Chưa ổn', 'Not quite right', '不足', 'Lo mejorable', 'जो ठीक नहीं', 'ما يحتاج إلى تحسين', 'Les moins', 'O que falta acertar', 'Не очень', '気になるところ', '아쉬운 점', 'Cosa non va'],
    kind_IDEA: ['Gợi ý', 'Suggestions', '建议', 'Sugerencias', 'सुझाव', 'اقتراحات', 'Suggestions', 'Sugestões', 'Предложения', '提案', '제안', 'Suggerimenti'],
    everyKind: ['Tất cả', 'All', '全部', 'Todo', 'सभी', 'الكل', 'Tout', 'Tudo', 'Все', 'すべて', '전체', 'Tutto'],
    from: ["Admin Game9K gửi", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K", "Admin Game9K"],
    tags: ['Thẻ được bấm', 'Tags tapped', '被点选的标签', 'Etiquetas tocadas', 'टैप किए गए टैग', 'البطاقات الملموسة', 'Étiquettes touchées', 'Etiquetas tocadas', 'Нажатые метки', '押されたタグ', '누른 태그', 'Etichette toccate'],
    ideas: ['Ý tưởng do Game9K viết', 'Ideas written by Game9K', 'Game9K 整理的点子', 'Ideas escritas por Game9K', 'Game9K के लिखे विचार', 'أفكار كتبها Game9K', 'Idées rédigées par Game9K', 'Ideias escritas pela Game9K', 'Идеи от Game9K', 'Game9K がまとめたアイデア', 'Game9K가 정리한 아이디어', 'Idee scritte da Game9K'],
    notes: ['Lời game thủ viết', 'What players wrote', '玩家写的内容', 'Lo que escribieron', 'खिलाड़ियों ने क्या लिखा', 'ما كتبه اللاعبون', 'Ce qu’ils ont écrit', 'O que escreveram', 'Что написали игроки', 'プレイヤーが書いたこと', '플레이어가 쓴 글', 'Cosa hanno scritto'],
    adminNote: ['Ghi chú của Admin Game9K', 'Note from Admin Game9K', 'Admin Game9K 的附注', 'Nota de Admin Game9K', 'Admin Game9K का नोट', 'ملاحظة من Admin Game9K', 'Note d’Admin Game9K', 'Nota do Admin Game9K', 'Заметка от Admin Game9K', 'Admin Game9K のメモ', 'Admin Game9K의 메모', 'Nota di Admin Game9K'],
    none: ["Admin Game9K chưa gửi góp ý nào cho game này. Có góp ý mới thì sẽ hiện ở đây.", "Admin Game9K has not sent any feedback for this game yet. It will show here.", "Admin Game9K 还没有为这款游戏转发意见。有新意见会显示在这里。", "Admin Game9K aún no ha enviado opiniones de este juego. Aparecerán aquí.", "Admin Game9K ने इस गेम के लिए अभी कोई राय नहीं भेजी। नई राय यहाँ दिखेगी।", "لم يرسل Admin Game9K أي ملاحظات لهذه اللعبة بعد. ستظهر هنا.", "Admin Game9K n’a encore rien envoyé pour ce jeu. Les avis apparaîtront ici.", "O Admin Game9K ainda não enviou opiniões deste jogo. Elas aparecem aqui.", "Admin Game9K ещё не присылал отзывов об этой игре. Они появятся здесь.", "このゲームについて Admin Game9K からまだ届いていません。届くとここに表示されます。", "Admin Game9K가 아직 이 게임의 의견을 보내지 않았어요. 오면 여기에 보여요.", "Admin Game9K non ha ancora inviato suggerimenti per questo gioco. Compariranno qui."],
    masked: ['Dấu ••• là thông tin cá nhân đã được che.', '••• marks covered personal details.', '••• 表示已遮盖的个人信息。', '••• indica datos personales ocultos.', '••• यानी छिपाई गई निजी जानकारी।', '••• تعني معلومات شخصية مخفية.', '••• : informations personnelles masquées.', '••• indica dados pessoais cobertos.', '••• — скрытые личные данные.', '••• は隠した個人情報です。', '•••는 가려진 개인정보예요.', '••• indica dati personali coperti.'],
    failed: ['Chưa tải được góp ý. Bạn thử lại nhé.', 'Could not load this. Please try again.', '加载失败，请重试。', 'No se pudo cargar. Inténtalo de nuevo.', 'लोड नहीं हुआ। फिर कोशिश करें।', 'تعذّر التحميل. حاول مرة أخرى.', 'Chargement impossible. Réessayez.', 'Não carregou. Tente de novo.', 'Не загрузилось. Попробуйте ещё раз.', '読み込めませんでした。もう一度お試しください。', '불러오지 못했어요. 다시 시도해 주세요.', 'Caricamento non riuscito. Riprova.'],
    retry: ['Thử lại', 'Try again', '重试', 'Reintentar', 'फिर कोशिश करें', 'أعد المحاولة', 'Réessayer', 'Tentar de novo', 'Ещё раз', '再試行', '다시 시도', 'Riprova'],
} as const;

export type StudioFeedbackCopy = { [K in keyof typeof TEXT]: string };

export function useStudioFeedbackCopy(): StudioFeedbackCopy {
    const i = Math.max(0, LOCALES.indexOf(useLanguage().locale as (typeof LOCALES)[number]));
    return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as StudioFeedbackCopy;
}
