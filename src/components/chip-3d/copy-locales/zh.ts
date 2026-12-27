import type { StickerCopy } from '../sticker-copy';

const zh: StickerCopy = {
    title: '贴纸打印预览',
    lead: '从 Chip 的物品库里选一张图，拖到笔记本电脑、手机或盒子上，预览打印效果。',
    inventory: 'Chip 的贴纸库',
    group: {
        garage: '车库',
        station: '站点',
        family: '一家人',
    },
    target: {
        laptop: '笔记本电脑',
        phone: '手机',
        box: '盒子',
    },
    pickSticker: '选一张贴纸，然后点击物体来打印。',
    placed: '已打印 {n} 张贴纸',
    remove: '移除这张贴纸',
    clear: '全部移除',
    empty: '还没有打印贴纸。在上方选一张图，然后点击物体。',
    hint: '拖动可环视，Ctrl + 滚轮可缩放。',
    loading: 'Chip 正在打开贴纸预览…',
    studio: {
        tapObject: "点一下{target}贴上。用鼠标也可以拖过去。",
        adjust: "拖动贴纸可移动，下面可调大小和旋转。",
        center: "贴在中间",
        size: "宽 {n} mm",
        turnLeft: "向左转",
        turnRight: "向右转",
    },
    print: {
        open: "A4 打印 / 预览",
        close: "关闭",
        currentOnly: "仅 {target}（{count}）",
        allObjects: "所有物体（{count}）",
        allTargets: "所有物体",
        cutGuides: "显示虚线裁切线和裁切标记",
        empty: "{target}上还没有贴纸。",
        emptyHint: "选择贴纸，再点击物体，将其添加到 A4 页面。",
        preparing: "正在准备打印图片…",
        download: "下载 A4 PDF",
        downloading: "正在创建 PDF…",
        hint: "在 A4 用纸上以 100% Actual Size 打印 PDF，以保持实际尺寸。",
        error: "无法创建 PDF。请再试一次。",
    },
};

export default zh;
