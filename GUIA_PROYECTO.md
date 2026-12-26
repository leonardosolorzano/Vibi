# Guía del proyecto Vibi

Esta guía explica Vibi de lo más simple a lo más técnico. La idea es que puedas leer el código con contexto: **qué hace**, **dónde está** y **por qué se decidió así**.

## 1. Qué es Vibi (versión fácil)

Vibi es una app web para **trabajo profundo** (deep work).

Problema que ataca:
- cuando vuelves a un proyecto, pierdes tiempo recordando “¿en qué iba?”.

Solución de Vibi:
- eliges un **proyecto**;
- defines una **intención** (qué vas a hacer en este bloque);
- inicias un **bloque de foco**;
- si te interrumpen, lo registras rápido;
- al cerrar, guardas un **checkpoint** con resumen y **próximo paso exacto**.

La próxima vez, la tarjeta “Reentrada rápida” te muestra ese próximo paso para retomar sin empezar desde cero.

---

## 2. Cómo correr el proyecto

### Requisitos
- Docker (para Postgres)
- Python + `uv` (backend)
- Node + `pnpm` (frontend)

### Comandos

```bash
# 1) Base de datos
docker compose up -d

# 2) Backend (FastAPI)
cd vibi-backend
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 3) Frontend (Next.js)
cd vibi-web
pnpm dev --port 3000
```

URLs:
- App: `http://localhost:3000`
- API: `http://localhost:8000/api`
- Health check: `http://localhost:8000/api/health`

> Nota: hoy solo la DB está en Docker (`docker-compose.yml` define `db`). Backend y web se corren localmente.

---

## 3. Mapa rápido del repositorio

```text
Vibi/
├── docker-compose.yml          # Postgres local
├── README.md                   # resumen corto
├── vibi-backend/               # API (FastAPI + SQLAlchemy + Alembic)
│   ├── app/
│   │   ├── main.py             # crea la app y monta routers
│   │   ├── core/               # config, seguridad JWT, rate limit
│   │   ├── db/                 # engine/sesión SQLAlchemy
│   │   ├── models/             # tablas (User, Project, FocusSession)
│   │   ├── schemas/            # validación/serialización (Pydantic)
│   │   ├── services/           # lógica de negocio
│   │   └── routers/            # endpoints HTTP
│   ├── alembic/                # migraciones
│   └── tests/                  # tests de schemas/auth/rate limit
└── vibi-web/                   # UI (Next.js + React + Tailwind)
    ├── app/                    # layout/page global
    ├── components/             # pantalla y piezas de UI
    ├── hooks/                  # estado de la app (useWorkspace)
    ├── lib/                    # cliente API, estilos, utilidades
    └── types/                  # tipos TypeScript compartidos
```

Regla mental:
- **models** = cómo se guarda en DB.
- **schemas** = qué datos acepta/devuelve la API.
- **services** = reglas del negocio.
- **routers** = HTTP (recibe request, llama service, devuelve response).
- **hooks/components (web)** = estado y UI.

---

## 4. Conceptos clave (y por qué)

### 4.1 Proyecto
Es el contenedor del trabajo (ej. “Vibi”, “tesis”, “cliente X”).

Campos importantes (`Project`): `name`, `description`, `color`.

**Por qué:** el foco necesita contexto. El color y el nombre ayudan a reconocer rápido el proyecto.

### 4.2 Bloque de foco (Focus Session)
Una sesión representa un bloque de trabajo real.

Campos importantes (`FocusSession`):
- `intention`: qué intentas lograr.
- `planned_minutes`: duración objetivo (opcional).
- `started_at` / `ended_at`.
- `status`: `active`, `completed`, `partial`, `blocked`.
- `interruption_notes`: notas rápidas de distracciones.
- `summary`, `next_step`, `context_links`: el checkpoint.

**Por qué:** separar “intención” de “resultado” permite medir avance real y cerrar con claridad.

