import type { FamilyCopy } from '../copy';

const pt: FamilyCopy = {
    title: "A família Cún",
    intro: "A família do Chíp: quatro gerações, dez membros, e todos adoram explorar e jogar juntos.",
    gens: ["Avós", "Pais", "Chíp e irmãos", "Os pequenos"],
    seeAll: "Ver a árvore da família Cún",
    back: "Voltar ao telefone do Chíp",
    treeLabel: "Árvore da família Cún, quatro gerações",
    members: {
        grandpa: { name: "Vovô Sồi", trait: "Calmo, sabe o nome de cada árvore e adora contar histórias.", role: "Conta sobre florestas, vento e chuva na etapa Terra." },
        grandma: { name: "Vovó Mây", trait: "Gentil, adivinha o tempo pelo formato das nuvens.", role: "Conta sobre nuvens, chuva e estações; faz charadas do tempo." },
        dad: { name: "Papai Ốc", trait: "Engenheiro cuidadoso que aperta cada parafuso.", role: "Engenheiro da 9KShip: explica a peça nova de cada etapa." },
        mom: { name: "Mamãe Gió", trait: "Ágil, adora dirigir e ir longe.", role: "Dirige o 9KCar e conduz cada pouso." },
        brotherInLaw: { name: "Khoai", trait: "Alegre e ótimo cozinheiro.", role: "Lembra todos de fazer uma pausa e beber água." },
        sister: { name: "Irmã Na", trait: "A mais velha, adora mapas e planetas rochosos.", role: "Guia as etapas Lua, Marte, Vênus e Mercúrio." },
        chip: { name: "Chíp", trait: "Curioso, carinhoso, adora dirigir.", role: "Navegador, narrador principal e ajudante do Pergunte ao Chip." },
        brother: { name: "Irmãozinho Đậu", trait: "O caçula, adora os planetas gigantes gasosos.", role: "Guia as etapas Júpiter, Saturno, Urano e Netuno." },
        niece: { name: "Pequena Tiêu", trait: "Esperta, sempre pergunta “por quê?”.", role: "Joga no tempo permitido e dorme na hora certa." },
        nephew: { name: "Pequeno Mít", trait: "Tímido, adora desenhar e quebra-cabeças.", role: "Convida os avós para jogar no grupo Família." },
    },
};

export default pt;
