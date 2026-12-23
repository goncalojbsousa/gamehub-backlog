/**
 * Wording of Admin › Góp ý › theo game (doc 95) in the 12 site languages (order of
 * src/constants/locales). Kept out of the shared catalogue: only this tab loads it.
 */
import { useLanguage } from '@/src/context/languageContext';

const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

const TEXT = {
    title: ['Góp ý theo game', 'Feedback by game', '按游戏查看意见', 'Opiniones por juego', 'गेम के अनुसार सुझाव', 'الملاحظات حسب اللعبة', 'Avis par jeu', 'Sugestões por jogo', 'Отзывы по играм', 'ゲーム別のご意見', '게임별 의견', 'Suggerimenti per gioco'],
    lead: ['Chọn một game để xem số đếm thẻ, soạn thẻ riêng và viết ý tưởng. Danh sách góp ý bên dưới cũng lọc theo game đó.', 'Choose a game to see its tag counts, write its own tags and its ideas. The list below is filtered by it too.', '选择一款游戏，查看标签计数、编写专属标签和点子。下方列表也会按该游戏筛选。', 'Elige un juego para ver sus etiquetas, crear las propias y escribir ideas. La lista de abajo también se filtra.', 'टैग की गिनती देखने, अपने टैग और विचार लिखने के लिए गेम चुनें। नीचे की सूची भी उसी से छनेगी।', 'اختر لعبة لترى عدد البطاقات وتكتب بطاقاتها وأفكارها. تُصفّى القائمة أدناه أيضًا.', 'Choisissez un jeu pour voir ses étiquettes, créer les siennes et écrire ses idées. La liste ci-dessous est filtrée aussi.', 'Escolha um jogo para ver as etiquetas, criar as próprias e escrever ideias. A lista abaixo também é filtrada.', 'Выберите игру: счётчики меток, свои метки и идеи. Список ниже тоже фильтруется.', 'ゲームを選ぶと、タグの集計、専用タグ、アイデアを扱えます。下の一覧も絞り込まれます。', '게임을 고르면 태그 집계를 보고 전용 태그와 아이디어를 쓸 수 있어요. 아래 목록도 걸러져요.', 'Scegli un gioco per vedere i conteggi, creare etichette proprie e scrivere idee. Anche l’elenco sotto viene filtrato.'],
    search: ['Tìm game', 'Find a game', '查找游戏', 'Buscar un juego', 'गेम खोजें', 'ابحث عن لعبة', 'Chercher un jeu', 'Buscar jogo', 'Найти игру', 'ゲームを探す', '게임 찾기', 'Cerca un gioco'],
    all: ['Mọi game', 'All games', '所有游戏', 'Todos los juegos', 'सभी गेम', 'كل الألعاب', 'Tous les jeux', 'Todos os jogos', 'Все игры', 'すべてのゲーム', '모든 게임', 'Tutti i giochi'],
    active: ['Game có nhiều lượt bấm nhất', 'Games with the most taps', '点选最多的游戏', 'Juegos con más toques', 'सबसे ज़्यादा टैप वाले गेम', 'الألعاب الأكثر لمسًا', 'Jeux les plus touchés', 'Jogos com mais toques', 'Больше всего нажатий', 'タップの多いゲーム', '탭이 많은 게임', 'Giochi con più tocchi'],
    none: ['Chưa có lượt bấm nào.', 'No taps yet.', '还没有点选。', 'Aún no hay toques.', 'अभी कोई टैप नहीं।', 'لا لمسات بعد.', 'Aucun appui pour l’instant.', 'Nenhum toque ainda.', 'Нажатий пока нет.', 'まだタップがありません。', '아직 탭이 없어요.', 'Ancora nessun tocco.'],
    notFound: ['Không tìm thấy game nào.', 'No game found.', '没有找到游戏。', 'No se encontró ningún juego.', 'कोई गेम नहीं मिला।', 'لم يُعثر على لعبة.', 'Aucun jeu trouvé.', 'Nenhum jogo encontrado.', 'Игра не найдена.', '見つかりませんでした。', '게임을 찾지 못했어요.', 'Nessun gioco trovato.'],
    tags: ['Thẻ góp ý', 'Tags', '意见标签', 'Etiquetas', 'टैग', 'البطاقات', 'Étiquettes', 'Etiquetas', 'Метки', 'タグ', '태그', 'Etichette'],
    kind_LIKE: ['Điều tốt', 'What’s good', '优点', 'Lo bueno', 'अच्छी बातें', 'ما أعجبك', 'Les plus', 'O que é bom', 'Хорошо', 'よいところ', '좋은 점', 'Cosa va bene'],
    kind_PROBLEM: ['Chưa ổn', 'Not quite right', '不足', 'Lo mejorable', 'जो ठीक नहीं', 'ما يحتاج إلى تحسين', 'Les moins', 'O que falta acertar', 'Не очень', '気になるところ', '아쉬운 점', 'Cosa non va'],
    kind_IDEA: ['Gợi ý', 'Suggestions', '建议', 'Sugerencias', 'सुझाव', 'اقتراحات', 'Suggestions', 'Sugestões', 'Предложения', '提案', '제안', 'Suggerimenti'],
    own: ['Thẻ riêng', 'Own tag', '专属标签', 'Propia', 'अपना टैग', 'بطاقة خاصة', 'Propre au jeu', 'Própria', 'Своя метка', '専用タグ', '전용 태그', 'Propria'],
    hide: ['Ẩn', 'Hide', '隐藏', 'Ocultar', 'छिपाएँ', 'إخفاء', 'Masquer', 'Ocultar', 'Скрыть', '隠す', '숨기기', 'Nascondi'],
    show: ['Hiện lại', 'Show again', '重新显示', 'Mostrar', 'फिर दिखाएँ', 'إظهار', 'Réafficher', 'Mostrar', 'Показать', '再表示', '다시 표시', 'Mostra'],
    newTag: ['Thêm thẻ riêng cho game này', 'Add a tag for this game', '为这款游戏添加标签', 'Añadir etiqueta a este juego', 'इस गेम के लिए टैग जोड़ें', 'أضف بطاقة لهذه اللعبة', 'Ajouter une étiquette à ce jeu', 'Adicionar etiqueta a este jogo', 'Добавить метку для игры', 'このゲームにタグを追加', '이 게임에 태그 추가', 'Aggiungi un’etichetta'],
    vi: ['Tiếng Việt', 'Vietnamese', '越南语', 'Vietnamita', 'वियतनामी', 'الفيتنامية', 'Vietnamien', 'Vietnamita', 'Вьетнамский', 'ベトナム語', '베트남어', 'Vietnamita'],
    en: ['Tiếng Anh (nên có)', 'English (recommended)', '英语（建议填写）', 'Inglés (recomendado)', 'अंग्रेज़ी (बेहतर)', 'الإنجليزية (مستحسنة)', 'Anglais (conseillé)', 'Inglês (recomendado)', 'Английский (желательно)', '英語（推奨）', '영어 (권장)', 'Inglese (consigliato)'],
    add: ['Thêm', 'Add', '添加', 'Añadir', 'जोड़ें', 'إضافة', 'Ajouter', 'Adicionar', 'Добавить', '追加', '추가', 'Aggiungi'],
    ideas: ['Ý tưởng', 'Ideas', '点子', 'Ideas', 'विचार', 'الأفكار', 'Idées', 'Ideias', 'Идеи', 'アイデア', '아이디어', 'Idee'],
    newIdea: ['Viết một ý tưởng, bằng lời của Game9K', 'Write an idea, in Game9K’s words', '用 Game9K 的话写一个点子', 'Escribe una idea con palabras de Game9K', 'Game9K के शब्दों में विचार लिखें', 'اكتب فكرة بكلمات Game9K', 'Écrire une idée, avec les mots de Game9K', 'Escreva uma ideia com as palavras da Game9K', 'Напишите идею словами Game9K', 'Game9K の言葉でアイデアを書く', 'Game9K의 말로 아이디어 쓰기', 'Scrivi un’idea con parole di Game9K'],
    ideaHint: ['6–80 ký tự. Không chép lời hay tên của người chơi.', '6–80 characters. Never copy a player’s words or name.', '6–80 个字符。不要照抄玩家的话或名字。', '6–80 caracteres. No copies palabras ni nombres de jugadores.', '6–80 अक्षर। खिलाड़ी के शब्द या नाम न लिखें।', '6–80 حرفًا. لا تنسخ كلام لاعب أو اسمه.', '6 à 80 caractères. Ne copiez ni les mots ni le nom d’un joueur.', '6–80 caracteres. Não copie palavras nem nomes de jogadores.', '6–80 знаков. Не копируйте слова и имена игроков.', '6〜80 文字。プレイヤーの言葉や名前は写さないこと。', '6–80자. 플레이어의 말이나 이름을 그대로 쓰지 마세요.', '6–80 caratteri. Non copiare parole o nomi dei giocatori.'],
    status: ['Trạng thái', 'Status', '状态', 'Estado', 'स्थिति', 'الحالة', 'Statut', 'Situação', 'Статус', '状況', '상태', 'Stato'],
    st_REVIEW: ['Đang xem', 'Being looked at', '查看中', 'En revisión', 'देखा जा रहा है', 'قيد المراجعة', 'En cours d’examen', 'Em análise', 'Рассматривается', '確認中', '검토 중', 'In esame'],
    st_PLANNED: ['Sẽ làm', 'Planned', '计划中', 'Previsto', 'योजना में', 'مخطط له', 'Prévu', 'Planejada', 'В планах', '対応予定', '반영 예정', 'In programma'],
    st_DONE: ['Đã làm', 'Done', '已完成', 'Hecho', 'हो गया', 'تم', 'Fait', 'Feita', 'Сделано', '対応済み', '반영 완료', 'Fatto'],
    st_DECLINED: ['Đã cân nhắc, chưa làm', 'Considered, not for now', '已考虑，暂不做', 'Estudiada, por ahora no', 'विचार किया, अभी नहीं', 'دُرست، ليس الآن', 'Étudié, pas pour l’instant', 'Avaliada, por enquanto não', 'Обдумали, пока нет', '検討済み、今は見送り', '검토했지만 아직은 안 해요', 'Valutata, per ora no'],
    reason: ['Lý do (bắt buộc, 10–300 ký tự, hiện trên trang)', 'Reason (required, 10–300 characters, shown on the page)', '原因（必填，10–300 个字符，会显示在页面上）', 'Motivo (obligatorio, 10–300 caracteres, visible en la página)', 'कारण (ज़रूरी, 10–300 अक्षर, पेज पर दिखेगा)', 'السبب (إلزامي، 10–300 حرف، يظهر في الصفحة)', 'Raison (obligatoire, 10 à 300 caractères, visible sur la page)', 'Motivo (obrigatório, 10–300 caracteres, visível na página)', 'Причина (обязательно, 10–300 знаков, видна на странице)', '理由（必須、10〜300 文字、ページに表示）', '이유 (필수, 10–300자, 페이지에 표시)', 'Motivo (obbligatorio, 10–300 caratteri, visibile sulla pagina)'],
    update: ['Tin đã làm ý tưởng này (gắn vào là “Đã làm”)', 'Post that carried it out (linking marks it Done)', '实现该点子的更新（关联后即为“已完成”）', 'Novedad que la hizo realidad (al enlazar queda “Hecho”)', 'जिस पोस्ट में यह हुआ (जोड़ने पर “हो गया”)', 'المنشور الذي نفّذها (الربط يجعلها «تم»)', 'Publication qui l’a réalisée (la lier la passe à « Fait »)', 'Novidade que a realizou (ligar marca como “Feita”)', 'Запись, где это сделано (связь ставит «Сделано»)', '実現したお知らせ（紐づけると「対応済み」）', '반영한 소식 (연결하면 “반영 완료”)', 'Post che l’ha realizzata (collegarlo la segna “Fatto”)'],
    noUpdate: ['Chưa gắn tin nào', 'No post linked', '未关联', 'Sin enlazar', 'कोई पोस्ट नहीं', 'لا منشور', 'Aucune publication', 'Nenhuma novidade', 'Нет связи', '未紐づけ', '연결 안 됨', 'Nessun post'],
    save: ['Lưu', 'Save', '保存', 'Guardar', 'सेव करें', 'حفظ', 'Enregistrer', 'Salvar', 'Сохранить', '保存', '저장', 'Salva'],
    saved: ['Đã lưu', 'Saved', '已保存', 'Guardado', 'सेव हो गया', 'تم الحفظ', 'Enregistré', 'Salvo', 'Сохранено', '保存しました', '저장됨', 'Salvato'],
    remove: ['Xoá ý tưởng', 'Delete idea', '删除点子', 'Eliminar idea', 'विचार हटाएँ', 'حذف الفكرة', 'Supprimer l’idée', 'Excluir ideia', 'Удалить идею', 'アイデアを削除', '아이디어 삭제', 'Elimina idea'],
    invalid: ['Chưa lưu được. Kiểm tra lại độ dài chữ và lý do.', 'Not saved. Check the length of the text and the reason.', '未保存。请检查文字长度和原因。', 'No se guardó. Revisa la longitud y el motivo.', 'सेव नहीं हुआ। लंबाई और कारण जाँचें।', 'لم يُحفظ. راجع طول النص والسبب.', 'Non enregistré. Vérifiez la longueur et la raison.', 'Não foi salvo. Confira o tamanho e o motivo.', 'Не сохранено. Проверьте длину текста и причину.', '保存できません。文字数と理由を確認してください。', '저장하지 못했어요. 글자 수와 이유를 확인해 주세요.', 'Non salvato. Controlla lunghezza e motivo.'],
} as const;

export type GameVoiceAdminCopy = { [K in keyof typeof TEXT]: string };

export function useGameVoiceAdminCopy(): GameVoiceAdminCopy {
    const i = Math.max(0, LOCALES.indexOf(useLanguage().locale as (typeof LOCALES)[number]));
    return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as GameVoiceAdminCopy;
}
