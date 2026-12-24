import type { MadeByCopy } from '../copy';

const ko: MadeByCopy = {
    title: '이 게임을 만든 방식',
    part: { art: '이미지', audio: '소리와 음악', text: '글과 대사', voice: '음성', code: '코드' },
    level: { HUMAN: '사람이 제작', ASSISTED: '사람이 제작, AI가 보조', AI: 'AI가 생성, 사람이 고르고 수정', NONE: '게임에 없는 부분' },
    undeclared: '신고되지 않음',
    pending: '신고됨, Game9K가 확인 중',
    byStudio: '스튜디오의 신고 내용입니다.',
    byGame9k: 'Game9K의 신고 내용입니다.',
    formTitle: '게임의 각 부분은 누가 만들었나요?',
    formLead: '답변은 Game9K가 확인한 뒤 게임 페이지에 표시됩니다. AI를 써도 감점되지 않습니다.',
    pick: '선택',
    aiNote: '어떤 AI 도구를 어느 부분에 썼는지',
    adminWaiting: '확인 대기',
    adminConfirmed: '확인됨',
    adminConfirm: '확인',
    adminSave: '저장하고 확인',
    adminUndo: '확인 취소',
    adminChanged: '신고 내용이 방금 바뀌었습니다. 페이지를 새로 고친 뒤 다시 확인하세요.',
};

export default ko;
