import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: 'Enviar conocimientos al cuaderno de estudio del jugador',
    lead: 'Para juegos que enseñan algo; es opcional. El juego envía solo el id de la nota. En el cuaderno aparece el texto que Game9K leyó y aprobó.',
    file: 'Pon {file} junto a index.html, en vietnamita e inglés, con una fuente que el revisor pueda consultar.',
    call: 'Haz una llamada cuando el jugador acabe de encontrarlo en el juego.',
    review: 'Envía el juego como siempre. Una persona de Game9K lee este archivo al revisarlo; si cambia, se revisa otra vez. Los id sin aprobar se ignoran y el juego sigue funcionando.',
    paste: 'Pega aquí {file} para comprobarlo. El texto no se envía a ningún sitio.',
    check: 'Comprobar el archivo',
    copy: 'Copiar el archivo de ejemplo',
    copied: 'Copiado',
    ok: 'Cumple el estándar: {n} notas.',
    log: 'Nota para el cuaderno: {id}',
    err: {
        json: 'El archivo no es un JSON válido.',
        version: 'Falta "version": {version}.',
        empty: 'La lista "notes" está vacía.',
        many: 'Como máximo {max} notas por juego.',
        id: 'El id usa a-z, 0-9 y guiones, 40 caracteres como máximo.',
        twice: 'Este id está repetido.',
        kind: '"kind" es "tip" (ayuda al atascarse) o "found" (algo descubierto).',
        words: 'Falta texto. Cada nota necesita vietnamita (vi) e inglés (en).',
        long: 'Demasiado largo. Título: {title} caracteres como máximo; texto: {text}.',
        plain: 'Solo texto simple: sin enlaces ni etiquetas HTML.',
        field: 'El estándar no tiene este campo.',
        illness: 'El cuaderno común no nombra esta enfermedad grave. Dilo de otra forma, por ejemplo "células extrañas".',
    },
};

export default copy;
