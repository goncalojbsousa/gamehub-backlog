/**
 * Wording of "Góp ý của game thủ" on /studio/insights (doc 95 §3.2) in the 12 site languages (order of
 * src/constants/locales). Loaded with that section only.
 */
import { useLanguage } from '@/src/context/languageContext';

const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

const TEXT = {
    title: ['Góp ý của game thủ', 'What players say', '玩家意见', 'Lo que dicen los jugadores', 'खिलाड़ियों की राय', 'آراء اللاعبين', 'L’avis des joueurs', 'O que os jogadores dizem', 'Отзывы игроков', 'プレイヤーの声', '플레이어 의견', 'Cosa dicono i giocatori'],
    lead: ['Đọc để làm bản mới tốt hơn. Đây là lời riêng tư: xin đừng đăng lại hay tìm cách nhận ra người viết. Mã “Game thủ #…” chỉ có nghĩa với studio của bạn.', 'Read it to make your next version better. These words are private: please do not repost them or try to find out who wrote them. A “Player #…” code only means something to your studio.', '用来改进你的下一个版本。这些内容是私密的：请勿转发，也不要试图找出作者。“玩家 #…”代码只对你的工作室有意义。', 'Léelo para mejorar tu próxima versión. Son palabras privadas: no las publiques ni intentes saber quién las escribió. El código «Jugador #…» solo tiene sentido para tu estudio.', 'अगला वर्शन बेहतर बनाने के लिए पढ़ें। ये बातें निजी हैं: इन्हें दोबारा पोस्ट न करें और लिखने वाले को पहचानने की कोशिश न करें। “खिलाड़ी #…” कोड सिर्फ़ आपके स्टूडियो के लिए है।', 'اقرأها لتحسين إصدارك القادم. هذه كلمات خاصة: لا تعد نشرها ولا تحاول معرفة كاتبها. رمز «لاعب #…» لا معنى له إلا لاستوديوك.', 'À lire pour améliorer votre prochaine version. Ces mots sont privés : ne les republiez pas et ne cherchez pas qui les a écrits. Le code « Joueur #… » n’a de sens que pour votre studio.', 'Leia para melhorar a próxima versão. São palavras privadas: não republique nem tente descobrir quem escreveu. O código “Jogador #…” só vale para o seu estúdio.', 'Читайте, чтобы улучшить следующую версию. Это личные слова: не публикуйте их и не пытайтесь узнать автора. Код «Игрок #…» имеет смысл только для вашей студии.', '次のバージョンの改善に役立ててください。非公開の声です。転載や書いた人の特定はしないでください。「プレイヤー #…」はあなたのスタジオだけのコードです。', '다음 버전을 더 좋게 만드는 데 써 주세요. 비공개 글이니 다시 올리거나 쓴 사람을 찾으려 하지 마세요. “플레이어 #…” 코드는 이 스튜디오에서만 의미가 있어요.', 'Leggili per migliorare la prossima versione. Sono parole private: non ripubblicarle e non cercare chi le ha scritte. Il codice “Giocatore #…” vale solo per il tuo studio.'],
    game: ['Game', 'Game', '游戏', 'Juego', 'गेम', 'اللعبة', 'Jeu', 'Jogo', 'Игра', 'ゲーム', '게임', 'Gioco'],
    version: ['Bản game', 'Version', '版本', 'Versión', 'वर्शन', 'الإصدار', 'Version', 'Versão', 'Версия', 'バージョン', '버전', 'Versione'],
    everyVersion: ['Mọi bản', 'All versions', '所有版本', 'Todas', 'सभी वर्शन', 'كل الإصدارات', 'Toutes', 'Todas', 'Все версии', 'すべて', '모든 버전', 'Tutte'],
    live: ['đang chạy', 'live', '当前', 'activa', 'लाइव', 'الحالي', 'en ligne', 'no ar', 'текущая', '公開中', '현재', 'attiva'],
    noVersion: ['chưa rõ bản', 'version unknown', '版本未知', 'versión desconocida', 'वर्शन अज्ञात', 'إصدار غير معروف', 'version inconnue', 'versão desconhecida', 'версия неизвестна', 'バージョン不明', '버전 알 수 없음', 'versione sconosciuta'],
    kind_LIKE: ['Điều tốt', 'What’s good', '优点', 'Lo bueno', 'अच्छी बातें', 'ما أعجبهم', 'Les plus', 'O que é bom', 'Хорошо', 'よいところ', '좋은 점', 'Cosa va bene'],
    kind_PROBLEM: ['Chưa ổn', 'Not quite right', '不足', 'Lo mejorable', 'जो ठीक नहीं', 'ما يحتاج إلى تحسين', 'Les moins', 'O que falta acertar', 'Не очень', '気になるところ', '아쉬운 점', 'Cosa non va'],
    kind_IDEA: ['Gợi ý', 'Suggestions', '建议', 'Sugerencias', 'सुझाव', 'اقتراحات', 'Suggestions', 'Sugestões', 'Предложения', '提案', '제안', 'Suggerimenti'],
    everyKind: ['Tất cả', 'All', '全部', 'Todo', 'सभी', 'الكل', 'Tout', 'Tudo', 'Все', 'すべて', '전체', 'Tutto'],
    player: ['Game thủ #{code}', 'Player #{code}', '玩家 #{code}', 'Jugador #{code}', 'खिलाड़ी #{code}', 'لاعب #{code}', 'Joueur #{code}', 'Jogador #{code}', 'Игрок #{code}', 'プレイヤー #{code}', '플레이어 #{code}', 'Giocatore #{code}'],
    tags: ['Thẻ được bấm', 'Tags tapped', '被点选的标签', 'Etiquetas tocadas', 'टैप किए गए टैग', 'البطاقات الملموسة', 'Étiquettes touchées', 'Etiquetas tocadas', 'Нажатые метки', '押されたタグ', '누른 태그', 'Etichette toccate'],
    ideas: ['Ý tưởng do Game9K viết', 'Ideas written by Game9K', 'Game9K 整理的点子', 'Ideas escritas por Game9K', 'Game9K के लिखे विचार', 'أفكار كتبها Game9K', 'Idées rédigées par Game9K', 'Ideias escritas pela Game9K', 'Идеи от Game9K', 'Game9K がまとめたアイデア', 'Game9K가 정리한 아이디어', 'Idee scritte da Game9K'],
    notes: ['Lời game thủ viết', 'What players wrote', '玩家写的内容', 'Lo que escribieron', 'खिलाड़ियों ने क्या लिखा', 'ما كتبه اللاعبون', 'Ce qu’ils ont écrit', 'O que escreveram', 'Что написали игроки', 'プレイヤーが書いたこと', '플레이어가 쓴 글', 'Cosa hanno scritto'],
    none: ['Chưa có lời nào. Khi game thủ viết ở trang game, bạn sẽ đọc được ở đây.', 'Nothing yet. What players write on the game page will show here.', '还没有内容。玩家在游戏页面写的意见会显示在这里。', 'Aún nada. Lo que escriban en la página del juego aparecerá aquí.', 'अभी कुछ नहीं। गेम पेज पर खिलाड़ी जो लिखेंगे, यहाँ दिखेगा।', 'لا شيء بعد. سيظهر هنا ما يكتبه اللاعبون في صفحة اللعبة.', 'Rien pour l’instant. Ce que les joueurs écrivent sur la page du jeu apparaîtra ici.', 'Nada ainda. O que escreverem na página do jogo aparece aqui.', 'Пока пусто. Здесь появится то, что игроки напишут на странице игры.', 'まだありません。ゲームページで書かれた声がここに表示されます。', '아직 없어요. 게임 페이지에서 쓴 글이 여기에 보여요.', 'Ancora niente. Qui comparirà ciò che scrivono sulla pagina del gioco.'],
    masked: ['Dấu ••• là thông tin cá nhân đã được che.', '••• marks covered personal details.', '••• 表示已遮盖的个人信息。', '••• indica datos personales ocultos.', '••• यानी छिपाई गई निजी जानकारी।', '••• تعني معلومات شخصية مخفية.', '••• : informations personnelles masquées.', '••• indica dados pessoais cobertos.', '••• — скрытые личные данные.', '••• は隠した個人情報です。', '•••는 가려진 개인정보예요.', '••• indica dati personali coperti.'],
    failed: ['Chưa tải được góp ý. Bạn thử lại nhé.', 'Could not load this. Please try again.', '加载失败，请重试。', 'No se pudo cargar. Inténtalo de nuevo.', 'लोड नहीं हुआ। फिर कोशिश करें।', 'تعذّر التحميل. حاول مرة أخرى.', 'Chargement impossible. Réessayez.', 'Não carregou. Tente de novo.', 'Не загрузилось. Попробуйте ещё раз.', '読み込めませんでした。もう一度お試しください。', '불러오지 못했어요. 다시 시도해 주세요.', 'Caricamento non riuscito. Riprova.'],
    retry: ['Thử lại', 'Try again', '重试', 'Reintentar', 'फिर कोशिश करें', 'أعد المحاولة', 'Réessayer', 'Tentar de novo', 'Ещё раз', '再試行', '다시 시도', 'Riprova'],
} as const;

export type StudioFeedbackCopy = { [K in keyof typeof TEXT]: string };

export function useStudioFeedbackCopy(): StudioFeedbackCopy {
    const i = Math.max(0, LOCALES.indexOf(useLanguage().locale as (typeof LOCALES)[number]));
    return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as StudioFeedbackCopy;
}
