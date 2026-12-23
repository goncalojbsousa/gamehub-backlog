import type { ClarityCopy } from '../copy';

const ja: ClarityCopy = {
    askTitle: 'Game9K をもっと使いやすくするのに協力してくれますか？',
    askText: '同意すると、Game9K は Microsoft Clarity を使って、みんながどのようにタップし、スクロールし、ページを移動しているかを確認します。どの検索エンジンから記事に来たかも Game9K が記録します。あなたが入力した文字は常に隠されます。広告には使いません。',
    yes: '同意する',
    no: '同意しない',
    more: '詳しく見る',
    sectionTitle: 'サイトの使われ方の計測（Microsoft Clarity）：同意した場合のみ',
    intro: 'プレイヤーがどこで困っているかを知り、ページを使いやすくするために、Game9K は Microsoft Clarity を使うことがあります。Clarity が動くのは、ログインしている大人のあなたが自分で「同意する」を押した場合だけです。それまでは、ページは Clarity を読み込みません。',
    collectTitle: '同意すると、Clarity は次の内容を記録します：',
    collect: [
        'タップやクリックした場所、どこまでスクロールしたか、マウスの動き、各ページにいた時間；',
        '端末の情報：端末の種類、ブラウザ、OS、画面サイズ、IP アドレスから推定した国；',
        '訪問の再生記録。ただし、あなたが入力した文字とページ上の文字はすべて隠されます（厳格なマスキング）；',
        '訪問をグループ分けするための一般的なラベル：言語、端末の種類、ページのセクション。',
    ],
    search: '同意すると、Game9K はどの検索エンジン（Google、Bing、Cốc Cốc、DuckDuckGo）から記事に来たかも記録します。検索した言葉は記録しません。',
    notTitle: 'Clarity が受け取らないもの：',
    not: [
        'あなたの名前、メールアドレス、プレイヤー ID、生まれ年。Game9K はこれらを Clarity に送りません；',
        'あなたが入力した内容（Chip とのチャット、ニックネーム、グループ名、招待コード、ご意見）；',
        'ゲームの中で起きていること。Clarity がゲームの枠内で読み込まれることはありません。',
    ],
    kids: '子どもや18歳未満のアカウントには決して使いません。ログインしていないゲスト、生まれ年を登録していないアカウント、18歳未満のアカウントには質問せず、計測もしません。また、保護者、ファミリー、ログイン、Studio、管理の各ページでは Clarity は一切動きません。',
    signal: 'ブラウザが Global Privacy Control または Do Not Track を送っている場合、Game9K は「同意しない」とみなし、質問しません。',
    withdraw: '下のボタンでいつでも同意を取り消せます。ページが再読み込みされ、Clarity はすぐに止まります。選択は6か月間保存され、その後 Game9K がもう一度だけ確認します。',
    law: 'これはベトナムの個人データ保護法（第91/2025/QH15号）に沿ったものです：同意は明確で、自由意思により、いつでも取り消せます。Microsoft は Clarity のデータを自社のポリシーに従って扱います。',
    msLink: 'Microsoft プライバシーに関する声明',
    statusTitle: 'あなたの選択',
    statusOn: '同意済みです。Clarity の動作が許可されています。',
    statusOff: 'あなたに対して Clarity はオフです。',
    statusNotForYou: 'Clarity はあなたには適用されません（ログインしていない、生まれ年が未登録、または18歳未満）。',
    statusSignal: 'ブラウザが「トラッキング拒否」の信号を送っているため、Clarity は常にオフです。',
    statusNotEnabled: 'Game9K はまだ Clarity をオンにしていません。',
    turnOn: 'Clarity に同意する',
    turnOff: '同意を取り消す',
};

export default ja;
