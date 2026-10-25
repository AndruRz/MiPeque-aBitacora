# BioCali

Bitácora colaborativa de flora y fauna de Cali. Proyecto final de Desarrollo de Software para Plataformas Móviles (UAO).

> Integrantes: _(completar)_ · Prototipo (Lovable): _(enlace)_

## Estructura

```
biocali/
├── backend/        Node.js + Express + Firebase Admin
├── frontend/       Ionic + React (estructura de la rúbrica)
└── firebase/       Reglas de Firestore y Realtime Database
```

## Backend: puesta en marcha

### 1. Consola de Firebase (una sola vez)

1. **Authentication → Método de acceso:** habilitar **Correo electrónico/contraseña**.
2. **Firestore Database:** crear la base de datos si aún no existe.
3. **Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada.** Guarda el archivo como `backend/secrets/serviceAccountKey.json`. **Nunca lo subas a Git** (ya está en `.gitignore`).
4. Pega el contenido de `firebase/firestore.rules` en **Firestore → Reglas** y `firebase/database.rules.json` en **Realtime Database → Reglas**. Si dejaste el "modo de prueba", esas reglas se abren a todo el mundo y expiran a los 30 días.

### 2. Arrancar

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Prueba: `http://localhost:4000/api/health`

### 3. Crear el primer administrador

Regístrate desde la app (o con `curl`) y luego:

```bash
npm run make-admin -- tu_correo@ejemplo.com
```

## API (apartado 1: autenticación)

Todas las respuestas tienen la forma `{ ok: true, data }` o `{ ok: false, error: { code, message, details } }`.
Las rutas protegidas piden `Authorization: Bearer <idToken>`.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | público | Crea cuenta y devuelve sesión |
| POST | `/api/auth/login` | público | Inicia sesión |
| POST | `/api/auth/refresh` | público | Renueva el `idToken` con el `refreshToken` |
| POST | `/api/auth/forgot-password` | público | Envía correo de restablecimiento |
| POST | `/api/auth/logout` | usuario | Cierra la sesión (revoca tokens) |
| GET | `/api/auth/me` | usuario | Usuario de la sesión actual |
| GET | `/api/users/me` | usuario | Mi perfil |
| PATCH | `/api/users/me` | usuario | Editar nombre, bio, foto |
| GET | `/api/admin/users` | admin | Listar usuarios (`?limit=&startAfter=`) |
| PATCH | `/api/admin/users/:uid/role` | admin | Cambiar rol (`user` / `admin`) |
| PATCH | `/api/admin/users/:uid/status` | admin | Bloquear / activar (`active` / `blocked`) |

Ejemplos:

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"displayName":"Ana Pérez","email":"ana@correo.com","password":"Clave1234"}'

curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@correo.com","password":"Clave1234"}'
```

### Cómo funciona

- **Registro:** crea el usuario en Firebase Auth, le asigna el rol `user` como *custom claim*, guarda su perfil en Firestore (`users/{uid}`) y devuelve la sesión.
- **Login:** valida contraseña con Firebase Auth (API REST), revisa que la cuenta no esté bloqueada y devuelve `idToken` (dura 1 hora) + `refreshToken`.
- **Roles:** el rol viaja dentro del token, así las rutas de admin se protegen sin consultar la base de datos.
- **Logout y bloqueo:** revocan los refresh tokens; el backend verifica tokens con `checkRevoked`, así que dejan de servir de inmediato.

## Próximos apartados

`sightings` (avistamientos), `comments` (foro en tiempo real), `uploads` (Cloudinary), `ai` (Gemini), `species` (GBIF / iNaturalist). Las rutas se montan en `backend/src/routes/index.js`.
