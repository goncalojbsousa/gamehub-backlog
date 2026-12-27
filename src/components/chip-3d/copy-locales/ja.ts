import type { StickerCopy } from '../sticker-copy';

const ja: StickerCopy = {
    title: 'ステッカー印刷プレビュー',
    lead: 'Chip のアイテム収集から絵を選び、ノートPC、携帯、または箱の上に置いて、どう印刷されるか確かめましょう。',
    inventory: 'Chip のステッカー収集',
    group: {
        garage: 'ガレージ',
        station: 'ステーション',
        family: '家族',
    },
    target: {
        laptop: 'ノートPC',
        phone: '携帯',
        box: '箱',
    },
    pickSticker: 'ステッカーを選び、物体をタップして印刷します。',
    placed: 'ステッカーを {n} 枚印刷しました',
    remove: 'このステッカーを消す',
    clear: 'すべて消す',
    empty: 'まだステッカーは印刷されていません。上で絵を選び、物体をタップしてください。',
    hint: 'ドラッグで見回し、Ctrl + ホイールで拡大縮小。',
    loading: 'Chip がステッカーのプレビューを開いています…',
    studio: {
        tapObject: "{target}をタップして貼ります。マウスならドラッグもできます。",
        adjust: "ステッカーはドラッグで移動。下で大きさと向きを調整。",
        center: "まんなかに貼る",
        size: "幅 {n} mm",
        turnLeft: "左に回す",
        turnRight: "右に回す",
    },
    print: {
        open: "A4印刷 / プレビュー",
        close: "閉じる",
        currentOnly: "{target}のみ ({count})",
        allObjects: "すべてのオブジェクト ({count})",
        allTargets: "すべてのオブジェクト",
        cutGuides: "破線のカットガイドとトリムマークを含める",
        empty: "{target}にはまだステッカーがありません。",
        emptyHint: "ステッカーを選び、オブジェクトをタップしてA4シートに追加してください。",
        preparing: "印刷画像を準備しています…",
        download: "A4 PDFをダウンロード",
        downloading: "PDFを作成中…",
        hint: "実寸を保つため、A4用紙にPDFを100% Actual Sizeで印刷してください。",
        error: "PDFを作成できませんでした。もう一度お試しください。",
    },
};

export default ja;
