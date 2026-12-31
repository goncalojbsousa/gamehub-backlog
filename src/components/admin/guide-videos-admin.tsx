'use client';

/**
 * Admin › Video hướng dẫn (doc 159): no YouTube link a player sends is shown before a yes here. The queue is
 * oldest first; a reported video, or one YouTube no longer clears, comes back to it. Never the account or email.
 */
import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { localeCodes, type LocaleCode } from '@/src/constants/locales';
import { useLanguage } from '@/src/context/languageContext';
import { guideCopy } from '@/src/lib/guide-videos/copy';
import { watchUrl, type AdminGuide, type GuideStatus } from '@/src/lib/guide-videos/rules';

/** In the order of localeCodes. */
const TEXT = {
    title: ['Video hướng dẫn người chơi gửi', 'Guide videos from players', '玩家提交的视频攻略', 'Guías en vídeo de jugadores', 'खिलाड़ियों के वीडियो गाइड', 'أدلة الفيديو من اللاعبين', 'Guides vidéo des joueurs', 'Guias em vídeo dos jogadores', 'Видеогайды от игроков', 'プレイヤーからの動画ガイド', '플레이어가 보낸 영상 가이드', 'Guide video dai giocatori'],
    lead: ['Xem hết video trên YouTube rồi mới duyệt: đúng game, không cờ bạc, không máu me, không xin thông tin. Mỗi game hiện tối đa 3 video, chỉ cho người từ 18 tuổi. Một báo cáo là video tạm ẩn và quay lại đây.', 'Watch the whole video on YouTube before approving: right game, no gambling, no gore, no asking for personal details. Up to 3 per game, shown to adults only. One report hides a video and brings it back here.', '请在 YouTube 看完整个视频再通过：游戏正确，无赌博、无血腥、不索要个人信息。每个游戏最多显示 3 个，仅对成年人显示。一次举报即暂时隐藏并回到这里。', 'Mira todo el vídeo en YouTube antes de aprobar: el juego correcto, sin apuestas, sin violencia gráfica y sin pedir datos. Máximo 3 por juego, solo para adultos. Una denuncia lo oculta y lo devuelve aquí.', 'मंज़ूरी से पहले YouTube पर पूरा वीडियो देखें: सही गेम, जुआ नहीं, ख़ून-ख़राबा नहीं, निजी जानकारी की माँग नहीं। हर गेम पर अधिकतम 3, सिर्फ़ वयस्कों को। एक रिपोर्ट पर वीडियो छिपकर यहाँ लौटता है।', 'شاهد الفيديو كاملًا على YouTube قبل الموافقة: اللعبة الصحيحة، بلا قمار ولا دماء ولا طلب معلومات. حتى 3 لكل لعبة وللبالغين فقط. بلاغ واحد يخفي الفيديو ويعيده إلى هنا.', 'Regardez toute la vidéo sur YouTube avant d’accepter : le bon jeu, sans jeux d’argent, sans scènes sanglantes, sans demande d’informations. 3 par jeu au plus, pour les adultes seulement. Un signalement la masque et la renvoie ici.', 'Veja o vídeo inteiro no YouTube antes de aprovar: jogo certo, sem apostas, sem sangue, sem pedir dados. Até 3 por jogo, só para adultos. Uma denúncia oculta o vídeo e o traz de volta aqui.', 'Посмотрите видео на YouTube целиком: та ли игра, нет ли азартных игр, крови и просьб о личных данных. До 3 на игру, только для взрослых. Одна жалоба скрывает видео и возвращает его сюда.', '承認の前に YouTube で最後まで見てください。正しいゲームか、賭博・流血・個人情報の要求がないか。1 ゲーム 3 本まで、大人だけに表示。報告が 1 件あると非表示になりここに戻ります。', '승인 전에 YouTube에서 끝까지 보세요. 맞는 게임인지, 도박·유혈·개인정보 요구가 없는지. 게임당 최대 3개, 성인에게만 보여요. 신고 1건이면 숨겨지고 여기로 돌아와요.', 'Guarda tutto il video su YouTube prima di approvare: gioco giusto, niente azzardo, niente sangue, nessuna richiesta di dati. Massimo 3 per gioco, solo per adulti. Una segnalazione lo nasconde e lo riporta qui.'],
    off: ['Phần này đang tắt: chưa có YOUTUBE_API_KEY trên máy chủ.', 'This part is off: the server has no YOUTUBE_API_KEY.', '此功能已关闭：服务器没有 YOUTUBE_API_KEY。', 'Esta parte está apagada: falta YOUTUBE_API_KEY en el servidor.', 'यह हिस्सा बंद है: सर्वर पर YOUTUBE_API_KEY नहीं है।', 'هذا القسم متوقف: لا يوجد YOUTUBE_API_KEY على الخادم.', 'Cette partie est désactivée : YOUTUBE_API_KEY manque sur le serveur.', 'Esta parte está desligada: falta YOUTUBE_API_KEY no servidor.', 'Раздел выключен: на сервере нет YOUTUBE_API_KEY.', 'この機能はオフです。サーバーに YOUTUBE_API_KEY がありません。', '이 기능은 꺼져 있어요. 서버에 YOUTUBE_API_KEY가 없어요.', 'Questa parte è spenta: manca YOUTUBE_API_KEY sul server.'],
    PENDING: ['Chờ duyệt', 'Waiting', '待审核', 'Pendientes', 'प्रतीक्षा में', 'قيد الانتظار', 'En attente', 'Aguardando', 'Ждут', '確認待ち', '대기 중', 'In attesa'],
    APPROVED: ['Đang hiện', 'Shown', '已显示', 'Visibles', 'दिख रहे हैं', 'ظاهرة', 'Affichées', 'Visíveis', 'Показаны', '表示中', '공개됨', 'Visibili'],
    REJECTED: ['Không đăng', 'Not published', '未发布', 'No publicados', 'अप्रकाशित', 'غير منشورة', 'Non publiées', 'Não publicados', 'Не опубликованы', '非公開', '게시 안 함', 'Non pubblicati'],
    empty: ['Không có video nào ở đây.', 'No videos here.', '这里没有视频。', 'No hay vídeos aquí.', 'यहाँ कोई वीडियो नहीं है।', 'لا توجد فيديوهات هنا.', 'Aucune vidéo ici.', 'Nenhum vídeo aqui.', 'Здесь нет видео.', 'ここに動画はありません。', '여기에는 영상이 없어요.', 'Nessun video qui.'],
    watch: ['Xem trên YouTube', 'Watch on YouTube', '在 YouTube 观看', 'Ver en YouTube', 'YouTube पर देखें', 'المشاهدة على YouTube', 'Voir sur YouTube', 'Ver no YouTube', 'Смотреть на YouTube', 'YouTube で見る', 'YouTube에서 보기', 'Guarda su YouTube'],
    approve: ['Duyệt', 'Approve', '通过', 'Aprobar', 'मंज़ूर करें', 'موافقة', 'Accepter', 'Aprovar', 'Одобрить', '承認', '승인', 'Approva'],
    reject: ['Không đăng', 'Do not publish', '不发布', 'No publicar', 'प्रकाशित न करें', 'عدم النشر', 'Ne pas publier', 'Não publicar', 'Не публиковать', '公開しない', '게시하지 않기', 'Non pubblicare'],
    down: ['Gỡ xuống', 'Take down', '下架', 'Retirar', 'हटाएँ', 'إزالة', 'Retirer', 'Tirar do ar', 'Снять', '取り下げる', '내리기', 'Rimuovi'],
    reports: ['Bị báo cáo: {why}', 'Reported: {why}', '被举报：{why}', 'Denunciado: {why}', 'रिपोर्ट हुई: {why}', 'أُبلغ عنه: {why}', 'Signalée : {why}', 'Denunciado: {why}', 'Жалоба: {why}', '報告あり：{why}', '신고됨: {why}', 'Segnalato: {why}'],
    full: ['Game này đã đủ 3 video. Gỡ một video cũ trước.', 'This game already shows 3 videos. Take one down first.', '该游戏已显示 3 个视频，请先下架一个。', 'Este juego ya muestra 3 vídeos. Retira uno antes.', 'इस गेम पर पहले से 3 वीडियो हैं। पहले एक हटाएँ।', 'تعرض هذه اللعبة 3 فيديوهات بالفعل. أزل واحدًا أولًا.', 'Ce jeu affiche déjà 3 vidéos. Retirez-en une d’abord.', 'Este jogo já mostra 3 vídeos. Tire um antes.', 'У этой игры уже 3 видео. Сначала снимите одно.', 'このゲームにはすでに 3 本あります。先に 1 本取り下げてください。', '이 게임에는 이미 영상 3개가 있어요. 먼저 하나를 내리세요.', 'Questo gioco mostra già 3 video. Rimuovine uno prima.'],
    failed: ['Chưa làm được. Hãy thử lại.', 'That did not work. Please try again.', '没有成功，请重试。', 'No ha funcionado. Inténtalo de nuevo.', 'यह नहीं हो पाया। फिर कोशिश करें।', 'لم ينجح ذلك. حاول مرة أخرى.', 'Cela n’a pas marché. Réessayez.', 'Não deu certo. Tente de novo.', 'Не получилось. Попробуйте ещё раз.', 'うまくいきませんでした。もう一度お試しください。', '잘 되지 않았어요. 다시 시도해 주세요.', 'Non ha funzionato. Riprova.'],
} satisfies Record<string, readonly string[]>;

