/**
 * Curiosidades del Inicio. Para agregar una, suma una línea al final:
 *   { name: 'Nombre científico', kind: 'animal' | 'planta' | 'hongo' | 'parasito', hook: 'Una frase que den ganas de leer' }
 * El nombre científico se busca en el catálogo (iNaturalist) para traer la foto y abrir su ficha;
 * si no se encuentra, la curiosidad se muestra igual, solo sin foto ni enlace.
 */
export const CURIOSITY_KINDS = {
  animal: { label: 'Animal', icon: '🐾' },
  planta: { label: 'Planta', icon: '🌿' },
  hongo: { label: 'Hongo', icon: '🍄' },
  parasito: { label: 'Parásito', icon: '🦠' },
};

export const CURIOSITIES = [
  { name: 'Ambystoma mexicanum', kind: 'animal', hook: 'El ajolote puede regenerar patas, partes del corazón e incluso del cerebro.' },
  { name: 'Ophiocordyceps unilateralis', kind: 'hongo', hook: 'Infecta a las hormigas, las hace trepar a una planta y morder una hoja; después brota de su cabeza.' },
  { name: 'Mola mola', kind: 'animal', hook: 'El pez luna es un pez óseo gigante: puede pasar de una tonelada y casi no tiene cola.' },
  { name: 'Ornithorhynchus anatinus', kind: 'animal', hook: 'El ornitorrinco es un mamífero que pone huevos y siente a sus presas con el pico.' },
  { name: 'Milnesium tardigradum', kind: 'animal', hook: 'Los osos de agua miden menos de un milímetro y sobrevivieron a una exposición al espacio exterior.' },
  { name: 'Turritopsis dohrnii', kind: 'animal', hook: 'La medusa "inmortal" puede volver a su etapa juvenil y empezar su vida de nuevo.' },
  { name: 'Phyllobates terribilis', kind: 'animal', hook: 'Esta rana dorada del Chocó mide cinco centímetros y tiene uno de los venenos más potentes del mundo.' },
  { name: 'Pipa pipa', kind: 'animal', hook: 'La hembra del sapo de Surinam lleva los huevos incrustados en la piel de la espalda.' },
  { name: 'Bradypus variegatus', kind: 'animal', hook: 'Al perezoso le crecen algas en el pelo, que lo camuflan entre las hojas.' },
  { name: 'Myrmecophaga tridactyla', kind: 'animal', hook: 'El oso hormiguero gigante saca una lengua de hasta 60 cm y come miles de hormigas al día.' },
  { name: 'Rafflesia arnoldii', kind: 'planta', hook: 'Es la flor más grande del mundo, no tiene hojas ni raíces y huele a carne podrida.' },
  { name: 'Amorphophallus titanum', kind: 'planta', hook: 'La flor cadáver florece muy pocas veces y su olor atrae a los insectos que la polinizan.' },
  { name: 'Welwitschia mirabilis', kind: 'planta', hook: 'Vive en el desierto y tiene solo dos hojas en toda su vida, que puede durar siglos.' },
  { name: 'Dionaea muscipula', kind: 'planta', hook: 'La atrapamoscas cierra su trampa solo si se rozan dos de sus pelitos en pocos segundos.' },
  { name: 'Nepenthes rajah', kind: 'planta', hook: 'Su trampa en forma de jarra es tan grande que a veces atrapa pequeños mamíferos.' },
  { name: 'Mimosa pudica', kind: 'planta', hook: 'La sensitiva pliega sus hojas en cuanto la tocas, y las vuelve a abrir al rato.' },
  { name: 'Desmodus rotundus', kind: 'animal', hook: 'El murciélago vampiro detecta el calor de su presa con la nariz y su saliva evita que la sangre coagule.' },
  { name: 'Panellus stipticus', kind: 'hongo', hook: 'Este hongo brilla en la oscuridad: produce su propia luz.' },
  { name: 'Phallus indusiatus', kind: 'hongo', hook: 'El hongo velo de novia crece en pocas horas y su olor atrae a las moscas que dispersan sus esporas.' },
  { name: 'Clathrus archeri', kind: 'hongo', hook: 'El hongo pulpo abre unos brazos rojos y huele a carne podrida para atraer insectos.' },
  { name: 'Toxoplasma gondii', kind: 'parasito', hook: 'Este parásito solo puede reproducirse dentro de un gato, pero puede infectar a casi cualquier animal de sangre caliente.' },
  { name: 'Leucochloridium paradoxum', kind: 'parasito', hook: 'Hace que los ojos del caracol pulsen con colores para que un ave se lo coma y siga su ciclo.' },
  { name: 'Cymothoa exigua', kind: 'parasito', hook: 'Este crustáceo entra por las branquias de un pez y reemplaza su lengua.' },
  { name: 'Sacculina carcini', kind: 'parasito', hook: 'Se instala en un cangrejo y lo obliga a cuidar sus huevos como si fueran propios.' },
  { name: 'Glaucus atlanticus', kind: 'animal', hook: 'El dragón azul es una babosa marina que flota boca arriba y usa el veneno de las medusas que se come.' },
  { name: 'Lophius piscatorius', kind: 'animal', hook: 'El rape pesca desde el fondo con una especie de caña que le sale de la cabeza.' },
  { name: 'Hippocampus erectus', kind: 'animal', hook: 'En los caballitos de mar es el macho quien lleva los huevos en una bolsa y da a luz.' },
  { name: 'Architeuthis dux', kind: 'animal', hook: 'El calamar gigante tiene ojos de hasta 27 cm, de los más grandes de todo el reino animal.' },
  { name: 'Octopus vulgaris', kind: 'animal', hook: 'El pulpo tiene tres corazones y sangre azul.' },
  { name: 'Morpho helenor', kind: 'animal', hook: 'El azul de la mariposa morfo no es pigmento: es la forma de sus escamas la que refleja la luz.' },
  { name: 'Ensifera ensifera', kind: 'animal', hook: 'El colibrí pico de espada tiene un pico más largo que su cuerpo, hecho para flores muy profundas.' },
  { name: 'Rupicola peruvianus', kind: 'animal', hook: 'Los gallitos de roca machos se reúnen a bailar frente a las hembras en pleno bosque nublado.' },
  { name: 'Opisthocomus hoazin', kind: 'animal', hook: 'Las crías del hoatzín tienen garras en las alas para trepar, y los adultos digieren hojas como una vaca.' },
  { name: 'Cyclopes didactylus', kind: 'animal', hook: 'El serafín de platanar es un diminuto oso hormiguero nocturno que vive en las copas de los árboles.' },
  { name: 'Pteronura brasiliensis', kind: 'animal', hook: 'La nutria gigante mide hasta 1,8 m y vive en familias muy ruidosas que se comunican con silbidos.' },
  { name: 'Inia geoffrensis', kind: 'animal', hook: 'El delfín rosado del Amazonas puede girar el cuello porque sus vértebras no están fusionadas.' },
  { name: 'Eunectes murinus', kind: 'animal', hook: 'La anaconda verde es una de las serpientes más pesadas del mundo y pasa casi toda su vida en el agua.' },
  { name: 'Electrophorus electricus', kind: 'animal', hook: 'La anguila eléctrica puede dar descargas de más de 600 voltios, y no es una anguila de verdad.' },
  { name: 'Cecropia peltata', kind: 'planta', hook: 'El yarumo tiene el tronco hueco y lo habitan hormigas que a cambio lo defienden de otros insectos.' },
  { name: 'Ceiba pentandra', kind: 'planta', hook: 'La ceiba puede superar los 60 metros y su tronco joven está cubierto de espinas.' },
];
