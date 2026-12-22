import type { StarterKitCopy } from '../copy';

const ko: StarterKitCopy = {
    title: '스튜디오용 스타터 키트',
    lead: 'Game9K SDK가 이미 연결된 작은 HTML5 게임으로, 휴대폰과 노트북에서 바로 실행됩니다. 내려받아 나만의 게임으로 바꾼 뒤 보내 주세요.',
    download: '키트 다운로드 (.zip)',
    source: 'GitHub에서 코드 보기',
    fileNote: '50 kB 미만, MIT 라이선스, 무료. 로그인이 필요 없습니다.',
    calls: [
        '로딩 진행률 알림',
        '첫 화면을 플레이할 수 있음',
        '라운드 시작',
        '라운드 종료와 점수',
    ],
    stepsTitle: '키트에서 나만의 게임까지',
    steps: [
        ['다운로드', '압축을 풀고 폴더에서 npx serve . 를 실행한 다음 host.html을 열어 플레이하세요.'],
        ['내 게임으로 바꾸기', '그림, 규칙, 이름을 바꾸세요. SDK 호출 네 개는 그대로 두세요. AI의 도움을 받아도 됩니다. 지켜야 할 내용은 AGENTS.md에 있습니다.'],
        ['보내기', '체크리스트를 확인하고 게임을 자신의 https 서버에 올린 뒤, 제출 페이지에 링크를 붙여 넣으세요.'],
    ],
    tryTitle: '샘플 게임 해보기',
    tryLead: '게임은 Game9K를 흉내 낸 페이지 안에서 실행됩니다. 패널에 게임이 보내는 모든 SDK 이벤트가 표시되고, 다섯 가지 확인 표시가 자동으로 초록색이 됩니다.',
    sampleHow: '과일 받기: 60초 동안 바구니를 움직여 떨어지는 과일을 받고 돌은 피하세요.',
    play: '샘플 플레이',
    frameTitle: '샘플 게임과 SDK 이벤트 패널',
    insideTitle: '키트 구성',
    inside: [
        '샘플 게임 "과일 받기": HTML, CSS, JavaScript 파일 세 개, 라이브러리 없음, 베트남어와 영어 주석 포함.',
        'g9k.js: Game9K에서 실행 중인 것과 같은 버전.',
        'host.html: 내 컴퓨터에서 게임을 확인하는 모의 Game9K.',
        'CHECKLIST.md: 보내기 전 확인 목록.',
        'AGENTS.md: Claude, Cursor, ChatGPT 같은 AI 도우미용 지침.',
    ],
    beforeTitle: '보내기 전에',
    before: [
        '나만의 게임을 만드세요. 샘플은 예시일 뿐이며 Game9K에 게시되지 않습니다.',
        '모든 이미지, 소리, 글꼴은 게임 폴더에 넣고 다른 사이트를 호출하지 마세요.',
        '휴대폰에서 손가락으로 한 라운드를 끝까지 플레이하세요.',
    ],
    rules: 'G9K 규칙 읽기',
    testGame: '보내기 전에 게임 테스트',
    submit: '게임 보내기',
};

export default ko;