/** The dashboard tab's name (doc 159), in the same 12 languages as the panel's title. */
export const guideVideosTitle = (locale: LocaleCode): string => TEXT.title[Math.max(0, localeCodes.indexOf(locale))];

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
const button = 'inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-60';
const primary = 'min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background';

export function GuideVideosAdmin() {
    const { locale } = useLanguage();
    const at = Math.max(0, localeCodes.indexOf(locale));
    const x = (key: keyof typeof TEXT) => TEXT[key][at];
    const c = guideCopy(locale);
    const [status, setStatus] = useState<GuideStatus>('PENDING');
    const [items, setItems] = useState<AdminGuide[] | null>(null);
    const [pending, setPending] = useState<number | null>(null);
    const [ready, setReady] = useState(true);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`/api/admin/guide-videos?status=${status}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { items: AdminGuide[]; pending: number; ready: boolean };
            setItems(data.items);
            setPending(data.pending);
            setReady(data.ready);
        } catch {
            setProblem(TEXT.failed[at]);
            setItems([]);
        }
    }, [status, at]);
    useEffect(() => {
        void load();
    }, [load]);

    async function change(id: string, to: 'APPROVED' | 'REJECTED') {
        setBusy(true);
        setProblem(null);
        try {
            const res = await fetch('/api/admin/guide-videos', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: to }) });
            const error = res.ok ? null : ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
            if (res.ok) await load();
            else setProblem(error === 'full' ? x('full') : error === 'youtube' ? c.n_youtube : res.status === 409 ? c.n_unfit : x('failed'));
        } catch {
            setProblem(x('failed'));
        }
        setBusy(false);
    }

    return (
        <section aria-labelledby="guide-videos-admin" data-testid="guide-videos-admin" className="mt-6 rounded-lg border border-border_detail bg-background p-4">
            <h3 id="guide-videos-admin" className="text-lg font-semibold text-color_text">{x('title')}</h3>
            <p className="mt-1 text-sm text-color_text_sec">{x('lead')}</p>
            {ready ? null : <p className="mt-2 text-sm font-medium text-color_text">{x('off')}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                    <button key={s} type="button" aria-pressed={status === s} onClick={() => { setProblem(null); setStatus(s); }} className={`min-h-11 rounded-full border px-4 text-sm font-medium ${status === s ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                        {x(s)}{s === 'PENDING' && pending !== null ? ` (${pending})` : ''}
                    </button>
                ))}
            </div>
            {problem ? <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{problem}</p> : null}
            {items && !items.length && !problem ? <p className="mt-3 text-sm text-color_text_sec">{x('empty')}</p> : null}
            <ul className="mt-3 grid gap-3 xl:grid-cols-2">
                {items?.map((i) => (
                    <li key={i.id} className="min-w-0 rounded-lg border border-border_detail bg-color_sec p-4">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-color_text_sec">
                            <Link href={`/play/${i.slug}`} className="inline-flex min-h-6 items-center break-all text-color_accent hover:underline">/play/{i.slug}</Link>
                            <time dateTime={i.createdAt}>{new Date(i.createdAt).toLocaleString(locale)}</time>
                        </p>
                        <p className="mt-2 text-color_text">{c[`t_${i.topic}`]}</p>
                        {i.reports.length ? <p className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{x('reports').replace('{why}', i.reports.map((r) => c[`r_${r}`]).join(', '))}</p> : null}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <a href={watchUrl(i.videoId)} target="_blank" rel="noopener noreferrer" className={button}>{x('watch')}</a>
                            {i.status !== 'APPROVED' ? <button type="button" disabled={busy || !ready} onClick={() => void change(i.id, 'APPROVED')} className={primary}>{x('approve')}</button> : null}
                            {i.status !== 'REJECTED' ? <button type="button" disabled={busy} onClick={() => void change(i.id, 'REJECTED')} className={button}>{x(i.status === 'APPROVED' ? 'down' : 'reject')}</button> : null}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
