import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: '把知识送进玩家的学习笔记本',
    lead: '适用于有知识内容的游戏，可选。游戏只发送条目的编号，笔记本里显示的是 Game9K 审核过的文字。',
    file: '把 {file} 放在 index.html 旁边，写好越南语和英语，并注明来源以便审核。',
    call: '玩家在游戏里遇到这条知识时，调用一次。',
    review: '照常提交游戏。Game9K 的审核人员会阅读此文件；修改后需要重新审核。未获批准的编号会被忽略，游戏照常运行。',
    paste: '把 {file} 的内容粘贴到这里检查，内容不会发送到任何地方。',
    check: '检查文件',
    copy: '复制示例文件',
    copied: '已复制',
    ok: '符合标准，共 {n} 条。',
    log: '写入笔记本：{id}',
    err: {
        json: '文件不是有效的 JSON。',
        version: '需要 "version": {version}。',
        empty: '"notes" 列表为空。',
        many: '每个游戏最多 {max} 条。',
        id: '编号只能用 a-z、0-9 和连字符，最多 40 个字符。',
        twice: '这个编号用了两次。',
        kind: '"kind" 必须是 "tip"（卡住时的提示）或 "found"（发现的内容）。',
        words: '缺少文字。每条都需要越南语 (vi) 和英语 (en)。',
        long: '太长。标题最多 {title} 个字符，正文 {text} 个。',
        plain: '只能用纯文字，不能有链接或 HTML 标签。',
        field: '标准里没有这个字段。',
        illness: '公共笔记本不直接提这种重病的名称。请换一种说法，例如“异常细胞”。',
    },
};

export default copy;
