import type { StickerCopy } from '../sticker-copy';

const es: StickerCopy = {
    title: 'Vista previa de impresión de pegatinas',
    lead: 'Elige un dibujo del inventario de objetos de Chip y suéltalo sobre el portátil, el teléfono o la caja para ver cómo se imprime.',
    inventory: 'Inventario de pegatinas de Chip',
    group: {
        garage: 'Garaje',
        station: 'Estación',
        family: 'La familia',
    },
    target: {
        laptop: 'Portátil',
        phone: 'Teléfono',
        box: 'Caja',
    },
    pickSticker: 'Elige una pegatina y luego toca un objeto para imprimirla.',
    placed: '{n} pegatina(s) impresa(s)',
    remove: 'Quitar esta pegatina',
    clear: 'Quitar todas',
    empty: 'Aún no hay pegatina impresa. Elige un dibujo arriba y toca un objeto.',
    hint: 'Arrastra para mirar, Ctrl + rueda para acercar.',
    loading: 'Chip está abriendo la vista previa de pegatinas…',
    studio: {
        tapObject: "Toca: {target}, para pegarlo. Con ratón también puedes arrastrarlo.",
        adjust: "Arrastra el sticker para moverlo. Abajo cambias tamaño y giro.",
        center: "Pegar en el centro",
        size: "{n} mm de ancho",
        turnLeft: "Girar a la izquierda",
        turnRight: "Girar a la derecha",
    },
    print: {
        open: "Imprimir A4 / Vista previa",
        close: "Cerrar",
        currentOnly: "{target} solo ({count})",
        allObjects: "Todos los objetos ({count})",
        allTargets: "Todos los objetos",
        cutGuides: "Incluir guías de corte discontinuas y marcas de recorte",
        empty: "Aún no hay pegatinas en {target}.",
        emptyHint: "Elige una pegatina y toca un objeto para añadirla a la hoja A4.",
        preparing: "Preparando las imágenes de impresión…",
        download: "DESCARGAR PDF A4",
        downloading: "Creando PDF…",
        hint: "Imprime el PDF al 100% (tamaño real) en papel A4 para conservar las dimensiones exactas.",
        error: "No se pudo crear el PDF. Inténtalo de nuevo.",
    },
};

export default es;
