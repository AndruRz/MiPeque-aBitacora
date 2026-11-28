# Alcance del sistema y tecnologías

Documento final del proyecto **Mi Pequeña Bitácora** (Desarrollo de Software para Plataformas Móviles, UAO). Autores: Sergio Gómez, Julián Viafara y André Rodríguez. El informe completo en Word está en [`docs/Informe Mi Pequena Bitacora.docx`](Informe%20Mi%20Pequena%20Bitacora.docx).

---

## Descripción funcional y tecnológica

Mi Pequeña Bitácora es una aplicación móvil para observar, registrar y aprender sobre la flora y la fauna del entorno. Reúne una bitácora de avistamientos, fichas de especies, mapas, espacios de conversación y recursos de motivación. Su arquitectura combina almacenamiento local y servicios en la nube para que el registro pueda empezar incluso sin conexión; cuando la red está disponible, la aplicación sincroniza la información que corresponde a la cuenta y permite compartir las observaciones seleccionadas.

Este informe presenta el alcance funcional completo de la aplicación y explica cómo circula la información desde el teléfono hasta los servicios remotos. Describe sus módulos, los flujos de uso y las tecnologías que sostienen una solución integrada para el trabajo de campo, el aprendizaje y la participación comunitaria.

### Descripción de la aplicación

La aplicación acompaña a personas que quieren reconocer seres vivos y documentar sus encuentros con la naturaleza. Cada avistamiento puede incluir hasta tres fotografías, ubicación elegida mediante GPS o ajustada en el mapa, fecha, notas y una especie asociada. La persona decide si el registro permanece únicamente en el teléfono, queda privado en su cuenta o se publica para la comunidad. Esta decisión permite usar la bitácora como memoria personal o participar en el intercambio de observaciones.

El recorrido combina aprendizaje y exploración. El catálogo organiza especies por grupos e incluye buscador, ficha descriptiva, datos de clasificación, estado de conservación, distribución, imágenes, videos, sonidos y referencias. Los foros asociados a especies y avistamientos públicos permiten comentar observaciones. El mapa sitúa registros propios y comunitarios, mientras que la pantalla de inicio presenta curiosidades y hallazgos cercanos.

La experiencia también emplea compañeros ilustrados (Lin, Rufo, Iris, Bruno y Pepa). El personaje seleccionado ofrece una misión diaria y una voz, y acompaña los indicadores de progreso, las rachas y las insignias. Estos elementos guían el uso y proponen pequeñas actividades de observación, sin sustituir el criterio de la persona al identificar una especie.

### Funcionamiento de la aplicación

#### Inicio de sesión y perfil

El registro y el inicio de sesión se envían al backend, que gestiona la identidad con Firebase Authentication. Tras validar las credenciales, el servidor devuelve tokens de sesión y conserva el perfil en Firestore. La aplicación almacena los tokens en las preferencias del dispositivo, los incluye en las solicitudes protegidas y puede renovarlos cuando corresponde. Las rutas de la interfaz distinguen las áreas públicas, las que requieren sesión, la configuración inicial y las funciones administrativas; el backend vuelve a comprobar identidad y rol para que la autorización no dependa solo de la interfaz

#### Captura y sincronización de avistamientos

Al crear un registro, la persona toma una fotografía o elige una de la galería y confirma la ubicación. Antes de guardarla, la aplicación reduce la imagen y elimina metadatos EXIF que podrían incluir coordenadas originales. Los datos y las fotos se escriben primero en IndexedDB. Así, el avistamiento queda disponible localmente, aunque el teléfono no tenga conexión. La aplicación lo marca como pendiente cuando requiere sincronización y retoma el proceso al abrirse, al recuperar conectividad o al volver a primer plano.

Cuando hay conexión, el cliente solicita al backend una firma para la carga de cada imagen y la envía a Cloudinary. El secreto de Cloudinary permanece en el servidor; el teléfono recibe autorización limitada para la carga. Después, la aplicación transmite los datos del avistamiento al backend, que valida la información y la guarda en Firestore. El identificador generado en el teléfono permite reintentar operaciones sin crear registros duplicados. Firestore ofrece transacciones atómicas, y Cloudinary documenta las cargas firmadas y recomienda no exponer el secreto de la cuenta en código cliente.

#### Consulta de especies, mapas y comunidad

Para consultar especies, el backend combina fuentes externas: iNaturalist proporciona taxonomía, listas, resultados de búsqueda, fotografías y, cuando están disponibles, audios; Wikipedia en español aporta descripciones; Wikimedia Commons aporta videos; y Xeno-canto puede aportar grabaciones de aves. Una caché en memoria y Firestore reduce consultas repetidas. La aplicación muestra la ficha, aunque una fuente secundaria falle.

