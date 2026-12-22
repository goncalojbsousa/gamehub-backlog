import type { WindowCopy } from '../copy';

const pt: WindowCopy = {
    title: 'Do lado de fora da janela',
    life: 'Na vida real',
    source: 'Fonte',
    more: 'Quando a sua nave chega a uma nova etapa, a janela ganha mais uma vista.',
    keep: 'As vistas já abertas ficam aqui para você rever.',
    drawn: 'Desenho feito à mão, com base em fotos e medidas reais.',
    scenes: {
        earth: { from: 'Vista do chão, numa noite de dezembro no Vietnã', life: 'Na constelação de Órion, a alaranjada Betelgeuse é mais fria que a branco-azulada Rigel.' },
        moon: { from: 'Vista do lado visível da Lua', life: 'Do lado visível da Lua, a Terra fica quase no mesmo ponto do céu preto, e também tem fases.' },
        mars: { from: 'Vista do chão de Marte, ao pôr do sol', life: 'A poeira fina deixa azul o céu em volta do Sol poente, enquanto o resto do céu vai do amarelo ao laranja.' },
        venus: { from: 'Vista do chão de Vênus', life: 'Em 1982, a sonda Venera 13 pousou em Vênus e fotografou placas de rocha planas sob uma luz alaranjada.' },
        mercury: { from: 'Vista do chão de Mercúrio, de dia', life: 'Quando Mercúrio está mais perto do Sol, o Sol parece mais de três vezes mais largo do que visto da Terra.' },
        jupiter: { from: 'Vista da lua Europa', life: 'Europa mantém sempre o mesmo lado virado para Júpiter. Sua crosta de gelo é cheia de longas rachaduras e cristas.' },
        saturn: { from: 'Vista da nave', life: 'Os anéis de Saturno são incontáveis pedaços de gelo e, na maior parte, têm só cerca de 10 metros de espessura.' },
        uranus: { from: 'Vista da lua Miranda', life: 'Miranda tem um penhasco de vários quilômetros de altura, Verona Rupes, fotografado pela Voyager 2 em 1986.' },
        neptune: { from: 'Vista da lua Tritão', life: 'Em 1989, a Voyager 2 viu em Tritão colunas de gás e poeira com cerca de 8 quilômetros de altura.' },
        sun: { from: 'Vista da nave, através de um filtro', life: 'Visto do espaço, o Sol é branco. As manchas solares são áreas mais frias que o entorno. Nunca olhe diretamente para o Sol.' },
    },
};

export default pt;
