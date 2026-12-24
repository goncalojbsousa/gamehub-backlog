'use client';

/**
 * Admin › Góp ý › Góp ý dưới bài viết (doc 140): nothing a player sends under an article is public before a yes
 * here. The queue is oldest first; a comment three people reported comes back to it. Never the account or email.
 */
import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useFeedbackCopy } from '@/src/app/[lang]/feedback/copy';
import { localeCodes } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';
import { useLanguage } from '@/src/context/languageContext';
import { commentCopy } from '@/src/lib/news-comments/copy';
import { fill, type AdminChange, type AdminComment, type CommentStatus } from '@/src/lib/news-comments/rules';
import { ReplyBox } from './reply-box';

/** In the order of localeCodes. */
const TEXT = {
    title: ['Góp ý dưới bài viết', 'Comments under articles', '文章下的留言', 'Comentarios en artículos', 'लेखों पर टिप्पणियाँ', 'التعليقات أسفل المقالات', 'Commentaires sous les articles', 'Comentários nos artigos', 'Комментарии к статьям', '記事へのコメント', '글에 달린 의견', 'Commenti agli articoli'],
    lead: ['Chỉ góp ý được duyệt mới hiện công khai. Đủ 3 người báo cáo thì góp ý tạm ẩn và quay lại đây.', 'Only approved comments are public. Three reports hide a comment and bring it back here.', '只有通过审核的留言才会公开。被 3 人举报后会暂时隐藏并回到这里。', 'Solo se publican los aprobados. Con 3 denuncias, el comentario se oculta y vuelve aquí.', 'सिर्फ़ मंज़ूर टिप्पणियाँ सार्वजनिक होती हैं। 3 रिपोर्ट पर टिप्पणी छिपकर यहाँ लौटती है।', 'لا يظهر إلا ما تمت الموافقة عليه. ثلاثة بلاغات تخفي التعليق وتعيده إلى هنا.', 'Seuls les commentaires acceptés sont publics. Trois signalements masquent un commentaire et le ramènent ici.', 'Só os aprovados ficam públicos. Com 3 denúncias, o comentário é ocultado e volta para cá.', 'Публикуются только одобренные. После трёх жалоб комментарий скрывается и возвращается сюда.', '承認したものだけが公開されます。3件の報告で一時的に非表示になり、ここに戻ります。', '승인한 의견만 공개돼요. 신고 3건이면 숨겨지고 여기로 돌아와요.', 'Solo quelli approvati sono pubblici. Con 3 segnalazioni il commento viene nascosto e torna qui.'],
    PENDING: ['Chờ duyệt', 'Waiting', '待审核', 'Pendientes', 'प्रतीक्षा में', 'قيد الانتظار', 'En attente', 'Aguardando', 'Ждут', '確認待ち', '대기 중', 'In attesa'],
    APPROVED: ['Đang hiện', 'Public', '已公开', 'Públicos', 'सार्वजनिक', 'منشورة', 'Publics', 'Públicos', 'Опубликованы', '公開中', '공개됨', 'Pubblici'],
    REJECTED: ['Không đăng', 'Not published', '未发布', 'No publicados', 'अप्रकाशित', 'غير منشورة', 'Non publiés', 'Não publicados', 'Не опубликованы', '非公開', '게시 안 함', 'Non pubblicati'],
    empty: ['Không có góp ý nào ở đây.', 'Nothing here.', '这里没有留言。', 'No hay nada aquí.', 'यहाँ कुछ नहीं है।', 'لا شيء هنا.', 'Rien ici.', 'Nada aqui.', 'Здесь пусто.', 'ここには何もありません。', '여기에는 아무것도 없어요.', 'Qui non c’è nulla.'],
    showName: ['Cho hiện biệt danh: {name}', 'Show the nickname: {name}', '显示昵称：{name}', 'Mostrar el apodo: {name}', 'उपनाम दिखाएँ: {name}', 'إظهار اللقب: {name}', 'Afficher le pseudo : {name}', 'Mostrar o apelido: {name}', 'Показать ник: {name}', 'ニックネームを表示：{name}', '별명 표시: {name}', 'Mostra il soprannome: {name}'],
    approve: ['Duyệt', 'Approve', '通过', 'Aprobar', 'मंज़ूर करें', 'موافقة', 'Accepter', 'Aprovar', 'Одобрить', '承認', '승인', 'Approva'],
    reject: ['Không đăng', 'Do not publish', '不发布', 'No publicar', 'प्रकाशित न करें', 'عدم النشر', 'Ne pas publier', 'Não publicar', 'Не публиковать', '公開しない', '게시하지 않기', 'Non pubblicare'],
    down: ['Gỡ xuống', 'Take down', '下架', 'Retirar', 'हटाएँ', 'إزالة', 'Retirer', 'Tirar do ar', 'Снять', '取り下げる', '내리기', 'Rimuovi'],
    reports: ['{n} báo cáo: {why}', '{n} reports: {why}', '{n} 条举报：{why}', '{n} denuncias: {why}', '{n} रिपोर्ट: {why}', 'البلاغات {n}: {why}', '{n} signalement(s) : {why}', '{n} denúncias: {why}', 'Жалобы ({n}): {why}', '報告{n}件：{why}', '신고 {n}건: {why}', '{n} segnalazioni: {why}'],
    replyHint: ['Hiện công khai dưới góp ý, ký “Đội Game9K”, không hiện tên bạn.', 'Public under the comment, signed “The Game9K team”, never your name.', '在留言下公开显示，署名为“Game9K 团队”，不显示你的名字。', 'Público bajo el comentario, firmado “Equipo de Game9K”, nunca con tu nombre.', 'टिप्पणी के नीचे सार्वजनिक, “Game9K टीम” के नाम से, आपका नाम नहीं।', 'يظهر للجميع أسفل التعليق باسم «فريق Game9K» وليس باسمك.', 'Public sous le commentaire, signé « L’équipe Game9K », jamais votre nom.', 'Público abaixo do comentário, assinado “Equipe Game9K”, nunca com seu nome.', 'Виден всем под комментарием, подпись «Команда Game9K», не ваше имя.', 'コメントの下に公開されます。署名は「Game9K チーム」で、あなたの名前は出ません。', '의견 아래에 공개되고 ‘Game9K 팀’ 이름으로 표시돼요. 내 이름은 나오지 않아요.', 'Pubblica sotto il commento, firmata “Il team di Game9K”, mai con il tuo nome.'],
} satisfies Record<string, readonly string[]>;

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
const button = 'min-h-11 rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-60';
const primary = 'min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background';

