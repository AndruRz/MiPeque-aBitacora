# Mi Pequeña Bitácora

Aplicación móvil para observar, registrar y estudiar la flora y la fauna que te rodea. Cada persona guarda sus avistamientos con fotos y ubicación, aprende de las especies con fichas completas, y abre debates con la comunidad en los foros de cada observación y de cada especie.

Está pensada para cualquier lugar del mundo: el mapa, las especies sugeridas y los descubrimientos se calculan a partir de la ubicación de cada persona, ya esté en Cali, Bogotá, París o Madrid (ver [Zona geográfica](#zona-geográfica)).

> Proyecto final del curso **Desarrollo de Software para Plataformas Móviles** · Universidad Autónoma de Occidente (UAO).

---

## Contenido

1. [Equipo y entregables](#equipo-y-entregables)
2. [Qué hace la app](#qué-hace-la-app)
3. [Arquitectura y tecnologías](#arquitectura-y-tecnologías)
4. [Despliegue en Render](#despliegue-en-render)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Cómo funciona por dentro](#cómo-funciona-por-dentro)
7. [Temas del curso y cómo se aplicaron](#temas-del-curso-y-cómo-se-aplicaron)
8. [Cumplimiento de la rúbrica](#cumplimiento-de-la-rúbrica)
9. [APIs](#apis)
10. [Modelo de datos](#modelo-de-datos)
11. [Instalación local](#instalación-local)
12. [Pruebas](#pruebas)
13. [Estado actual y próximos pasos](#estado-actual-y-próximos-pasos)
14. [Créditos y licencias de datos](#créditos-y-licencias-de-datos)

---

## Equipo y entregables

| Integrante | Rama | Aporte principal |
|---|---|---|
| _Nombre 1_ | `feature/...` | _Por completar_ |
| _Nombre 2_ | `feature/...` | _Por completar_ |
| _Nombre 3_ | `feature/...` | _Por completar_ |

| Entregable | Enlace |
|---|---|
| Prototipo en Lovable | _Por completar_ |
| Repositorio frontend | _Por completar_ |
| Repositorio backend | _Por completar_ |
| Backend desplegado (Render) | _Por completar_ |
| Documento de alcance y tecnologías | [`docs/ALCANCE.md`](docs/ALCANCE.md) _(por completar)_ |

---

## Qué hace la app

### Registro y perfil
- Registro e inicio de sesión reales con correo y contraseña, y cambio de contraseña desde los ajustes.
- Introducción inicial, tutorial y configuración del perfil (nombre, edad, intereses y compañero).
- Cada persona elige un **compañero** que la acompaña por la app: Lin, Rufo (zorro), Iris (colibrí), Bruno (oso) o Pepa (rana). Cada uno tiene su personalidad, su voz y su propia misión diaria.

### Bitácora de avistamientos
- Crear un avistamiento con hasta **3 fotos** (cámara o galería), ubicación por GPS ajustable a mano en un mapa, fecha, notas y especie opcional.
- Tres niveles de visibilidad: **solo en este celular**, **privado** (guardado en la cuenta) o **público** (lo ve la comunidad y tiene foro).
- Funciona **sin internet**: todo se guarda primero en el celular y se sube solo cuando vuelve la conexión.
- Editar, cambiar la visibilidad, identificar la especie después o borrar.
- Si cambias de celular, tus avistamientos se descargan de la nube al iniciar sesión.

### Identificación con IA
- Al tomar la foto, la IA propone hasta 5 especies candidatas con un nivel de confianza.
- El compañero comenta lo que ve en la foto con su propia personalidad.
- Si la foto no sirve (borrosa, muy lejana, sin ser vivo), la app lo dice y sugiere qué foto ayudaría.
- La persona siempre decide: puede aceptar una sugerencia, elegir otra especie o dejarlo sin identificar.

### Especies
- Lista inicial por grupos (aves, plantas, insectos, mamíferos, reptiles y anfibios, peces, hongos) con paginación, formada con las especies observadas cerca de la ubicación de la persona.
- Buscador con resultados mientras se escribe.
- Ficha de cada especie: descripción, datos rápidos, clasificación taxonómica, estado de conservación, mapa de distribución, galería de fotos, videos, audios y fuentes consultadas.
- Foro propio de cada especie.

### Comunidad y foros
- Foro en cada avistamiento público y en cada especie: comentar, paginar y borrar los propios.
- Los comentarios nuevos aparecen solos mientras se tiene la pantalla abierta.
- Perfil público de quien publica (nombre, compañero, biografía, intereses y cantidad de avistamientos públicos), sin correo ni datos privados.

### Mapa
- Mapa que se abre centrado donde está la persona, con sus avistamientos y los de la comunidad cercana, filtros y una ventana con la foto de cada punto.
- La ubicación exacta de **especies amenazadas** se difumina para todos menos para su dueño.

### Progreso y juego
- Misión diaria según el compañero elegido, racha de días, insignias y celebraciones.
- Curiosidades y descubrimientos cercanos en la pantalla de inicio.
- Voz de los compañeros con la voz del propio celular (gratis y sin internet).

### Administración
- Rol de administrador con permisos para listar usuarios, cambiar roles, bloquear cuentas y borrar comentarios o avistamientos ajenos.
- El panel visual de administración está en construcción (ver [Estado actual](#estado-actual-y-próximos-pasos)).

---

## Arquitectura y tecnologías

```mermaid
flowchart LR
    subgraph Celular
        APP[App Ionic + React + Capacitor]
        IDB[(IndexedDB y Preferences)]
        APP <--> IDB
    end

    APP -->|HTTPS + token| API[Backend Express en Render]
    APP -->|subida firmada| CLD[Cloudinary]
    APP -->|mosaicos| OSM[OpenStreetMap]

    API --> AUTH[Firebase Auth]
    API --> FS[(Firestore)]
    API --> RTDB[(Realtime Database)]
    API --> CLD
    API --> GEM[Google Gemini]
    API --> INAT[iNaturalist]
    API --> WIKI[Wikipedia y Commons]
    API --> XC[Xeno-canto]
```

| Capa | Tecnología | Para qué se usa |
|---|---|---|
| App | Ionic React 9, React 19, Vite | Interfaz y navegación |
| App nativa | Capacitor 8 (Android) | Cámara, GPS, voz y almacenamiento nativo |
| Mapas | Leaflet y react-leaflet con OpenStreetMap | Mapa de avistamientos y distribución de especies |
| Estilos | SCSS Modules y tipografía Nunito empaquetada | Un archivo de estilos por componente |
| Memoria local | IndexedDB y `@capacitor/preferences` | Bitácora sin conexión, sesión y perfil |
| Backend | Node.js 18+, Express 4 | API REST |
| Validación | Zod | Todas las entradas del backend |
| Seguridad | Helmet, CORS, express-rate-limit | Cabeceras, orígenes y límites de uso |
| Autenticación | Firebase Auth (Admin SDK) | Usuarios, roles y revocación de sesiones |
| Base de datos | Firestore | Usuarios, avistamientos, caché de especies y uso de IA |
| Tiempo real | Firebase Realtime Database | Foros de especies y de avistamientos |
| Imágenes | Cloudinary | Almacenamiento de fotos con subida firmada |
| IA | Google Gemini (AI Studio) | Identificación de especies a partir de la foto |
| Datos de especies | iNaturalist, Wikipedia (es), Wikimedia Commons, Xeno-canto | Fichas, fotos, videos y audios |

---

## Despliegue en Render

El backend está desplegado como **Web Service** en [Render](https://render.com).

| Ajuste | Valor |
|---|---|
| Tipo | Web Service (Node) |
| Directorio raíz | carpeta del backend |
| Comando de instalación | `npm install` |
| Comando de inicio | `npm start` |
| Comprobación de salud | `GET /api/health` |
| URL pública | _Por completar_ |

Variables de entorno que se configuran en el panel de Render:

| Variable | Descripción |
|---|---|
| `NODE_ENV` | `production` |
| `CORS_ORIGINS` | Orígenes permitidos de la app, separados por coma. En producción solo se aceptan estos |
| `FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID`, `FIREBASE_DATABASE_URL`, `FIREBASE_STORAGE_BUCKET` | Configuración pública del proyecto de Firebase |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Credencial privada de Firebase con el JSON completo en una sola línea (en hosting no se sube el archivo) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credenciales de Cloudinary |
| `GEMINI_API_KEY` | Llave de Google AI Studio |
| `GEMINI_VISION_MODEL` | Modelo de Gemini con soporte de imagen |

Render asigna el puerto mediante la variable `PORT`, que el servidor ya respeta. Las llaves privadas nunca van en el repositorio ni en la app: el repositorio las excluye con `.gitignore` y la app solo habla con el backend.

En el plan gratuito de Render el servicio se duerme tras un tiempo sin uso, así que la primera petición después de un rato puede tardar. La app tiene un tiempo de espera de 15 segundos por petición y muestra un mensaje claro si no logra conectar.

La app se conecta al backend con la variable `VITE_API_URL` (por ejemplo `https://tu-servicio.onrender.com/api`).

---

## Estructura del proyecto

### Frontend (`src/`)

| Carpeta | Contenido |
|---|---|
| `helpers/` | Funciones y constantes generales: formatos, validaciones, geografía, misiones, insignias, textos de la IA |
| `context/` | `AuthProvider` (sesión de toda la app) y `ZoneProvider` (zona de la persona) con sus contextos |
| `hooks/` | Custom hooks: `useAuth`, `useForum`, `useResource`, `useOnline`, `useBackgroundSync`, `useMySightings`, `useCommunitySightings`, `useSpeciesBrowser`, `useAiSuggestion`, `useZone`, `useProgress`, `useVoice` y otros |
| `routes/` | `AppRoutes` (públicas), `UserRoutes` (con sesión), `AdminRoutes` (solo administradores) y `guards` |
| `services/` | Cliente HTTP, autenticación, avistamientos, sincronización, almacenamiento local, captura de cámara y GPS, voz |
| `pages/` | Una carpeta por pantalla con su `.jsx` y su `.module.scss`: Splash, Index, Login, Register, Tutorial, Companion, ProfileSetup, Home, Bitacora, NewSighting, SightingDetail, Map, Species, SpeciesDetail, Profile, Settings y Admin |
| `components/` | Componentes agrupados por módulo: `Shared` (Menu, Button, TextField, Screen…), `Sightings`, `Species`, `Forum`, `Companion`, `Home`, `Settings` e `Index` |
| `theme/` | Estilos globales y variables |
| `assets/` | Imágenes de la mascota y de los compañeros |

### Backend (`src/`)

| Carpeta | Contenido |
|---|---|
| `routes/` | Definición de endpoints y límites de uso por ruta |
| `controllers/` | Reciben la petición y responden |
| `services/` | Lógica de negocio: autenticación, usuarios, avistamientos, foros, subidas, especies e IA |
| `services/species/` | Clientes de iNaturalist, Wikipedia, Commons y Xeno-canto, más la caché |
| `services/ai/` | Cliente de Gemini, prompts, esquema de respuesta, resolución de especies y frenos de cuota |
| `middlewares/` | Autenticación por token, roles, validación y manejo de errores |
| `validators/` | Esquemas de Zod |
| `utils/` | Errores, constantes, difuminado de ubicación, grupos de especies, estado de conservación |
| `config/` | Variables de entorno y conexión con Firebase |
| `scripts/` | Utilidades de línea de comandos, incluida la creación de administradores |
| `tests/` | Pruebas automáticas |

---

## Cómo funciona por dentro

### Sesión y roles
1. La app envía el registro o el inicio de sesión al backend. El backend crea el usuario en Firebase Auth, le asigna su rol como *custom claim* y crea su perfil en Firestore.
2. La respuesta trae un `idToken` y un `refreshToken`. La app los guarda en el almacenamiento nativo del celular y envía el `idToken` en cada petición.
3. La sesión es **permanente**: los tokens y el perfil se guardan en el almacenamiento nativo del celular y solo se borran si la persona cierra sesión o el servidor confirma que la sesión ya no es válida (token revocado, cuenta bloqueada o contraseña cambiada en otro dispositivo).
4. El cliente HTTP **renueva el token antes de que venza** (cuando faltan menos de 5 minutos, al volver a primer plano y cuando regresa internet) y, si aun así una petición falla por token vencido, lo renueva una sola vez aunque fallen varias a la vez y la reintenta.
5. Al abrir la app se restaura la sesión desde el perfil guardado, así que se entra directo aunque no haya internet o el servidor gratuito esté dormido. El perfil se actualiza en segundo plano. Los errores temporales (sin red, tiempo agotado, errores 5xx o 429) nunca cierran la sesión, y las peticiones de inicio esperan hasta 60 segundos y se reintentan para dar tiempo a que Render despierte.
6. El backend verifica cada token con revocación activada: cerrar sesión o bloquear una cuenta invalida el acceso de inmediato.
7. Las rutas del frontend están protegidas por guardas: públicas, con sesión, solo durante la configuración inicial, solo con el perfil terminado y solo para administradores. El backend repite la verificación del rol, así que la protección real no depende del frontend.

### Navegación y botón atrás de Android
`@capacitor/app` entrega el botón atrás del celular a Ionic mediante `useHardwareBack`. La lógica vive en `helpers/navigation.js`: en una pantalla interior retrocede por el historial y, si no lo hay (por ejemplo, se llegó con un reemplazo de ruta), sube a su sección padre (detalle de avistamiento a Bitácora, ajustes a Perfil). Desde otra pestaña principal vuelve a Inicio, en los pasos de configuración retrocede un paso, y solo desde Inicio cierra la app.

### Un avistamiento: de la cámara a la nube
1. La persona toma la foto con la cámara o elige una de la galería. La foto se redibuja en un lienzo para reducirla y, de paso, **se borra el EXIF**, que puede traer la ubicación escondida. La ubicación del avistamiento es solo la que la persona elija.
2. El avistamiento y sus fotos (versión completa y miniatura) se guardan en **IndexedDB**. Desde ese momento ya existe, aunque no haya internet.
3. Si no es "solo en este celular", queda marcado como pendiente y el **sincronizador** lo procesa: sube cada foto a Cloudinary, envía los datos al backend y lo marca como sincronizado. Cada paso se guarda al terminar, así una subida cortada continúa donde se quedó sin repetir fotos.
4. El sincronizador corre al entrar a la app, cuando vuelve internet y cuando la app regresa a primer plano. Solo hay una sincronización a la vez.
5. El identificador del avistamiento lo crea el celular, por lo que guardar es **idempotente**: reintentar nunca duplica nada.
6. El backend valida que cada foto sea exactamente la que esa persona subió a su carpeta, resuelve la especie en iNaturalist (del celular solo se acepta el identificador) y guarda todo en una transacción de Firestore.

### Subida segura de fotos
El celular sube directo a Cloudinary, pero con una **firma generada por el backend** para una sola foto y solo en la carpeta de esa persona. Así el secreto de Cloudinary nunca sale del servidor.

### Foros
- Cada especie y cada avistamiento público tiene su hilo en Realtime Database. Los identificadores de comentario son llaves *push* de Firebase, que ordenan cronológicamente, por eso se pagina sin necesidad de índices.
- Solo se abren foros de especies que existen en iNaturalist y de avistamientos que son públicos.
- Límite de 10 comentarios por minuto por persona. Cada quien borra los suyos y el administrador puede borrar cualquiera.
- La pantalla se refresca sola cada 15 segundos mientras está visible, sin interrumpir lo que la persona ya tenía cargado.

### Especies
- El backend consulta iNaturalist para la lista, la búsqueda y la ficha, Wikipedia en español para la descripción y los datos, Wikimedia Commons para los videos y Xeno-canto (si hay llave) o iNaturalist para los audios.
- Todo pasa por una **caché de dos niveles** (memoria y Firestore) con vencimiento, que además evita pedir lo mismo dos veces a la vez y respeta los límites de las fuentes.
- Si una parte falla (por ejemplo los videos), la ficha se muestra igual sin esa parte y el fallo no se guarda en la caché.

### Identificación con IA
1. La app envía la foto ya subida (o la imagen reducida) al backend.
2. El backend la descarga, la envía a Gemini con una instrucción que exige nombres científicos, confianza calibrada y calidad de foto, y recibe una respuesta con formato fijo.
3. Cada candidato se verifica contra iNaturalist: solo se sugieren especies que existen de verdad.
4. Protecciones: límite por persona (por minuto y por día), freno automático cuando Gemini responde que se agotó la cuota, tope diario propio, caché de resultados repetidos y una instrucción para ignorar cualquier texto escrito dentro de la foto.
5. La clave de Gemini vive solo en el servidor.

### Zona geográfica y datos locales
`ZoneProvider` calcula una sola vez la zona de la persona y la comparten el mapa, el inicio, las especies y el selector de ubicación. La toma del GPS; si todavía no hay señal o no concedió el permiso, usa la última zona guardada en el celular y, en su defecto, el lugar de su avistamiento más reciente. Mientras no se conoce ninguna, la app no espera más de 4 segundos.
- **Mapa:** se abre en la zona de la persona y solo ajusta la vista a los puntos que estén a menos de 100 km, de modo que un avistamiento lejano nunca la aleja de donde está.
- **Descubrimientos y comunidad en el mapa:** el backend filtra los avistamientos públicos por distancia (`lat`, `lng`, `radiusKm`).
- **Lista de especies:** el backend pide a iNaturalist las especies observadas en un radio de 100 km alrededor de la persona. La zona se redondea a una cuadrícula de 0,5 grados, así que quienes están cerca comparten la misma caché. Si la zona tiene pocas observaciones, amplía el radio.
- **Sin ubicación conocida:** se usa el lugar por defecto del proyecto (Colombia) tanto en el mapa como en la lista de especies.

### Privacidad
- Los avistamientos privados responden como inexistentes (404) a cualquier otra persona, para no revelar que existen.
- El perfil público no incluye correo, edad, rol ni estado de la cuenta, y solo cuenta los avistamientos públicos.
- La ubicación de especies vulnerables, en peligro, en peligro crítico o extintas en vida silvestre se reemplaza por el centro de una cuadrícula de unos 22 km para todos menos para su dueño.
- Las sugerencias de la IA solo las ve el dueño del avistamiento.

### Progreso y misiones
La misión del día no se guarda: se deduce de lo que la persona hizo hoy (un lugar nuevo, un avistamiento con 3 fotos, identificar una especie o comentar en un foro, según su compañero). Las rachas e insignias se calculan a partir de los avistamientos guardados en el celular, y solo lo que no se puede deducir (comentarios por día, misiones cumplidas) se guarda en las preferencias.

---

## Temas del curso y cómo se aplicaron

| Tema | Estado | Cómo se aplicó |
|---|---|---|
| **React**: componentes, props, estado | Aplicado | Cada pantalla y cada pieza de interfaz es un componente con su carpeta; estado con `useState` y listas con `map` y llaves |
| **React**: `useEffect` | Aplicado | Carga de datos, refresco periódico del foro con limpieza del temporizador, escucha de eventos de red y de visibilidad |
| **Custom Hooks** | Aplicado | Más de 20 hooks que sacan la lógica de los componentes (`useForum`, `useResource`, `useBackgroundSync`, `useOnline`, `useZone`…) |
| **Context API** | Aplicado | `AuthProvider` envuelve la app y expone sesión, usuario, rol y acciones de login, registro y cierre |
| **Ionic** | Aplicado | `IonApp`, `IonTabs`, `IonTabBar` y `IonRouterOutlet`; menú inferior de navegación propio |
| **Routing** | Aplicado | `IonReactRouter`, rutas anidadas por rol, rutas dinámicas (`/app/bitacora/:id`, `/app/especies/:id`) y guardas de acceso |
| **Almacenamiento (localStorage)** | Aplicado | `@capacitor/preferences` guarda la sesión, el perfil, la introducción vista y el progreso; en el navegador cae en `localStorage` |
| **Memoria y bases de datos locales** | Aplicado con variante | La bitácora completa y sus fotos viven en **IndexedDB**, usada directamente en lugar de Dexie, con transacciones y suscripción a cambios |
| **Firebase Authentication** | Aplicado | Registro, inicio de sesión, cambio de contraseña, roles y revocación de sesiones, a través del backend |
| **Firebase Firestore** | Aplicado | Usuarios, avistamientos, caché de especies y control de uso de la IA |
| **Firebase Realtime Database** | Aplicado | Foros de especies y avistamientos |
| **Comunicación en tiempo real** | Parcial | Los foros residen en Realtime Database y la pantalla se actualiza sola cada 15 s. La escucha directa con el SDK (`onValue`) está en los próximos pasos |
| **Sensores: cámara** | Aplicado | `@capacitor/camera` para tomar o elegir fotos |
| **Sensores: geolocalización** | Aplicado | `@capacitor/geolocation` para ubicar el avistamiento y la zona de la persona |
| **Voz** | Aplicado | `@capacitor-community/text-to-speech` para la voz de los compañeros |
| **Detección de red** | Aplicado con variante | Hook `useOnline` con los eventos del navegador en lugar de `@capacitor/network` |
| **Mapas** | Aplicado | Leaflet y react-leaflet con OpenStreetMap, marcadores, ventanas emergentes y ajuste automático a los puntos |
| **Consumo de APIs** | Aplicado | Cliente HTTP propio con `fetch`, tiempo de espera, renovación de token y errores tipificados, más servicios por módulo |
| **Capacitor y Android** | Aplicado | Configuración de Capacitor, plataforma Android y manejo del botón atrás con `@capacitor/app` |
| **Despliegue** | Aplicado con variante | Backend en Render en lugar de Netlify, porque la app necesita un servidor |
| **PWA** | No aplicado | Se optó por una app nativa con Capacitor |
| **Supabase** | No aplicado | Se usó Firebase como base de datos y autenticación |

---

## Cumplimiento de la rúbrica

| Requisito | Cumplimiento |
|---|---|
| Prototipo en Lovable | Enlace en [Equipo y entregables](#equipo-y-entregables) |
| App Ionic fiel al prototipo (navegación, menús, mapas) | Navegación inferior por pestañas, mapa de avistamientos y mapa de distribución de especies |
| Carpeta `Helpers` con funciones generales | `src/helpers/general.js` y archivos temáticos |
| Carpeta `Context` | `src/context/AuthProvider.jsx` y `authContext.js` |
| Carpeta `Pages/Index` con `Index.jsx` y `Index.module.scss` | Presente |
| Carpeta `Components/Index` con `CardItem` y `Components/Shared` con `Menu` | Presentes, con `Menu.jsx` y `Menu.module.scss` |
| Carpeta `Hooks` con custom hooks | Más de 20 hooks |
| Carpeta `Routes` con `AppRoutes`, `UserRoutes` y `AdminRoutes` | Presentes, además de `guards` |
| React, sensores, memoria, bases de datos, Firebase y tiempo real | Ver [Temas del curso](#temas-del-curso-y-cómo-se-aplicaron) |
| Backend a libre demanda | Express con Firebase, Cloudinary, Gemini y fuentes de especies |
| Chat, mapas u otros con base de datos en tiempo real | Foros en Realtime Database y mapa de la comunidad |
| Almacenamiento en base de datos, login y registro reales, transacción de datos | Firebase Auth, Firestore, transacciones al guardar avistamientos |
| Documento de alcance y tecnologías en Git | [`docs/ALCANCE.md`](docs/ALCANCE.md) _(por completar)_ |
| Ramas mezcladas en `main` | _Por confirmar al entregar_ |
| README con integrantes, prototipo y APIs | Este documento |

---

## APIs

Todas las rutas cuelgan de `/api`, devuelven `{ ok: true, data }` o `{ ok: false, error }` y, salvo las de acceso, exigen `Authorization: Bearer <idToken>`.

### API propia (backend en Render)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| POST | `/auth/register` | Crea la cuenta y abre sesión |
| POST | `/auth/login` | Inicia sesión |
| POST | `/auth/refresh` | Renueva los tokens |
| POST | `/auth/logout` | Cierra la sesión en todos los dispositivos |
| POST | `/auth/forgot-password` | Envía el correo para restablecer la contraseña |
| POST | `/auth/change-password` | Cambia la contraseña y devuelve tokens nuevos |
| GET | `/auth/me` | Usuario de la sesión actual |
| GET | `/users/me` | Perfil propio |
| PATCH | `/users/me` | Actualiza el perfil |
| GET | `/users/:uid/public` | Perfil público de otra persona |
| GET | `/species` | Lista de especies por grupo y página; con `lat` y `lng` devuelve las de la zona de la persona |
| GET | `/species/search?q=` | Búsqueda de especies |
| GET | `/species/:id` | Ficha de una especie |
| GET | `/species/:id/media` | Fotos y videos |
| GET | `/species/:id/sounds` | Audios |
| GET, POST | `/species/:id/comments` | Foro de la especie |
| DELETE | `/species/:id/comments/:commentId` | Borra un comentario |
| GET | `/sightings/mine` | Mis avistamientos |
| GET | `/sightings/public` | Avistamientos de la comunidad; con `lat`, `lng` y `radiusKm` solo los cercanos |
| GET | `/sightings/:id` | Un avistamiento |
| PUT | `/sightings/:id` | Crea o actualiza (idempotente) |
| DELETE | `/sightings/:id` | Borra un avistamiento |
| GET, POST | `/sightings/:id/comments` | Foro del avistamiento |
| DELETE | `/sightings/:id/comments/:commentId` | Borra un comentario |
| POST | `/uploads/sign` | Firma para subir una foto a Cloudinary |
| POST | `/ai/identify` | Identifica la especie a partir de una foto ya subida |
| POST | `/ai/identify-image` | Identifica la especie a partir de una imagen reducida |
| GET | `/admin/users` | Lista de usuarios (administrador) |
| PATCH | `/admin/users/:uid/role` | Cambia el rol (administrador) |
| PATCH | `/admin/users/:uid/status` | Bloquea o activa una cuenta (administrador) |

### Servicios externos consumidos

| Servicio | Quién lo usa | Para qué |
|---|---|---|
| Firebase Auth, Firestore y Realtime Database | Backend | Usuarios, datos y foros |
| Cloudinary | App y backend | Almacenamiento de fotos |
| Google Gemini (AI Studio) | Backend | Identificación de especies |
| iNaturalist | Backend | Taxonomía, listas, búsqueda, fotos y audios |
| Wikipedia en español (REST y MediaWiki) | Backend | Descripciones y datos de las especies |
| Wikimedia Commons | Backend | Videos con licencia abierta |
| Xeno-canto (opcional) | Backend | Grabaciones de aves |
| OpenStreetMap | App | Mosaicos del mapa |

---

## Modelo de datos

### Firestore
| Colección | Contenido |
|---|---|
| `users/{uid}` | Correo, nombre, foto, biografía, edad, compañero, intereses, onboarding completado, rol, estado, estadísticas y fechas |
| `sightings/{id}` | Dueño, autor, visibilidad, fotos, ubicación, especie, estado de conservación, identificación, notas y fechas |
| `speciesCache/{hash}` | Respuestas de las fuentes de especies con su vencimiento |
| `aiUsage` | Conteo diario de llamadas a la IA |

### Realtime Database
| Ruta | Contenido |
|---|---|
| `speciesForum/{speciesId}/{commentId}` | Autor, compañero, texto y hora del servidor |
| `sightingForum/{sightingId}/{commentId}` | Lo mismo, solo para avistamientos públicos |

### En el celular
| Almacén | Contenido |
|---|---|
| IndexedDB `sightings` | Un registro por avistamiento con su estado de sincronización |
| IndexedDB `photos` | Archivos de las fotos (completa y miniatura) |
| Preferences | Tokens de sesión, perfil, introducción vista, tutorial terminado y progreso por persona |

---

## Instalación local

Requisitos: Node.js 18 o superior y un proyecto de Firebase con Authentication, Firestore y Realtime Database activos.

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Completa en `.env` las variables de Firebase, la ruta a la credencial privada (`secrets/serviceAccountKey.json`), Cloudinary y Gemini. El servidor queda en `http://localhost:4000/api`.

Para convertir una cuenta en administrador:
```bash
npm run make-admin
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Define `VITE_API_URL` con la dirección del backend. Para generar la app Android:
```bash
npm run build
npx cap sync android
npx cap open android
```

### Zona geográfica
La app se adapta a la ubicación de cada persona. Estos valores solo se usan cuando no se conoce su ubicación:

| Qué | Dónde |
|---|---|
| Lugar por defecto de la lista de especies | `INAT_PLACE_ID` en el `.env` del backend (el valor actual corresponde a Colombia) |
| Radio de especies alrededor de la persona | `SPECIES_NEAR_RADIUS_KM` en el `.env` del backend (por defecto 100) |
| Centro y zoom del mapa por defecto | `DEFAULT_MAP_CENTER` y `DEFAULT_MAP_ZOOM` en `helpers/sightings.js` |
| Proveedor de mapa | `VITE_MAP_TILES_URL` en el `.env` del frontend |

---

## Pruebas

```bash
cd backend
npm test
```
Son 47 pruebas automáticas que cubren el cliente de Gemini, el procesamiento de imágenes, la resolución de especies, los estados de la identificación con IA y los cálculos de distancia y zona.

---

## Estado actual y próximos pasos

- **Panel de administración**: el backend ya permite listar usuarios, cambiar roles, bloquear cuentas y borrar contenido. Falta construir la pantalla de gestión, la moderación de foros y avistamientos y un sistema de reportes.
- **Recuperar contraseña**: el backend ya tiene el endpoint; falta la pantalla en la app.
- **Tiempo real directo**: conectar los foros con el SDK web de Firebase (`onValue`) para que los comentarios aparezcan al instante, en lugar de cada 15 segundos.
- **Fichas sin conexión**: guardar fichas de especies en el celular para consultarlas sin internet.
- **Zona manual**: permitir elegir una ciudad a mano para explorar otra región sin estar allí.
- **Rendimiento**: dividir el paquete de la app en partes más pequeñas.
- **Más pruebas**: ampliar las pruebas automáticas a autenticación, avistamientos y foros.

---

## Créditos y licencias de datos

- Observaciones, fotos y audios de especies: comunidad de [iNaturalist](https://www.inaturalist.org), cada uno bajo la licencia de su autor.
- Textos de especies: [Wikipedia](https://es.wikipedia.org) bajo licencia CC BY-SA.
- Videos: [Wikimedia Commons](https://commons.wikimedia.org) con licencia abierta.
- Grabaciones de aves: [Xeno-canto](https://xeno-canto.org).
- Mapas: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).