### 4.3 Checkpoint (próximo paso)
Al cerrar un bloque se guarda:
- qué avanzaste (`summary`),
- cuál es el siguiente paso exacto (`next_step`),
- enlaces/contexto (`context_links`),
- estado (`completed/partial/blocked`).

**Por qué:** reduce la fricción de reentrada. El “próximo paso” debe ser concreto y accionable.

### 4.4 Invitado vs cuenta
La API permite usar Vibi como invitado (`POST /api/auth/guest`) o con email/password.

**Por qué:** deja probar el producto sin registro, pero mantiene el mismo modelo de datos (todo pertenece a un `user_id`).

### 4.5 `last_status` y `last_session_id`
Cuando el backend lista proyectos, adjunta datos del último checkpoint:
- `last_next_step`, `last_summary`, `last_context_links`, `last_session_at`, `last_status`, `last_session_id`.

**Por qué:**
- la UI muestra el estado del proyecto (punto azul/ámbar/rojo) sin pedir otra consulta;
- `last_session_id` permite editar el último checkpoint desde la UI.

---

## 5. Backend: cómo está armado

### 5.1 Entrada de la app
Archivo: `vibi-backend/app/main.py`

```py
app = FastAPI(title="Vibi API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=FRONTEND_ORIGINS, ...)
app.include_router(auth.router, prefix="/api")
app.include_router(projects.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
```

Qué hace:
- crea la app FastAPI;
- habilita CORS para que el frontend (`localhost:3000`) pueda llamar la API;
- monta rutas bajo `/api`.

### 5.2 Configuración y seguridad
- `app/core/config.py`: lee variables de entorno (`DATABASE_URL`, `JWT_SECRET_KEY`, CORS, rate limits).
- `app/core/security.py`: hash de contraseña y JWT.
- `app/core/rate_limit.py`: límite simple en memoria para auth (evita abuso básico).

Concepto importante: **JWT Bearer token**.
- al login/registro/guest, la API devuelve `access_token`;
- el frontend lo envía en `Authorization: Bearer <token>`;
- `app/routers/dependencies.py` decodifica el token y carga el usuario actual (`CurrentUser`).

### 5.3 Base de datos y modelos
`app/db/base.py` y `app/db/session.py` configuran SQLAlchemy.

Modelos:
- `app/models/user.py`: usuario (`email`, `password_hash`).
- `app/models/project.py`: proyecto (pertenece a un usuario).
- `app/models/focus_session.py`: sesión de foco (pertenece a usuario y proyecto).

Detalle importante en `FocusSession`:

```py
Index(
    "uq_focus_sessions_one_active_per_user",
    "user_id",
    unique=True,
    postgresql_where=text("status = 'active'"),
)
```

**Por qué:** garantiza a nivel DB que un usuario solo tenga **una sesión activa a la vez** (la regla no depende solo del frontend).

También hay `ondelete="CASCADE"`: si se borra un proyecto/usuario, se limpian sus registros relacionados.

### 5.4 Schemas (validación)
En `app/schemas/` se define lo que entra/sale.

Ejemplos:
- `ProjectCreate` / `ProjectUpdate` / `ProjectRead`.
- `FocusSessionCreate`, `InterruptionCreate`, `CheckpointCreate`, `CheckpointUpdate`.

Líneas/conceptos importantes:
- `Field(min_length=..., max_length=...)`: límites básicos.
- validadores `@field_validator` que hacen `strip()` y rechazan texto vacío.

**Por qué:** evita datos basura (“   ”) y mantiene reglas consistentes.

### 5.5 Servicios (reglas de negocio)
La lógica vive en `app/services/`.

`projects.py`:
- `list_projects`, `get_project`
- `latest_checkpoint(db, project_id)`: busca la última sesión cerrada (`ended_at` no nulo).
- `update_project`: actualiza nombre/descr/color.
- `delete_project`: elimina el proyecto.

