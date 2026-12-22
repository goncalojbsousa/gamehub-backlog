import type { StarterKitCopy } from '../copy';

const zh: StarterKitCopy = {
    title: '工作室入门套件',
    lead: '一个已接入 Game9K SDK 的小型 HTML5 游戏，在手机和电脑上即可运行。下载它，改成你自己的游戏，然后提交给我们。',
    download: '下载套件 (.zip)',
    source: '在 GitHub 查看代码',
    fileNote: '不到 50 kB，MIT 许可证，免费，无需登录。',
    calls: [
        '报告加载进度',
        '首个画面已可游玩',
        '一局开始',
        '一局结束并附上分数',
    ],
    stepsTitle: '从套件到你自己的游戏',
    steps: [
        ['下载', '解压后在文件夹中运行 npx serve .，再打开 host.html 试玩。'],
        ['改成你的游戏', '更换美术、规则和名称，保留四个 SDK 调用。也可以让 AI 帮忙：AGENTS.md 已写好它要遵守的规则。'],
        ['提交', '按检查清单逐项确认，把游戏放到你自己的 https 服务器上，再到提交页粘贴链接。'],
    ],
    tryTitle: '试玩示例游戏',
    tryLead: '游戏在一个模拟的 Game9K 页面中运行。面板会列出游戏发出的每个 SDK 事件，五个检查项会自动变绿。',
    sampleHow: '接水果：在 60 秒内拖动篮子接住落下的水果，并避开石头。',
    play: '试玩',
    frameTitle: '示例游戏和 SDK 事件面板',
    insideTitle: '套件内容',
    inside: [
        '示例游戏“接水果”：HTML、CSS、JavaScript 三个文件，不用任何库，附越南语和英语注释。',
        'g9k.js，与 Game9K 正在使用的版本完全相同。',
        'host.html：模拟的 Game9K，可在你的电脑上检查游戏。',
        'CHECKLIST.md：提交前的检查清单。',
        'AGENTS.md：给 Claude、Cursor、ChatGPT 等 AI 助手的说明。',
    ],
    beforeTitle: '提交之前',
    before: [
        '请制作你自己的游戏：示例仅供参考，不会在 Game9K 上架。',
        '所有图片、声音和字体都放在游戏文件夹内，不调用其他网站。',
        '在手机上用手指完整玩一局。',
    ],
    rules: '阅读 G9K 规则',
    testGame: '提交前测试游戏',
    submit: '提交游戏',
};

export default zh;
