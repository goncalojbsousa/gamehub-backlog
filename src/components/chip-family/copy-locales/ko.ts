import type { FamilyCopy } from '../copy';

const ko: FamilyCopy = {
    title: "쿤네 가족",
    intro: "Chip의 가족: 4대, 10명, 모두 탐험과 함께 노는 걸 좋아해요.",
    gens: ["할아버지 할머니", "엄마 아빠", "Chip과 형제자매", "꼬마들"],
    seeAll: "쿤네 가족 가계도 보기",
    back: "Chip의 휴대폰으로 돌아가기",
    treeLabel: "쿤네 가족 가계도, 4대",
    members: {
        grandpa: { name: "소이 할아버지", trait: "느긋하고, 나무 이름을 모두 알며 옛날이야기를 좋아해요.", role: "지구 단계에서 숲, 바람, 비 이야기를 들려줘요." },
        grandma: { name: "메이 할머니", trait: "다정하고, 구름 모양으로 날씨를 맞혀요.", role: "구름, 비, 계절 이야기와 날씨 수수께끼를 내요." },
        dad: { name: "옥 아빠", trait: "볼트 하나하나 조이는 꼼꼼한 엔지니어.", role: "9KShip 엔지니어: 단계마다 더하는 부품을 설명해요." },
        mom: { name: "조 엄마", trait: "재빠르고, 운전과 먼 여행을 좋아해요.", role: "9KCar를 운전하고 착륙을 이끌어요." },
        brotherInLaw: { name: "코아이", trait: "유쾌하고 요리를 잘해요.", role: "모두에게 쉬고 물 마시라고 알려줘요." },
        sister: { name: "나 언니", trait: "맏이, 지도와 암석 행성을 좋아해요.", role: "달, 화성, 금성, 수성 단계를 이끌어요." },
        chip: { name: "Chip", trait: "호기심 많고 따뜻하며 운전을 좋아해요.", role: "길잡이, 이야기꾼, ‘Chip에게 묻기’ 도우미." },
        brother: { name: "동생 다우", trait: "막내, 거대 가스 행성을 좋아해요.", role: "목성, 토성, 천왕성, 해왕성 단계를 이끌어요." },
        niece: { name: "꼬마 티에우", trait: "똑똑하고 늘 ‘왜?’라고 물어요.", role: "정해진 시간만 놀고 제시간에 잠자리에 들어요." },
        nephew: { name: "꼬마 밋", trait: "수줍음이 많고 그림과 퍼즐을 좋아해요.", role: "가족 그룹에서 할아버지 할머니와 같이 놀자고 해요." },
    },
};

export default ko;
