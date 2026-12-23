import type { ClarityCopy } from '../copy';

const ko: ClarityCopy = {
    askTitle: 'Game9K를 더 쓰기 쉽게 만드는 데 도움을 주시겠어요?',
    askText: '동의하시면 Game9K는 Microsoft Clarity로 사람들이 어떻게 탭하고 스크롤하며 페이지를 이동하는지 살펴봐요. Game9K는 어떤 검색 엔진에서 글로 오셨는지도 기록해요. 입력하신 글자는 항상 가려져요. 광고에는 쓰지 않아요.',
    yes: '동의해요',
    no: '괜찮아요',
    more: '자세히 보기',
    sectionTitle: '사이트 이용 측정(Microsoft Clarity), 동의하신 경우에만',
    intro: '플레이어가 어디서 막히는지 알고 페이지를 더 쓰기 쉽게 고치려고 Game9K는 Microsoft Clarity를 사용할 수 있어요. Clarity는 로그인한 성인인 내가 직접 ‘동의해요’를 눌렀을 때만 작동해요. 그 전에는 페이지가 Clarity를 불러오지 않아요.',
    collectTitle: '동의하시면 Clarity가 기록하는 것:',
    collect: [
        '어디를 탭하거나 클릭했는지, 어디까지 스크롤했는지, 마우스가 어떻게 움직였는지, 각 페이지에 얼마나 머물렀는지;',
        '기기 정보: 기기 종류, 브라우저, 운영체제, 화면 크기, IP 주소로 추정한 국가;',
        '방문 과정을 다시 보여 주는 기록. 입력한 모든 글자와 페이지의 글자는 가려져요(엄격한 마스킹);',
        '방문을 묶기 위한 일반 라벨: 언어, 기기 종류, 페이지 영역.',
    ],
    search: '동의하시면 Game9K는 어떤 검색 엔진(Google, Bing, Cốc Cốc, DuckDuckGo)에서 글로 오셨는지도 기록하지만, 검색어는 기록하지 않아요.',
    notTitle: 'Clarity가 받지 않는 것:',
    not: [
        '이름, 이메일, 플레이어 ID, 출생 연도. Game9K는 이 정보를 Clarity에 보내지 않아요;',
        '입력한 내용(Chip과의 채팅, 닉네임, 그룹 이름, 초대 코드, 의견);',
        '게임 안에서 일어나는 일. Clarity는 게임 화면 안에서 절대 불러오지 않아요.',
    ],
    kids: '어린이와 18세 미만 계정에는 절대 사용하지 않아요. 로그인하지 않은 방문자, 출생 연도를 입력하지 않은 계정, 18세 미만 계정은 질문을 받지 않고 측정되지도 않아요. 또한 부모, 가족, 로그인, Studio, 관리자 페이지에서는 Clarity가 절대 작동하지 않아요.',
    signal: '브라우저가 Global Privacy Control 또는 Do Not Track 신호를 보내면 Game9K는 거절한 것으로 보고 묻지 않아요.',
    withdraw: '아래 버튼으로 언제든 동의를 철회할 수 있어요. 페이지가 새로고침되고 Clarity는 바로 멈춰요. 선택은 6개월 동안 기억되고, 그 뒤 Game9K가 한 번 더 물어봐요.',
    law: '이는 베트남 개인정보 보호법(제91/2025/QH15호)을 따라요: 동의는 명확하고 자발적이며 철회할 수 있어요. Microsoft는 자체 정책에 따라 Clarity 데이터를 처리해요.',
    msLink: 'Microsoft 개인정보처리방침',
    statusTitle: '내 선택',
    statusOn: '동의하셨어요. Clarity 작동이 허용되어 있어요.',
    statusOff: 'Clarity가 꺼져 있어요.',
    statusNotForYou: 'Clarity는 적용되지 않아요(로그인하지 않음, 출생 연도 미입력 또는 18세 미만).',
    statusSignal: '브라우저가 추적 거부 신호를 보내고 있어서 Clarity는 항상 꺼져 있어요.',
    statusNotEnabled: 'Game9K는 아직 Clarity를 켜지 않았어요.',
    turnOn: 'Clarity에 동의하기',
    turnOff: '동의 철회하기',
};

export default ko;
