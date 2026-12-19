/**
 * Wording of Admin › Link game (doc 33) in the 12 site languages (order of
 * src/constants/locales). Kept out of the shared catalogue: only this tab loads it.
 */
import { useLanguage } from '@/src/context/languageContext';

const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

const TEXT = {
    tab: ["Link game", "Game links", "游戏链接", "Enlaces de juegos", "गेम लिंक", "روابط الألعاب", "Liens des jeux", "Links dos jogos", "Ссылки игр", "ゲームのリンク", "게임 링크", "Link dei giochi"],
    lead: [
        "Mỗi đêm máy chủ kiểm một phần link game, cả kho trong khoảng một tuần. Game chết 2 lần kiểm liên tiếp được tạm ẩn khỏi kệ (không xoá) và tự trả về khi sống lại.",
        "Each night the server checks part of the game links, the whole catalogue in about a week. A game dead on 2 checks in a row is hidden from the shelves (not deleted) and comes back by itself when it works again.",
        "服务器每晚检查一部分游戏链接，大约一周查完整个游戏库。连续 2 次检查都失效的游戏会暂时从货架隐藏（不删除），恢复后自动回来。",
        "Cada noche el servidor revisa una parte de los enlaces, todo el catálogo en una semana aprox. Un juego caído en 2 revisiones seguidas se oculta de las estanterías (no se borra) y vuelve solo cuando funciona.",
        "सर्वर हर रात गेम लिंक का एक हिस्सा जाँचता है, लगभग एक हफ़्ते में पूरा संग्रह। लगातार 2 जाँच में बंद मिला गेम शेल्फ़ से छिपा दिया जाता है (हटाया नहीं जाता) और ठीक होने पर अपने-आप लौट आता है।",
        "يفحص الخادم كل ليلة جزءًا من روابط الألعاب، والمكتبة كلها في نحو أسبوع. اللعبة المعطّلة في فحصين متتاليين تُخفى من الرفوف (لا تُحذف) وتعود تلقائيًا عندما تعمل.",
        "Chaque nuit, le serveur vérifie une partie des liens, tout le catalogue en une semaine environ. Un jeu mort à 2 vérifications de suite est masqué des rayons (pas supprimé) et revient seul quand il remarche.",
        "Toda noite o servidor verifica parte dos links, o catálogo inteiro em cerca de uma semana. Um jogo fora do ar em 2 verificações seguidas sai das prateleiras (não é apagado) e volta sozinho quando funcionar.",
        "Каждую ночь сервер проверяет часть ссылок, весь каталог примерно за неделю. Игра, мёртвая 2 проверки подряд, скрывается с полок (не удаляется) и возвращается сама, когда снова работает.",
        "サーバーは毎晩ゲームリンクの一部を確認し、約 1 週間でカタログ全体を回ります。2 回続けて切れていたゲームは棚から一時的に隠され（削除はしません）、復活すると自動で戻ります。",
        "서버가 매일 밤 게임 링크 일부를 확인해 약 일주일에 전체를 돌아요. 2번 연속 죽은 게임은 선반에서 잠시 숨기고(삭제 안 함) 다시 살아나면 자동으로 돌아와요.",
        "Ogni notte il server controlla una parte dei link, tutto il catalogo in circa una settimana. Un gioco morto per 2 controlli di fila viene nascosto dagli scaffali (non cancellato) e torna da solo quando funziona.",
    ],
    notMigrated: [
        "Chưa bật: database chưa có bảng kiểm link (migration 20270115090000_game_link_health). Kệ game vẫn chạy bình thường.",
        "Not on yet: the database has no link-check table (migration 20270115090000_game_link_health). Shelves work as usual.",
        "尚未启用：数据库还没有链接检查表（迁移 20270115090000_game_link_health）。货架照常运行。",
        "Aún no activo: la base de datos no tiene la tabla (migración 20270115090000_game_link_health). Las estanterías funcionan igual.",
        "अभी चालू नहीं: डेटाबेस में लिंक-जाँच तालिका नहीं है (माइग्रेशन 20270115090000_game_link_health)। शेल्फ़ सामान्य रूप से चलते हैं।",
        "غير مفعّل بعد: لا يوجد جدول فحص الروابط في قاعدة البيانات (الترحيل 20270115090000_game_link_health). الرفوف تعمل كالمعتاد.",
        "Pas encore actif : la base n’a pas la table (migration 20270115090000_game_link_health). Les rayons fonctionnent normalement.",
        "Ainda não ativo: o banco não tem a tabela (migração 20270115090000_game_link_health). As prateleiras funcionam normalmente.",
        "Ещё не включено: в базе нет таблицы проверки (миграция 20270115090000_game_link_health). Полки работают как обычно.",
        "未有効：データベースにリンク確認テーブルがありません（マイグレーション 20270115090000_game_link_health）。棚は通常どおり動きます。",
        "아직 꺼짐: 데이터베이스에 링크 확인 테이블이 없어요 (마이그레이션 20270115090000_game_link_health). 선반은 평소대로 동작해요.",
        "Non ancora attivo: il database non ha la tabella (migrazione 20270115090000_game_link_health). Gli scaffali funzionano come sempre.",
    ],
    demoted: ["Đang bị hạ ({n})", "Hidden now ({n})", "已隐藏（{n}）", "Ocultos ({n})", "अभी छिपे ({n})", "مخفية الآن ({n})", "Masqués ({n})", "Ocultos ({n})", "Скрыты ({n})", "非表示中（{n}）", "숨김 중 ({n})", "Nascosti ({n})"],
    empty: ["Không có game nào bị hạ.", "No game is hidden.", "没有被隐藏的游戏。", "Ningún juego oculto.", "कोई गेम छिपा नहीं है।", "لا توجد لعبة مخفية.", "Aucun jeu masqué.", "Nenhum jogo oculto.", "Скрытых игр нет.", "非表示のゲームはありません。", "숨긴 게임이 없어요.", "Nessun gioco nascosto."],
    suspects: ["{n} game mới chết 1 lần, đêm sau kiểm lại.", "{n} games failed once; they are checked again next night.", "{n} 个游戏失效 1 次，明晚再查。", "{n} juegos fallaron una vez; se revisan la próxima noche.", "{n} गेम एक बार विफल हुए; अगली रात फिर जाँचे जाएँगे।", "{n} ألعاب فشلت مرة واحدة؛ يُعاد فحصها الليلة القادمة.", "{n} jeux ont échoué une fois ; revérifiés la nuit prochaine.", "{n} jogos falharam uma vez; são verificados de novo na próxima noite.", "Игр с одной неудачей: {n}; проверим следующей ночью.", "1 回失敗したゲーム {n} 件。次の夜に再確認します。", "한 번 실패한 게임 {n}개, 다음 밤에 다시 확인해요.", "{n} giochi falliti una volta; ricontrollati la notte dopo."],
    tracked: ["Đã kiểm {n} game", "{n} games checked so far", "已检查 {n} 个游戏", "{n} juegos revisados", "{n} गेम जाँचे गए", "تم فحص {n} لعبة", "{n} jeux vérifiés", "{n} jogos verificados", "Проверено игр: {n}", "確認済み {n} 件", "{n}개 확인함", "{n} giochi controllati"],
    reason: ["Lý do", "Reason", "原因", "Motivo", "कारण", "السبب", "Raison", "Motivo", "Причина", "理由", "이유", "Motivo"],
    lastCheck: ["Kiểm lần cuối", "Last check", "最近检查", "Última revisión", "अंतिम जाँच", "آخر فحص", "Dernière vérif.", "Última verificação", "Последняя проверка", "最終確認", "마지막 확인", "Ultimo controllo"],
    lastOk: ["Sống lần cuối", "Last working", "最近正常", "Último OK", "आख़िरी बार ठीक", "آخر عمل", "Dernier OK", "Último OK", "Работала", "最後に正常", "마지막 정상", "Ultimo OK"],
    hiddenSince: ["Ẩn từ", "Hidden since", "隐藏自", "Oculto desde", "कब से छिपा", "مخفية منذ", "Masqué depuis", "Oculto desde", "Скрыта с", "非表示開始", "숨긴 날", "Nascosto dal"],
    never: ["chưa từng", "never", "从未", "nunca", "कभी नहीं", "أبدًا", "jamais", "nunca", "никогда", "なし", "없음", "mai"],
    open: ["Mở link", "Open link", "打开链接", "Abrir enlace", "लिंक खोलें", "افتح الرابط", "Ouvrir le lien", "Abrir link", "Открыть ссылку", "リンクを開く", "링크 열기", "Apri link"],
    restore: ["Trả lại kệ", "Put back", "放回货架", "Devolver", "वापस रखें", "أعِدها", "Remettre", "Devolver", "Вернуть", "棚に戻す", "다시 올리기", "Rimetti"],
    restoreHint: ["Trả tay thì cần thêm 2 lần chết liên tiếp mới bị hạ lại.", "Put back by hand, it needs 2 more dead checks in a row to be hidden again.", "手动放回后，需要再连续失效 2 次才会再次隐藏。", "Devuelto a mano, necesita 2 fallos seguidos más para volver a ocultarse.", "हाथ से वापस रखने पर फिर छिपने के लिए लगातार 2 और विफल जाँच चाहिए।", "عند الإعادة يدويًا، تحتاج فشلين متتاليين آخرين لتُخفى مجددًا.", "Remis à la main, il lui faut 2 nouveaux échecs de suite pour être masqué.", "Devolvido à mão, precisa de mais 2 falhas seguidas para sair de novo.", "Возвращённой вручную игре нужно ещё 2 неудачи подряд, чтобы скрыться снова.", "手動で戻すと、再び隠れるにはさらに 2 回連続の失敗が必要です。", "직접 올리면 다시 숨기려면 연속 2번 더 실패해야 해요.", "Rimesso a mano, servono altri 2 fallimenti di fila per nasconderlo di nuovo."],
    runs: ["Các đêm kiểm gần đây", "Recent nightly checks", "最近的夜间检查", "Revisiones recientes", "हाल की रात्रि जाँचें", "فحوص الليالي الأخيرة", "Vérifications récentes", "Verificações recentes", "Последние проверки", "最近の夜間確認", "최근 밤 확인", "Controlli recenti"],
    runLine: [
        "{checked} game: {ok} sống, {unclear} chưa rõ, {dead} chết · hạ {demoted}, trả {restored}",
        "{checked} games: {ok} working, {unclear} unclear, {dead} dead · hidden {demoted}, back {restored}",
        "{checked} 个游戏：{ok} 正常，{unclear} 不确定，{dead} 失效 · 隐藏 {demoted}，恢复 {restored}",
        "{checked} juegos: {ok} OK, {unclear} dudosos, {dead} caídos · ocultos {demoted}, vueltos {restored}",
        "{checked} गेम: {ok} ठीक, {unclear} अस्पष्ट, {dead} बंद · छिपाए {demoted}, लौटे {restored}",
        "{checked} لعبة: {ok} تعمل، {unclear} غير واضحة، {dead} معطّلة · أُخفيت {demoted}، عادت {restored}",
        "{checked} jeux : {ok} OK, {unclear} incertains, {dead} morts · masqués {demoted}, revenus {restored}",
        "{checked} jogos: {ok} OK, {unclear} incertos, {dead} fora · ocultos {demoted}, de volta {restored}",
        "Игр {checked}: работают {ok}, неясно {unclear}, мертвы {dead} · скрыто {demoted}, вернулось {restored}",
        "{checked} 件：正常 {ok}、不明 {unclear}、切れ {dead} · 非表示 {demoted}、復帰 {restored}",
        "{checked}개: 정상 {ok}, 불명 {unclear}, 죽음 {dead} · 숨김 {demoted}, 복귀 {restored}",
        "{checked} giochi: {ok} OK, {unclear} incerti, {dead} morti · nascosti {demoted}, tornati {restored}",
    ],
    overCap: [
        "Không hạ game nào: {n} game cùng chết, vượt ngưỡng 2% kho. Có thể lỗi phía mình; xem lại trước khi ẩn tay.",
        "Nothing hidden: {n} games died at once, over the 2% limit. Maybe our side; check before hiding by hand.",
        "未隐藏任何游戏：{n} 个同时失效，超过库存 2% 的上限。可能是我方问题，手动隐藏前请先检查。",
        "No se ocultó nada: {n} juegos cayeron a la vez, más del 2%. Quizá es nuestro fallo; revisa antes de ocultar a mano.",
        "कुछ नहीं छिपाया: {n} गेम एक साथ बंद, 2% सीमा से ज़्यादा। शायद हमारी तरफ़ की दिक़्क़त; हाथ से छिपाने से पहले जाँचें।",
        "لم يُخفَ شيء: تعطّلت {n} لعبة دفعة واحدة، أكثر من حد 2%. ربما الخلل لدينا؛ تحقّق قبل الإخفاء يدويًا.",
        "Rien masqué : {n} jeux morts d’un coup, au-delà des 2 %. Peut-être de notre côté ; vérifiez avant de masquer à la main.",
        "Nada ocultado: {n} jogos caíram juntos, acima do limite de 2%. Talvez seja do nosso lado; confira antes de ocultar à mão.",
        "Ничего не скрыто: {n} игр упали разом, больше порога 2%. Возможно, сбой у нас; проверьте, прежде чем скрывать вручную.",
        "非表示なし：{n} 件が同時に切れ、2% の上限を超えました。こちら側の問題かもしれません。手動で隠す前に確認してください。",
        "숨기지 않음: {n}개가 한꺼번에 죽어 2% 한도를 넘었어요. 우리 쪽 문제일 수 있으니 직접 숨기기 전에 확인하세요.",
        "Niente nascosto: {n} giochi morti insieme, oltre il limite del 2%. Forse è un problema nostro; verifica prima di nascondere a mano.",
    ],
    suspectBatch: [
        "Quá nửa lô chết cùng lúc: coi là lỗi mạng phía mình, không đếm đêm này.",
        "More than half the batch failed at once: treated as our network, this night does not count.",
        "超过一半同时失效：视为我方网络问题，本晚不计。",
        "Más de la mitad falló a la vez: se trata como fallo de nuestra red, esta noche no cuenta.",
        "आधे से ज़्यादा एक साथ विफल: हमारे नेटवर्क की दिक़्क़त मानी गई, यह रात नहीं गिनी गई।",
        "فشل أكثر من نصف الدفعة معًا: اعتُبر خللًا في شبكتنا، ولا تُحتسب هذه الليلة.",
        "Plus de la moitié a échoué d’un coup : traité comme notre réseau, cette nuit ne compte pas.",
        "Mais da metade falhou de uma vez: tratado como falha da nossa rede, esta noite não conta.",
        "Больше половины упало разом: считаем сбоем нашей сети, эта ночь не учитывается.",
        "半数以上が同時に失敗：こちらのネットワーク障害とみなし、この夜は数えません。",
        "절반 넘게 한꺼번에 실패: 우리 네트워크 문제로 보고 이번 밤은 세지 않아요.",
        "Più di metà fallita insieme: trattato come problema della nostra rete, questa notte non conta.",
    ],
    noRuns: ["Chưa có đêm kiểm nào.", "No nightly check yet.", "还没有夜间检查。", "Aún no hay revisiones.", "अभी कोई रात्रि जाँच नहीं।", "لا يوجد فحص ليلي بعد.", "Aucune vérification pour l’instant.", "Nenhuma verificação ainda.", "Проверок пока не было.", "まだ夜間確認はありません。", "아직 밤 확인이 없어요.", "Ancora nessun controllo."],
} as const;

export type LinkHealthCopy = { [K in keyof typeof TEXT]: string };

export function linkHealthCopy(locale: string): LinkHealthCopy {
    const i = Math.max(0, LOCALES.indexOf(locale.slice(0, 2) as (typeof LOCALES)[number]));
    return Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as LinkHealthCopy;
}

export function useLinkHealthCopy(): LinkHealthCopy {
    const { locale } = useLanguage();
    return linkHealthCopy(locale);
}
