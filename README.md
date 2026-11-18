# Mi Pequeña Bitácora — Prototipo

Prototipo visual de **Mi Pequeña Bitácora**, una aplicación móvil para observar, registrar y aprender sobre la flora y la fauna del entorno. Este proyecto reproduce la experiencia principal de la app existente con datos de muestra y navegación local.

## Sobre la aplicación

La app permite registrar avistamientos con fotografías, ubicación, fecha, notas y una especie asociada. Los registros pueden permanecer en el dispositivo, guardarse de forma privada o compartirse con la comunidad. También reúne fichas de especies, mapas, foros y recursos de motivación como compañeros, misiones, rachas e insignias.

La aplicación completa está diseñada para funcionar sin conexión durante la captura de avistamientos y sincronizarlos cuando vuelve la conectividad. Incluye identificación asistida por IA, fuentes de información sobre especies y controles para proteger datos personales y ubicaciones de especies vulnerables.

## Qué incluye este prototipo

El prototipo presenta las secciones principales en una interfaz móvil adaptable:

- **Inicio:** consejo del compañero, misión diaria, progreso, curiosidad natural y descubrimiento cercano.
- **Bitácora:** lista de avistamientos de ejemplo y cambio entre registros propios y comunidad.
- **Mapa:** representación visual de avistamientos y lugares cercanos.
- **Especies:** catálogo de muestra con filtros por grupo.
- **Perfil:** estadísticas y selección local de compañero.

La navegación entre secciones y algunos controles —como filtros, pestañas y selección de compañero— funcionan en el navegador. Se usan datos estáticos y estado local de React para mostrar cómo se sentiría la interacción.

## Alcance del prototipo

Este proyecto se enfoca en la presentación visual. No se conecta al backend ni a servicios externos y no implementa autenticación, sincronización, base de datos, cámara, GPS, identificación real por IA, foros reales ni mapas geográficos interactivos. Las acciones que aparecen en pantalla sirven para recorrer la interfaz con contenido de muestra; no guardan información de forma permanente.

## Tecnologías

### En este prototipo

- React 19 y TypeScript para construir la interfaz.
- Vite para el servidor de desarrollo y la compilación.
- CSS para estilos adaptables e interacciones visuales.
- Imágenes locales de los compañeros de la app.

### En la aplicación completa

La app documentada en el README principal combina Ionic React, React y Vite con Capacitor para Android. Usa IndexedDB y Capacitor Preferences para el almacenamiento local; Leaflet y OpenStreetMap para mapas; y un backend Node.js con Express. Firebase Authentication gestiona las cuentas, Firestore guarda perfiles y avistamientos, y Firebase Realtime Database almacena los foros. Cloudinary sirve para las fotografías y Google Gemini para sugerir identificaciones de especies. El catálogo integra fuentes como iNaturalist, Wikipedia, Wikimedia Commons y Xeno-canto.

## Ejecutar localmente

Se requiere Node.js y npm.

```bash
npm install
npm run dev
```

Vite mostrará en la terminal la dirección local para abrir el prototipo en el navegador.

Para generar la versión estática:

```bash
npm run build
```

## Estructura principal

```text
src/
  assets/companions/  Imágenes locales de los compañeros
  App.tsx             Secciones y navegación del prototipo
  App.css             Estilos de las pantallas
  index.css           Estilos globales y variables
```

## Relación con la app original

Este prototipo vive en la carpeta `prototipo` y en la rama Git `prototipo`. La documentación funcional y técnica de la app completa está en [`../app/README.md`](../app/README.md).