export function NewsCommentsAdmin() {
    const { t, locale } = useLanguage();
    const at = Math.max(0, localeCodes.indexOf(locale));
    const x = (key: keyof typeof TEXT) => TEXT[key][at];
    const c = commentCopy(locale);
    const feedback = useFeedbackCopy();
    const [status, setStatus] = useState<CommentStatus>('PENDING');
    const [items, setItems] = useState<AdminComment[] | null>(null);
    const [pending, setPending] = useState<number | null>(null);
    const [named, setNamed] = useState<ReadonlySet<string>>(new Set());
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`/api/admin/news-comments?status=${status}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { items: AdminComment[]; pending: number };
            setItems(data.items);
            setPending(data.pending);
            setFailed(false);
        } catch {
            setFailed(true);
            setItems([]);
        }
    }, [status]);
    useEffect(() => {
        void load();
    }, [load]);

    async function change(id: string, body: AdminChange): Promise<boolean> {
        setBusy(true);
        const ok = await fetch('/api/admin/news-comments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...body }) }).then((r) => r.ok, () => false);
        if (ok) await load();
        else setFailed(true);
        setBusy(false);
        return ok;
    }
    const words = (i: AdminComment) => (i.preset === null ? i.body : i.preset === 'MORE' ? fill(c.more, { topic: t(`news.topic.${i.topic}` as TranslationKey) }) : c[`p_${i.preset}`]);

    return (
        <section aria-labelledby="news-comments-admin" data-testid="news-comments-admin" className="mt-6 rounded-lg border border-border_detail bg-background p-4">
            <h3 id="news-comments-admin" className="text-lg font-semibold text-color_text">{x('title')}</h3>
            <p className="mt-1 text-sm text-color_text_sec">{x('lead')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                    <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)} className={`min-h-11 rounded-full border px-4 text-sm font-medium ${status === s ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                        {x(s)}{s === 'PENDING' && pending !== null ? ` (${pending})` : ''}
                    </button>
                ))}
            </div>
            {failed ? <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {items && !items.length && !failed ? <p className="mt-3 text-sm text-color_text_sec">{x('empty')}</p> : null}
            <ul className="mt-3 grid gap-3 xl:grid-cols-2">
                {items?.map((i) => (
                    <li key={i.id} className="min-w-0 rounded-lg border border-border_detail bg-color_sec p-4">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-color_text_sec">
                            <Link href={`/news/${i.slug}#comments`} className="inline-flex min-h-6 items-center break-all text-color_accent hover:underline">/news/{i.slug}</Link>
                            <time dateTime={i.createdAt}>{new Date(i.createdAt).toLocaleString(locale)}</time>
                            {i.lang ? <span>{i.lang}</span> : null}
                            {i.nameShown ? <bdi className="break-all font-medium text-color_text">{i.nickname}</bdi> : null}
                        </p>
                        <p dir="auto" className="mt-2 whitespace-pre-wrap break-words text-color_text">{words(i)}</p>
                        {i.reports.length ? <p className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{fill(x('reports'), { n: String(i.reports.length), why: i.reports.map((r) => c[`r_${r}`]).join(', ') })}</p> : null}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            {i.status !== 'APPROVED' ? (
                                <>
                                    {i.nickname ? (
                                        <label className="inline-flex min-h-11 w-full cursor-pointer items-center gap-2 break-all text-sm text-color_text">
                                            <input type="checkbox" checked={named.has(i.id)} onChange={(e) => setNamed((s) => (e.target.checked ? new Set([...s, i.id]) : new Set([...s].filter((n) => n !== i.id))))} className="h-5 w-5 shrink-0 accent-color_accent" />
                                            {fill(x('showName'), { name: i.nickname })}
                                        </label>
                                    ) : null}
                                    <button type="button" disabled={busy} onClick={() => void change(i.id, { status: 'APPROVED', showName: named.has(i.id) })} className={primary}>{x('approve')}</button>
                                </>
                            ) : null}
                            {i.status !== 'REJECTED' ? (
                                <button type="button" disabled={busy} onClick={() => void change(i.id, { status: 'REJECTED' })} className={button}>{x(i.status === 'APPROVED' ? 'down' : 'reject')}</button>
                            ) : null}
                        </div>
                        <ReplyBox c={feedback} item={{ id: `news-${i.id}`, reply: i.reply }} hint={x('replyHint')} save={(reply) => change(i.id, { reply })} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
