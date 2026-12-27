import type { StickerCopy } from '../sticker-copy';

const ko: StickerCopy = {
    title: '스티커 인쇄 미리보기',
    lead: 'Chip의 아이템 보관소에서 그림을 골라 노트북, 휴대폰 또는 상자 위에 놓아 어떻게 인쇄되는지 보세요.',
    inventory: 'Chip의 스티커 보관소',
    group: {
        garage: '차고',
        station: '역',
        family: '가족',
    },
    target: {
        laptop: '노트북',
        phone: '휴대폰',
        box: '상자',
    },
    pickSticker: '스티커를 고른 뒤 사물을 탭하여 인쇄하세요.',
    placed: '스티커 {n}개를 인쇄했습니다',
    remove: '이 스티커 제거',
    clear: '전부 제거',
    empty: '아직 스티커를 인쇄하지 않았습니다. 위에서 그림을 고르고 사물을 탭하세요.',
    hint: '드래그로 둘러보고, Ctrl + 휠로 확대합니다.',
    loading: 'Chip이 스티커 미리보기를 열고 있습니다…',
    studio: {
        tapObject: "{target}을(를) 눌러 붙이세요. 마우스로 끌어도 됩니다.",
        adjust: "스티커를 끌어 옮기세요. 아래에서 크기와 방향을 바꿉니다.",
        center: "가운데에 붙이기",
        size: "너비 {n} mm",
        turnLeft: "왼쪽으로 돌리기",
        turnRight: "오른쪽으로 돌리기",
    },
    print: {
        open: "A4 인쇄 / 미리보기",
        close: "닫기",
        currentOnly: "{target}만 ({count})",
        allObjects: "모든 객체 ({count})",
        allTargets: "모든 객체",
        cutGuides: "점선 절단 가이드와 트림 표시 포함",
        empty: "{target}에 아직 스티커가 없습니다.",
        emptyHint: "스티커를 고르고 객체를 탭하면 A4 시트에 추가됩니다.",
        preparing: "인쇄 이미지를 준비하는 중…",
        download: "A4 PDF 다운로드",
        downloading: "PDF 만드는 중…",
        hint: "실제 크기를 유지하려면 A4 용지에 PDF를 100% Actual Size로 인쇄하세요.",
        error: "PDF를 만들 수 없습니다. 다시 시도해 주세요.",
    },
};

export default ko;
