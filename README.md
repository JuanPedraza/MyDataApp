# 📊 Gestor de Recibos de Servicios Públicos

Aplicación web full-stack para registrar, visualizar y analizar recibos de servicios públicos (Luz, Agua, Gas, Internet). El proyecto está dividido en dos bloques: un **Backend** en Python (FastAPI) y un **Frontend** en TypeScript (Angular).

## 🏗️ Arquitectura

*   📂 **`/backend`**: API RESTful con FastAPI, SQLAlchemy y SQLite. Autenticación JWT (PyJWT) con `bcrypt`. Roles `admin` (escritura) y `lectura` (solo lectura). Limitador anti fuerza bruta en memoria. Endpoint de estadísticas optimizado (`/api/estadisticas/dashboard`).
*   📂 **`/frontend`**: SPA con Angular (componentes standalone), Bulma CSS (modo oscuro) y Plotly.js. Interceptor HTTP, guards de sesión (`authGuard`) y de rol (`adminGuard`), toasts y spinners.

---

## 🛠️ Tecnologías

| Capa | Tecnologías |
|---|---|
| **Backend** | Python 3, FastAPI, SQLAlchemy, SQLite, PyJWT, bcrypt, pydantic-settings |
| **Frontend** | Angular, TypeScript, Bulma CSS, Plotly.js |

---

## ⚙️ Requisitos Previos

*   [Python 3.10+](https://www.python.org/downloads/)
*   [Node.js 18+](https://nodejs.org/) y [Angular CLI](https://angular.io/cli)

---

## 🚀 Instalación y Ejecución Local

```bash
# 1. Backend (Terminal 1)
cd backend
python3 -m venv venv
source venv/bin/activate        # En Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Edita .env con tus valores
python crear_admin.py           # Crea admin (pide contraseña o lee ADMIN_PASSWORD)
uvicorn main:app --reload       # API en http://127.0.0.1:8000

# 2. Frontend (Terminal 2)
cd frontend
npm install
ng serve                        # App en http://localhost:4200
```

*Documentación interactiva de la API (Swagger UI): `http://127.0.0.1:8000/docs`*

---

## 🔐 Variables de Entorno (backend/.env)

Copia `.env.example` a `.env` y ajusta lo que necesites. El código solo lee estas variables:

| Variable | Descripción | Default |
|---|---|---|
| `SECRET_KEY` | Clave para firmar tokens JWT | (temporal aleatoria, con advertencia) |
| `ALGORITHM` | Algoritmo JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración del token | `120` |
| `REQUIRE_SECRET_KEY` | Si `true`, falla al arrancar sin `SECRET_KEY` | `false` |
| `ADMIN_PASSWORD` | Contraseña del admin inicial (si no, se pide por consola) | *(vacío)* |
| `REGISTRO_PERMITIDO` | `false` bloquea el registro público | `true` |
| `CORS_ORIGINS` | Orígenes permitidos (JSON o lista separada por comas) | `["http://localhost:4200","http://127.0.0.1:4200"]` |
| `DB_PATH` | Ruta personalizada de la BD SQLite | `backend/instance/recibos.db` |
| `LOGIN_MAX_INTENTOS` | Fallos antes de bloqueo temporal | `5` |
| `LOGIN_BLOQUEO_MINUTOS` | Minutos de bloqueo | `15` |
| `REGISTRO_MAX_POR_HORA` | Cuentas por IP/hora | `5` |

---

## 🔐 Acceso Inicial

`crear_admin.py` crea el usuario `admin`. Pide la contraseña por consola (mínimo 8 caracteres) o la toma de `ADMIN_PASSWORD` si está definida. Los usuarios registrados desde la web tendrán rol `lectura`.

---

## 📌 Características Principales

*   **Dashboard Interactivo:** KPIs, barras apiladas y líneas. Todo el procesamiento se hace en `/api/estadisticas/dashboard` (escala a miles de recibos).
*   **Sistema de Alertas:** Notificaciones automáticas cuando un recibo varía respecto al anterior del mismo servicio; se recalculan al crear, editar o borrar.
*   **Control de Roles:** `adminGuard` en rutas de escritura; backend devuelve 403 para `lectura`.
*   **Seguridad:** JWT con PyJWT, `SECRET_KEY` en `.env` (sin fallback hardcodeado en modo estricto), contraseñas con bcrypt, validación estricta con Pydantic (`Literal` para servicio, regex para `periodo`, `ge=0` en montos/consumo, `max_length` en notas), interceptor Angular que redirige al login en 401, limitador de intentos en login/registro.
*   **Diseño Responsive:** Bulma CSS con paleta personalizada, toasts globales y spinners.

---

## 🧪 Tests

El proyecto no tiene suite de tests activa. `backend/test_smoke.py.example` es un script antiguo neutralizado (renombrado para que no se ejecute por accidente contra la BD real). Los tests formales están diferidos; cuando se retomen, se reactivará ese script y se añadirán casos de validación y seguridad.

---

*Creado por [Juan Pedraza](https://github.com/JuanPedraza) con la ayuda de una ballenita azul 🐋*