import type { StickerCopy } from '../sticker-copy';

const pt: StickerCopy = {
    title: 'Pré-visualização de impressão de autocolantes',
    lead: 'Escolha um desenho do inventário de objetos do Chip e largue-o no portátil, no telemóvel ou na caixa para ver como se imprime.',
    inventory: 'Inventário de autocolantes do Chip',
    group: {
        garage: 'Garagem',
        station: 'Estação',
        family: 'A família',
    },
    target: {
        laptop: 'Portátil',
        phone: 'Telemóvel',
        box: 'Caixa',
    },
    pickSticker: 'Escolha um autocolante e depois toque num objeto para o imprimir.',
    placed: '{n} autocolante(s) impresso(s)',
    remove: 'Remover este autocolante',
    clear: 'Remover todos',
    empty: 'Ainda não há autocolante impresso. Escolha um desenho acima e toque num objeto.',
    hint: 'Arraste para olhar, Ctrl + roda para aproximar.',
    loading: 'O Chip está a abrir a pré-visualização dos autocolantes…',
    studio: {
        tapObject: "Toque em {target} para colar. Com o mouse dá para arrastar.",
        adjust: "Arraste o adesivo para mover. Tamanho e giro abaixo.",
        center: "Colar no meio",
        size: "{n} mm de largura",
        turnLeft: "Girar à esquerda",
        turnRight: "Girar à direita",
    },
    print: {
        open: "Imprimir A4 / Pré-visualização",
        close: "Fechar",
        currentOnly: "Apenas {target} ({count})",
        allObjects: "Todos os objetos ({count})",
        allTargets: "Todos os objetos",
        cutGuides: "Incluir guias de corte tracejadas e marcas de aparar",
        empty: "Ainda não há autocolantes em {target}.",
        emptyHint: "Escolha um autocolante e toque num objeto para o adicionar à folha A4.",
        preparing: "A preparar imagens de impressão…",
        download: "DESCARREGAR PDF A4",
        downloading: "A criar PDF…",
        hint: "Imprima o PDF a 100% (tamanho real) em papel A4 para manter as dimensões exatas.",
        error: "Não foi possível criar o PDF. Tente novamente.",
    },
};

export default pt;
