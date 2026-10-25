# BioCali · Frontend (Ionic + React)

Carpeta preparada con la estructura que pide la rúbrica. Se llena a medida que avancemos por apartados.

```
src/
├── helpers/            funciones generales (formatos, validaciones, etc.)
├── context/            AuthContext, etc.
├── hooks/              useCamera, useGeolocation, useNetwork, ...
├── routes/             AppRoutes, UserRoutes, AdminRoutes
├── services/           cliente HTTP al backend, Firebase web, Dexie
├── theme/              variables y estilos globales (scss)
├── assets/
├── pages/
│   ├── Index/          Index.jsx + Index.module.scss
│   ├── Login/  Register/  Home/  Map/
│   ├── NewSighting/  SightingDetail/  Explore/
│   └── Profile/  Admin/
└── components/
    ├── Index/          CardItem.jsx + CardItem.module.scss
    └── Shared/         Menu.jsx + Menu.module.scss
```

Cada página y componente lleva su carpeta con `Nombre.jsx` y `Nombre.module.scss`.

Para crear el proyecto Ionic en esta carpeta cuando toque:

```bash
npm i -g @ionic/cli
ionic start biocali blank --type=react --capacitor
```

Copia `.env.example` a `.env` antes de arrancar.
