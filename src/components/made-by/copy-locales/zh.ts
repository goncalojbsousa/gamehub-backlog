import type { MadeByCopy } from '../copy';

const zh: MadeByCopy = {
    title: '这款游戏由谁制作',
    part: { art: '图像', audio: '音效与音乐', text: '文字与对白', voice: '配音', code: '代码' },
    level: { HUMAN: '真人制作', ASSISTED: '真人制作，AI 协助', AI: 'AI 生成，由人挑选和修改', NONE: '游戏没有这一部分' },
    undeclared: '未申报',
    pending: '已申报，Game9K 正在核对',
    byStudio: '根据工作室的申报。',
    byGame9k: '根据 Game9K 的申报。',
    formTitle: '游戏的各个部分由谁制作？',
    formLead: 'Game9K 核对后，您的回答会显示在游戏页面上。使用 AI 不会给游戏减分。',
    pick: '请选择',
    aiNote: '用了哪些 AI 工具，用在哪些部分',
    adminWaiting: '等待确认',
    adminConfirmed: '已确认',
    adminConfirm: '确认',
    adminSave: '保存并确认',
    adminUndo: '取消确认',
    adminChanged: '申报内容刚刚有变动。请刷新页面后重新查看。',
};

export default zh;