`sessions.py`:
- `start_session`: verifica que el proyecto exista y que no haya otra sesión activa; crea la sesión.
- `add_interruption`: agrega una nota a `interruption_notes`.
- `complete_session`: cierra sesión, calcula `actual_minutes`, guarda checkpoint.
- `cancel_active_session`: descarta (borra) una sesión activa sin crear checkpoint.
- `update_checkpoint`: edita resumen/próximo paso/enlaces de una sesión cerrada.

Manejo de carrera (importante):

```py
try:
    db.commit()
except IntegrityError:
    db.rollback()
    ...
```

**Por qué:** si dos requests intentan iniciar sesión activa al mismo tiempo, la DB (índice único) lo bloquea; el servicio lo traduce a un error claro.

### 5.6 Routers (endpoints HTTP)
- `auth.py`: `/auth/register`, `/auth/login`, `/auth/guest`, `/auth/me`.
- `projects.py`: CRUD de proyectos.
- `sessions.py`: sesión activa, iniciar, interrupción, checkpoint, editar checkpoint, descartar.

Patrón típico:
1. recibir payload validado (schema),
2. obtener `user` por token (`CurrentUser`),
3. llamar al service,
4. convertir errores de dominio a HTTP (`404`, `409`).

Ejemplo de decisión:
- conflicto de “ya hay sesión activa” => `409 Conflict`.
- recurso no encontrado => `404`.

---

## 6. Frontend: cómo está armado

### 6.1 Tipos y cliente API
`vibi-web/types/vibi.ts` define los tipos que reflejan la API (`Project`, `FocusSession`, inputs).

`vibi-web/lib/api/client.ts`:
- construye la URL base (`NEXT_PUBLIC_API_URL` o `http://localhost:8000/api`);
- agrega JSON + token Bearer;
- parsea errores (`ApiError`) desde `detail`;
- devuelve `undefined` en `204`.

`lib/api/projects.ts` y `lib/api/sessions.ts` son funciones pequeñas por endpoint (fáciles de testear/leer).

### 6.2 El cerebro de la UI: `useWorkspace`
Archivo: `vibi-web/hooks/use-workspace.ts`.

Guarda estado global de la pantalla:
- `token`, `user`, `projects`, `selectedProjectId`, `activeSession`, `busy`, `error`.

Responsabilidades:
- cargar sesión guardada (`localStorage`) y refrescar datos (`bootstrap`);
- login/registro/guest/logout;
- CRUD de proyectos;
- iniciar sesión, agregar interrupción, guardar checkpoint;
- descartar sesión activa;
- editar último checkpoint.

Detalles útiles:
- `withSession(...)`: evita repetir lógica de “necesito token / manejar loading / manejar error”.
- Cuando el backend responde `401`, limpia la sesión local (token inválido/expirado).
- Tras guardar/editar checkpoint, recarga proyectos para refrescar la “Reentrada rápida”.

### 6.3 Componentes principales
`components/dashboard/vibi-dashboard.tsx` orquesta la pantalla:
- si hay sesión activa => muestra `ActiveSessionCard` (modo foco pantalla completa);
- si no => muestra header, crear bloque, grilla de proyectos y reentrada rápida.

Componentes clave:
- `new-session-card.tsx`: elige proyecto, escribe intención, define duración (25/45/60/libre) y empieza.
- `active-session-card.tsx`: temporizador, registrar interrupción, guardar checkpoint, descartar bloque (con confirmación).
- `projects-grid.tsx`: tarjetas de proyectos, estado por color, “Retomar”, editar proyecto.
- `project-dialog.tsx`: modal para crear/editar/eliminar proyecto (paleta + color personalizado).
- `quick-reentry-card.tsx`: muestra próximo paso/último avance; botón “Usar como intención” y “Editar” checkpoint.
- `checkpoint-dialog.tsx`: edita el último checkpoint.
- `theme-toggle.tsx` + `app/layout.tsx`: tema claro/oscuro/sistema (persistido en `localStorage`, aplicado antes de hidratar para evitar “flash”).

