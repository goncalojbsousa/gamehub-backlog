import type { MadeByCopy } from '../copy';

const es: MadeByCopy = {
    title: 'Quién hizo este juego',
    part: { art: 'imágenes', audio: 'sonido y música', text: 'textos y diálogos', voice: 'voces', code: 'código' },
    level: { HUMAN: 'Hecho por personas', ASSISTED: 'Hecho por personas con ayuda de IA', AI: 'Creado con IA, elegido y editado por personas', NONE: 'El juego no lo tiene' },
    undeclared: 'Sin declarar',
    pending: 'Declarado, Game9K lo está revisando',
    byStudio: 'Según lo declarado por el estudio.',
    byGame9k: 'Según lo declarado por Game9K.',
    formTitle: '¿Quién hizo cada parte del juego?',
    formLead: 'Las respuestas aparecen en la página del juego cuando Game9K las ha revisado. Usar IA no resta puntos.',
    pick: 'Elige',
    aiNote: 'Qué herramientas de IA y para qué partes',
    adminWaiting: 'Pendiente de confirmar',
    adminConfirmed: 'Confirmado',
    adminConfirm: 'Confirmar',
    adminSave: 'Guardar y confirmar',
    adminUndo: 'Quitar la confirmación',
    adminChanged: 'La declaración acaba de cambiar. Recarga la página y revísala de nuevo.',
};

export default es;
