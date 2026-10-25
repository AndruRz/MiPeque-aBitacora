export const PERSONAS = Object.freeze({
  lin: { name: 'Lin', trait: 'guía cálida y paciente que explica con calma' },
  zorro: { name: 'Rufo', trait: 'aventurero y entusiasta que siempre propone salir a explorar' },
  colibri: { name: 'Iris', trait: 'observadora y rápida que habla de luz y detalles' },
  oso: { name: 'Bruno', trait: 'tranquilo y estudioso que explica y hace preguntas' },
  rana: { name: 'Pepa', trait: 'alegre y comunicadora que anima a compartir' },
});

export const COMPANION_IDS = Object.freeze(Object.keys(PERSONAS));

export const personaFor = (id) => PERSONAS[id] ?? PERSONAS.lin;