### 6.4 Utilidades de UI
- `lib/styles.ts`: clases compartidas (inputs, botones, cards) para consistencia.
- `lib/colors.ts`: paleta de colores de proyecto + contraste legible.
- `lib/format.ts`: fechas relativas (“hace 2 h”) y fecha exacta en tooltip.
- `components/ui/vibi-logo.tsx`: logo SVG en React (usa `currentColor`, se adapta al tema).

---

## 7. Flujo real de punta a punta (ejemplo)

1. Usuario entra a la web → `useWorkspace` intenta recuperar token de `localStorage`.
2. Si no hay token, puede crear sesión invitada (`/auth/guest`).
3. Crea un proyecto (`POST /projects`).
4. Escribe intención y pulsa “Empezar bloque” (`POST /sessions`).
5. Durante el bloque registra interrupciones (`POST /sessions/{id}/interruptions`).
6. Cierra con checkpoint (`POST /sessions/{id}/checkpoint`).
7. Backend guarda estado/resumen/próximo paso y marca `ended_at`.
8. Frontend recarga proyectos; `ProjectRead` trae `last_next_step` y `last_status`.
9. “Reentrada rápida” muestra el próximo paso; “Usar como intención” lo copia al formulario.
10. Si hace falta, puede editar ese checkpoint (`PATCH /sessions/{id}/checkpoint`) o el proyecto.

---

## 8. Decisiones de diseño (por qué así)

- **Una sola sesión activa por usuario**: evita ambigüedad; el foco es una cosa a la vez.
- **Checkpoint obligatorio al cerrar**: fuerza claridad sobre “qué sigue”.
- **Guest auth**: baja fricción para probar.
- **Estado derivado del último checkpoint**: la UI muestra progreso sin modelo extra.
- **Edición de checkpoint/proyecto y descarte de bloque**: corrige errores humanos sin romper el historial útil.
- **Confirmación antes de borrar/descartar**: acciones destructivas con fricción mínima pero segura.
- **Colores + tema oscuro**: identidad calma y legible; accesible con contraste.
- **CSS variables + Tailwind**: tema consistente y fácil de ajustar.

---

## 9. Cosas importantes a mirar en el código

Backend:
- `vibi-backend/app/main.py` → montaje de la app.
- `vibi-backend/app/models/focus_session.py` → índice único de sesión activa.
- `vibi-backend/app/services/focus_sessions.py` → reglas de inicio/cierre/cancelación/edición.
- `vibi-backend/app/services/projects.py` → `latest_checkpoint` + update/delete.
- `vibi-backend/app/routers/projects.py` → cómo se arma `ProjectRead` con datos del último checkpoint.
- `vibi-backend/app/routers/dependencies.py` → auth por Bearer token.

Frontend:
- `vibi-web/hooks/use-workspace.ts` → estado y acciones.
- `vibi-web/lib/api/client.ts` → manejo de requests/errores.
- `vibi-web/components/dashboard/vibi-dashboard.tsx` → composición de la pantalla.
- `vibi-web/components/dashboard/active-session-card.tsx` → foco + checkpoint.
- `vibi-web/components/dashboard/projects-grid.tsx` → estado visual de proyectos.
- `vibi-web/types/vibi.ts` → contrato de datos con la API.

---

## 10. Cómo verificar rápido

```bash
# Frontend
cd vibi-web
pnpm typecheck
pnpm build

# Backend
cd ../vibi-backend
uv run pytest -q
```

---

## 11. Próximos pasos naturales (si sigues desarrollando)

- Historial de sesiones por proyecto (no solo el último checkpoint).
- “Archivar” proyecto en vez de borrado definitivo.
- Dockerizar backend y web (hoy solo DB está en Docker).
- Tests de integración API end-to-end (happy path + conflictos 409/404).
- Migrar tokens a cookie httpOnly si se busca endurecer seguridad en navegador.

Si vas a leer el código por primera vez, este orden funciona bien:
1) `README.md` → 2) `app/main.py` → 3) modelos/schemas → 4) services → 5) routers → 6) `types/vibi.ts` → 7) `use-workspace.ts` → 8) componentes del dashboard.
