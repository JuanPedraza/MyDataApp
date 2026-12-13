# 📊 Gestor de Recibos de Servicios Públicos

Aplicación web full-stack para registrar, visualizar y analizar los recibos de servicios públicos (Luz, Agua, Gas, Internet). Cuenta con autenticación de usuarios, roles de acceso, gráficas interactivas y un sistema de alertas automático.

## 🛠️ Tecnologías Utilizadas
*   **Backend:** Python, FastAPI, SQLAlchemy, SQLite, JWT (PyJWT), pydantic-settings.
*   **Frontend:** Angular (Standalone Components), Bulma CSS, Plotly.js, TypeScript.
*   **Seguridad:** Contraseñas con `bcrypt`, protección de rutas (Guards) y roles (`admin` / `lectura`), tokens firmados con `SECRET_KEY`, validaciones estrictas en la API y límite de intentos de login.

## 🚀 Requisitos Previos
*   Python 3.10 o superior.
*   Node.js (v18 o superior) y Angular CLI.
*   (Opcional) Git para el control de versiones.

## ⚙️ Instalación y Ejecución Local

### 1. Backend (FastAPI)
Abre una terminal y ubícate en la carpeta `backend`:
```bash
cd backend

# Crear y activar el entorno virtual
python3 -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno (ver sección Variables de entorno)
copy .env.example .env    # En Linux/Mac: cp .env.example .env

# Crear la base de datos y el usuario administrador
# Pedirá la contraseña por consola, o usa: ADMIN_PASSWORD=tuclave python crear_admin.py
python crear_admin.py

# Arrancar el servidor
uvicorn main:app --reload
```

La API queda disponible en `http://127.0.0.1:8000` y su documentación interactiva en `/docs`.

### 2. Frontend (Angular)
En otra terminal, ubícate en la carpeta `frontend`:
```bash
cd frontend

# Instalar dependencias
npm install

# Arrancar el servidor de desarrollo
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

### 3. Arranque rápido (opcional)
En la raíz del proyecto hay dos scripts que levantan backend y frontend a la vez:
```bash
# Linux / Mac
./start_dev.sh

# Windows (doble clic o desde cmd)
start_dev.bat
```

## 🔐 Variables de entorno (backend/.env)
Copia `backend/.env.example` a `backend/.env` y ajusta los valores:

| Variable | Por defecto | Descripción |
|---|---|---|
| `SECRET_KEY` | *(vacía: clave temporal)* | Clave de firma de los JWT. **Defínela siempre.** Genera una con `python -c "import secrets; print(secrets.token_hex(32))"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Minutos de validez del token (1440 = 24 h) |
| `CORS_ORIGINS` | `http://localhost:4200,http://127.0.0.1:4200` | Orígenes del frontend permitidos, separados por coma |
| `REGISTRO_PERMITIDO` | `true` | `false` deshabilita el auto-registro (solo el admin crea usuarios) |
| `LOGIN_MAX_INTENTOS` | `5` | Intentos fallidos por usuario+IP antes de bloquear |
| `LOGIN_BLOQUEO_MINUTOS` | `15` | Duración del bloqueo tras agotar los intentos |
| `REGISTRO_MAX_POR_HORA` | `10` | Máximo de cuentas creadas por IP cada hora |
| `ADMIN_PASSWORD` | *(vacía: se pide por consola)* | Contraseña del admin para `crear_admin.py` |
| `DB_PATH` | `backend/instance/recibos.db` | Ruta alternativa al archivo SQLite |

> Si `SECRET_KEY` está vacía, la app genera una temporal al arrancar: los tokens se invalidan en cada reinicio y verás una advertencia en consola. Es seguro para pruebas, pero define una clave estable para el día a día.

## 🔒 Notas de seguridad
*   Las contraseñas se almacenan con `bcrypt` (mínimo 8 caracteres, máximo 72 por límite del algoritmo).
*   El login bloquea temporalmente un usuario+IP tras 5 intentos fallidos (15 minutos por defecto). El bloqueo es en memoria: se reinicia al reiniciar el servidor; es adecuado para uso local/familiar, no para exposición pública en internet.
*   El registro público crea cuentas con rol `lectura` (mínimo privilegio). Para uso estrictamente personal, define `REGISTRO_PERMITIDO=false`.
*   Los tokens viven en `localStorage`: aceptable en un equipo personal de confianza; si algún día expones la app en internet, evalúa cookies `HttpOnly` + refresh tokens.
*   El rol `lectura` puede consultar recibos, gráficas y alertas; solo el rol `admin` puede crear, editar y borrar.

## 🧭 Estructura del proyecto
```
MyDataApp/
├── backend/
│   ├── config.py            # Variables de entorno (pydantic-settings)
│   ├── main.py              # App FastAPI, CORS y arranque
│   ├── database.py          # Motor SQLAlchemy + ruta de la BD
│   ├── models.py            # Tablas: Recibo, Usuario, Alerta
│   ├── schemas.py           # Validaciones de entrada/salida (Pydantic)
│   ├── auth.py              # bcrypt + firma de JWT (PyJWT)
│   ├── deps.py              # get_db, get_current_user, get_current_admin
│   ├── limitador.py         # Límite de intentos (anti fuerza bruta)
│   ├── crear_admin.py       # Crea el usuario admin inicial
│   └── routers/             # auth.py, recibos.py, alertas.py
└── frontend/
    └── src/app/
        ├── pages/           # login, registro, dashboard, historial, nuevo/editar recibo
        ├── services/        # auth, recibos, alertas, guard e interceptor
        └── utils/           # manejo legible de errores del API
```

## ✅ Flujo de uso
1.  Arranca backend y frontend (secciones 1 y 2).
2.  Entra con el usuario `admin` (creado por `crear_admin.py`) o regístrate con rol `lectura`.
3.  Registra recibos desde "Nuevo recibo": el sistema calcula el valor unitario y genera alertas cuando el valor total cambia respecto al mes anterior.
4.  Consulta gráficas y alertas en el Dashboard y el histórico filtrable en Historial.
