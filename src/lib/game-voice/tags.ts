/**
 * Words of the common tags (rows of "GameFeedbackTag" with a `code`) in the 12 site languages.
 * Drawn on the server: the browser receives only the page's own language.
 */
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

export const COMMON_TAGS: Readonly<Record<string, readonly string[]>> = {
    looks: ['Hình đẹp', 'Looks great', '画面好看', 'Se ve genial', 'सुंदर दिखता है', 'شكل جميل', 'Beaux graphismes', 'Visual bonito', 'Красивая графика', '絵がきれい', '그림이 예뻐요', 'Bella grafica'],
    clear: ['Dễ hiểu', 'Easy to pick up', '容易上手', 'Fácil de entender', 'समझने में आसान', 'سهلة الفهم', 'Facile à comprendre', 'Fácil de entender', 'Всё понятно', 'わかりやすい', '이해하기 쉬워요', 'Facile da capire'],
    'with-friends': ['Vui khi chơi cùng bạn', 'Fun with friends', '和朋友玩很有趣', 'Divertido con amigos', 'दोस्तों के साथ मज़ेदार', 'ممتعة مع الأصدقاء', 'Sympa entre amis', 'Divertido com amigos', 'Весело с друзьями', '友だちと楽しい', '친구와 하면 재밌어요', 'Divertente con gli amici'],
    learned: ['Học được điều mới', 'Learned something', '学到了新东西', 'Aprendí algo nuevo', 'कुछ नया सीखा', 'تعلّمت شيئًا جديدًا', 'J’ai appris un truc', 'Aprendi algo novo', 'Узнал(а) новое', '新しい発見があった', '새로운 걸 배웠어요', 'Ho imparato qualcosa'],
    sound: ['Nhạc hay', 'Great music', '音乐好听', 'Buena música', 'बढ़िया संगीत', 'موسيقى رائعة', 'Bonne musique', 'Música boa', 'Классная музыка', '音楽がいい', '음악이 좋아요', 'Bella musica'],
    'too-hard': ['Khó quá', 'Too hard', '太难', 'Muy difícil', 'बहुत कठिन', 'صعبة جدًا', 'Trop difficile', 'Muito difícil', 'Слишком сложно', '難しすぎる', '너무 어려워요', 'Troppo difficile'],
    'too-easy': ['Dễ quá', 'Too easy', '太简单', 'Muy fácil', 'बहुत आसान', 'سهلة جدًا', 'Trop facile', 'Fácil demais', 'Слишком легко', '簡単すぎる', '너무 쉬워요', 'Troppo facile'],
    slow: ['Chậm, giật', 'Slow or laggy', '卡顿', 'Va lento', 'धीमा या अटकता है', 'بطيئة أو متقطعة', 'Lent ou saccadé', 'Lento ou travando', 'Тормозит', '重い、カクつく', '느리거나 끊겨요', 'Lento o a scatti'],
    unclear: ['Không hiểu luật', 'Rules unclear', '看不懂规则', 'No entiendo las reglas', 'नियम समझ नहीं आए', 'القواعد غير واضحة', 'Règles pas claires', 'Regras confusas', 'Непонятные правила', 'ルールがわからない', '규칙을 모르겠어요', 'Regole poco chiare'],
    bug: ['Gặp lỗi', 'Hit a bug', '遇到故障', 'Encontré un fallo', 'गड़बड़ी मिली', 'واجهت خللًا', 'J’ai vu un bug', 'Encontrei um erro', 'Есть ошибка', '不具合があった', '오류가 있어요', 'Ho trovato un bug'],
    'more-levels': ['Thêm màn', 'More levels', '更多关卡', 'Más niveles', 'और लेवल', 'مراحل أكثر', 'Plus de niveaux', 'Mais fases', 'Больше уровней', 'ステージを増やして', '스테이지를 더', 'Più livelli'],
    'more-characters': ['Thêm nhân vật', 'More characters', '更多角色', 'Más personajes', 'और किरदार', 'شخصيات أكثر', 'Plus de personnages', 'Mais personagens', 'Больше персонажей', 'キャラを増やして', '캐릭터를 더', 'Più personaggi'],
    'two-players': ['Thêm chế độ hai người', 'Two-player mode', '双人模式', 'Modo de dos jugadores', 'दो खिलाड़ी मोड', 'وضع للاعبَين', 'Mode deux joueurs', 'Modo para dois', 'Режим на двоих', '2人プレイ', '2인용 모드', 'Modalità a due'],
    'more-music': ['Thêm nhạc', 'More music', '更多音乐', 'Más música', 'और संगीत', 'موسيقى أكثر', 'Plus de musique', 'Mais músicas', 'Больше музыки', '曲を増やして', '음악을 더', 'Più musica'],
};

/** The tag in the page's language: a common tag's own words, else what the admin wrote. */
export function tagWords(locale: string, tag: { code: string | null; label: string; labelEn: string | null }): string {
    const i = Math.max(0, LOCALES.indexOf(locale as (typeof LOCALES)[number]));
    return (tag.code && COMMON_TAGS[tag.code]?.[i]) || (locale === 'vi' ? tag.label : (tag.labelEn ?? tag.label));
}