Leaflet y OpenStreetMap presentan mapas de avistamientos y distribución. Firestore guarda perfiles, registros, caché y datos de uso; Firebase Realtime Database almacena los comentarios de los foros y los actualiza en tiempo real mediante listeners. El catálogo permite guardar fichas seleccionadas para consultarlas sin conexión y el perfil admite ajustar la zona geográfica de exploración. Estas funciones integran el mapa, la comunidad y el catálogo en una experiencia disponible en línea y fuera de línea.

#### Identificación asistida por inteligencia artificial

La función de identificación envía una imagen al backend, que solicita a Google Gemini candidatos con nombre científico, nivel de confianza y una evaluación de la calidad de la foto. Luego contrasta cada candidato con iNaturalist y presenta hasta cinco opciones verificadas. Si la imagen es borrosa o no muestra un organismo, el sistema puede explicarlo y orientar una nueva captura. La persona conserva la decisión final: aceptar una propuesta, buscar otra especie o dejar el registro sin identificar. La documentación de Gemini describe la comprensión de imágenes como una capacidad multimodal; en esta aplicación, el servidor agrega reglas de validación y controles de uso antes de devolver sugerencias.

### Tecnologías utilizadas

La solución está dividida en una aplicación móvil y un backend. React organiza la interfaz en componentes y estados; Ionic proporciona componentes de interfaz móvil y navegación; Vite gestiona el entorno de desarrollo y la compilación. Capacitor conecta el código web con Android y con capacidades del dispositivo, como cámara, geolocalización, voz y almacenamiento. En el mapa se emplean Leaflet y los mosaicos de OpenStreetMap. Esta combinación mantiene una base web común y permite empaquetar la experiencia móvil.

**Tabla 1.** Tecnologías principales y función en el sistema

| Capa | Tecnología | Función en Mi Pequeña Bitácora |
|---|---|---|
| Interfaz móvil | Ionic React 9, React 19 y Vite | Componentes, pantallas, navegación y compilación de la aplicación. |
| Integración nativa | Capacitor 8 para Android | Acceso a cámara, GPS, voz y almacenamiento del dispositivo. |
| Datos locales | IndexedDB y Capacitor Preferences | Avistamientos y fotografías sin conexión; tokens y preferencias de sesión. |
| Backend | Node.js 18+ y Express 4 | API REST, validación, autenticación, autorización y lógica de negocio. |
| Identidad y datos | Firebase Authentication, Firestore y Realtime Database | Cuentas y roles; perfiles, avistamientos y caché; mensajes de foros. |
| Fotos e IA | Cloudinary y Google Gemini | Almacenamiento de imágenes con carga firmada e identificación asistida. |
| Mapas y contenidos | Leaflet, OpenStreetMap, iNaturalist, Wikipedia, Wikimedia Commons y Xeno-canto | Mapas y mosaicos; taxonomía, textos, imágenes, videos y sonidos. |

### Privacidad y seguridad

La aplicación incorpora controles de privacidad desde la captura hasta la consulta. El procesamiento previo de las fotografías elimina EXIF; los avistamientos privados no revelan su existencia a otras personas; y el perfil público omite correo, edad, rol y estado de la cuenta. Para especies amenazadas, en peligro, en peligro crítico o extintas en vida silvestre, se difumina la ubicación mediante una cuadrícula aproximada de 22 kilómetros, salvo para su propietario. Las sugerencias de IA solo son visibles para quien registró el avistamiento.

La autenticación y los permisos se verifican en el backend, las rutas de la API validan sus entradas y las claves privadas de Firebase, Cloudinary y Gemini se mantienen en el servidor. Además, la carga de fotos se limita mediante una firma para una carpeta y un recurso concretos. Estos controles reducen exposición accidental, aunque no eliminan la necesidad de proteger credenciales, revisar permisos del dispositivo y comunicar claramente qué registros se publican.

### Estado y alcance

La solución integra registro e inicio de sesión, avistamientos con almacenamiento local y sincronización, identificación asistida por IA, fichas de especies, foros y mapas. El módulo de administración dispone de una interfaz para gestionar cuentas, roles, bloqueos y contenido comunitario. La recuperación de contraseña está disponible desde la aplicación; los foros reciben actualizaciones en tiempo real; las fichas guardadas se consultan sin conexión; y cada persona puede configurar su zona geográfica. El backend se encuentra desplegado en Render y ofrece una ruta de salud para comprobar el servicio. El proyecto incluye una suite de 41 pruebas automatizadas que cubre el cliente de Gemini, el procesamiento de imágenes, la resolución de especies y los estados de identificación con IA.

La arquitectura responde a una decisión de diseño central: guardar primero en el teléfono para que el trabajo de campo no dependa de la cobertura y sincronizar después cuando el registro requiera nube o participación comunitaria. El resultado combina una herramienta personal de observación con servicios para aprender, compartir y contextualizar hallazgos. El prototipo visual presenta las pantallas principales con datos de muestra; la aplicación descrita en este informe integra además sus servicios, almacenamiento, sincronización y funciones comunitarias.
