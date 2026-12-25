import type { ClarityCopy } from '../copy';

const zh: ClarityCopy = {
    askTitle: '帮助 Game9K 变得更好用？',
    askText: '如果你同意，Game9K 会使用 Microsoft Clarity 了解大家如何点按、滚动和在页面之间跳转。Game9K 还会记录你是从哪个搜索引擎来到文章的。你输入的内容始终会被隐藏。不用于广告。',
    yes: '同意',
    no: '不用了',
    more: '了解更多',
    sectionTitle: '网站使用情况统计（Microsoft Clarity），仅在你同意时启用',
    intro: '为了找出玩家卡在哪里、让页面更好用，Game9K 可能会使用 Microsoft Clarity。只有当你是已登录的成年人，并且亲自点击“同意”后，Clarity 才会运行。在此之前，页面不会加载 Clarity。',
    collectTitle: '你同意后，Clarity 会记录：',
    collect: [
        '你点按或点击的位置、滚动到哪里、鼠标如何移动，以及在每个页面停留多久；',
        '设备信息：设备类型、浏览器、操作系统、屏幕尺寸，以及根据 IP 地址推测的国家；',
        '你访问过程的回放，其中你输入的所有内容和页面上的文字都会被隐藏（严格遮盖模式）；',
        '用于对访问分组的通用标签：语言、设备类型、页面版块。',
    ],
    search: '你同意后，Game9K 还会记录你是从哪个搜索引擎（Google、Bing、Cốc Cốc、DuckDuckGo）来到文章的，但不记录搜索词。',
    notTitle: 'Clarity 不会收到：',
    not: [
        '你的姓名、电子邮箱、玩家 ID 或出生年份；Game9K 不会把这些信息发送给 Clarity；',
        '你输入的内容（与 Chip 的聊天、昵称、群组名称、邀请码、反馈）；',
        '游戏内发生的任何事情：Clarity 从不在游戏框架中加载。',
    ],
    kids: '绝不用于儿童和未满 18 岁的账号。未登录的访客、未填写出生年份的账号以及未满 18 岁的账号不会被询问，也不会被统计。Clarity 也从不在家长、家庭、登录、Studio 和管理页面上运行。',
    signal: '如果你的浏览器发送了 Global Privacy Control 或 Do Not Track 信号，Game9K 会视为你拒绝，不会再询问。',
    withdraw: '你可以随时用下面的按钮撤回同意；页面会重新加载，Clarity 立即停止。你的选择会保留 6 个月，之后 Game9K 会再询问一次。',
    law: '这遵循越南第 91/2025/QH15 号《个人数据保护法》：你的同意明确、自愿，并且可以随时撤回。Microsoft 按照其自身的政策处理 Clarity 数据。',
    msLink: 'Microsoft 隐私声明',
    statusTitle: '你的选择',
    statusOn: '你已同意。Clarity 被允许运行。',
    statusOff: 'Clarity 对你处于关闭状态。',
    statusNotForYou: 'Clarity 不适用于你（未登录、未填写出生年份或未满 18 岁）。',
    statusSignal: '你的浏览器发送了“请勿追踪”信号，因此 Clarity 始终关闭。',
    statusNotEnabled: 'Game9K 目前尚未启用 Clarity。',
    turnOn: '同意使用 Clarity',
    turnOff: '撤回同意',
};

export default zh;
