import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: '플레이어의 학습 노트로 지식 보내기',
    lead: '무언가를 가르치는 게임용이며 선택 사항이에요. 게임은 노트의 id만 보내고, 노트에는 Game9K가 읽고 승인한 글이 나와요.',
    file: '{file}을 index.html 옆에 두고 베트남어와 영어로 쓰며, 검토자가 찾아볼 출처를 적어 주세요.',
    call: '플레이어가 게임에서 그것을 만난 순간 한 번 호출해요.',
    review: '평소처럼 게임을 제출하세요. 심사할 때 Game9K 담당자가 이 파일을 읽고, 바뀌면 다시 심사해요. 승인되지 않은 id는 무시되고 게임은 그대로 작동해요.',
    paste: '{file} 내용을 붙여 넣어 확인하세요. 글은 어디에도 전송되지 않아요.',
    check: '파일 확인',
    copy: '예시 파일 복사',
    copied: '복사했어요',
    ok: '표준에 맞아요. 노트 {n}개.',
    log: '노트에 기록: {id}',
    err: {
        json: '올바른 JSON이 아니에요.',
        version: '"version": {version}이 필요해요.',
        empty: '"notes" 목록이 비어 있어요.',
        many: '게임 하나에 최대 {max}개예요.',
        id: 'id는 a-z, 0-9, 하이픈만 쓰고 최대 40자예요.',
        twice: '이 id가 두 번 쓰였어요.',
        kind: '"kind"는 "tip"(막힐 때 도움말) 또는 "found"(알아낸 것)이에요.',
        words: '글이 빠졌어요. 노트마다 베트남어(vi)와 영어(en)가 필요해요.',
        long: '너무 길어요. 제목은 최대 {title}자, 본문은 {text}자예요.',
        plain: '글자만 쓸 수 있어요. 링크나 HTML 태그는 안 돼요.',
        field: '표준에 없는 필드예요.',
        illness: '공용 노트에는 이 무거운 병의 이름을 쓰지 않아요. "낯선 세포"처럼 다르게 써 주세요.',
    },
};

export default copy;
