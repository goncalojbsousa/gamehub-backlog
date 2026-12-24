import type { MadeByCopy } from '../copy';

const ja: MadeByCopy = {
    title: 'このゲームを作ったのは',
    part: { art: '画像', audio: '音と音楽', text: '文章とセリフ', voice: '音声', code: 'コード' },
    level: { HUMAN: '人が制作', ASSISTED: '人が制作、AI が補助', AI: 'AI が生成し、人が選んで修正', NONE: 'このゲームにはない' },
    undeclared: '未申告',
    pending: '申告済み、Game9K が確認中',
    byStudio: 'スタジオの申告によります。',
    byGame9k: 'Game9K の申告によります。',
    formTitle: 'ゲームの各部分は誰が作りましたか？',
    formLead: '回答は Game9K の確認後にゲームページに表示されます。AI を使っても評価が下がることはありません。',
    pick: '選択',
    aiNote: 'どの AI ツールを、どの部分に使ったか',
    adminWaiting: '確認待ち',
    adminConfirmed: '確認済み',
    adminConfirm: '確認する',
    adminSave: '保存して確認',
    adminUndo: '確認を取り消す',
    adminChanged: '申告内容が変わりました。ページを再読み込みして、もう一度確認してください。',
};

export default ja;
