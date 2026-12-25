# Vibi

<p align="center">
  <img src="vibi-web/public/vibi-logo.svg" alt="Vibi" width="200" />
</p>

Vibi es una aplicación ligera de Deep Work para registrar la intención de cada bloque, aparcar interrupciones y volver al trabajo con un próximo paso exacto.

## Estructura

```text
vibi-backend/
  app/
    core/       configuración y seguridad
    db/         base SQLAlchemy y sesiones
    models/     User, Project y FocusSession
    routers/    endpoints HTTP
    schemas/    contratos Pydantic
    services/   operaciones de autenticación y dominio
  alembic/      migraciones PostgreSQL
vibi-web/
  app/          Next.js App Router y estilos Tailwind
  components/   UI dividida por dominio (dashboard, auth, ui)
  hooks/        estado del espacio de trabajo y temporizador
  lib/          cliente HTTP por recurso, formato y estilos
  types/        modelos TypeScript
```

## Esquema de datos

- `users`: UUID, email único, hash de contraseña Argon2 y fecha de creación.
- `projects`: UUID, propietario, nombre, descripción, color y fechas de creación/actualización.
- `focus_sessions`: UUID, usuario/proyecto, intención, minutos planeados/reales, tiempos UTC, estado, notas de interrupción, resumen, próximo paso y enlaces de contexto. Los datos ligeros de interrupciones y enlaces usan JSONB.

Los datos se consultan siempre con el `user_id` del JWT. El dashboard es la pantalla de entrada: al abrir la web se crea o restaura automáticamente un espacio de invitado sin bloquear con login/registro. El registro/login sigue disponible como opción desde el encabezado. El token del invitado se conserva en el navegador; si se borran los datos locales, no se podrá recuperar ese espacio. Cada usuario puede tener una sesión activa a la vez. El proyecto expone un checkpoint sintetizado a partir de su última sesión cerrada.

## Puesta en marcha rápida

Requiere Docker, Python 3.11+ (con `uv`) y Node.js 20+ (con `pnpm`).

```bash
# 1) Base de datos PostgreSQL local
docker compose up -d

# 2) Backend (desde vibi-backend)
cd vibi-backend
cp .env.example .env
# Configura DATABASE_URL y establece un JWT_SECRET_KEY aleatorio antes de exponerlo.
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload

# 3) Frontend (desde vibi-web, en otra terminal)
cd vibi-web
cp .env.example .env.local
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. La API queda en `http://localhost:8000`; documentación interactiva en `/docs`.

Si usas un PostgreSQL externo (Neon, etc.), cambia `DATABASE_URL` en `vibi-backend/.env` y omite el paso de Docker. `DATABASE_URL` debe usar el driver psycopg 3, por ejemplo `postgresql+psycopg://...`. Los valores de `.env` y `.env.local` se cargan automáticamente al arrancar.

El token JWT se conserva en `localStorage` para simplificar el MVP; para producción conviene migrarlo a una cookie `HttpOnly`, configurar HTTPS y establecer `FRONTEND_ORIGINS` con el dominio exacto.

## Flujo MVP

1. Abre Vibi; el dashboard se carga directamente con un espacio de invitado. El registro/login es opcional.
2. Crea un proyecto e inicia un bloque con una intención y duración opcional.
3. Registra interrupciones sin cerrar el bloque.
4. Cierra con estado, resumen, próximo paso obligatorio y enlaces/contexto opcionales.
5. El próximo paso y el contexto quedan visibles en Reentrada rápida y en la tarjeta del proyecto.

Endpoints principales: `/api/auth/guest`, `/api/auth/register`, `/api/auth/login`, `/api/projects`, `/api/projects/{id}`, `/api/sessions`, `/api/sessions/active`, `/api/sessions/{id}/interruptions` y `/api/sessions/{id}/checkpoint`.
