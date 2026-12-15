# 📊 Gestor de Recibos de Servicios Públicos

Aplicación web full-stack diseñada para registrar, visualizar y analizar los recibos de servicios públicos (Luz, Agua, Gas, Internet). El proyecto está dividido en dos grandes bloques: un **Backend** en Python (FastAPI) y un **Frontend** en TypeScript (Angular).

## 🏗️ Arquitectura del Proyecto

*   📂 **`/backend`**: API RESTful con FastAPI, SQLAlchemy y SQLite. Maneja autenticación JWT, lógica de negocio, alertas automáticas, endpoint de estadísticas optimizado y la base de datos.
*   📂 **`/frontend`**: SPA con Angular y Bulma CSS. Consume la API y renderiza gráficas interactivas con Plotly.js.

---

## 🛠️ Tecnologías Utilizadas

| Capa | Tecnologías |
|---|---|
| **Backend** | Python 3, FastAPI, SQLAlchemy, SQLite, `pyjwt`, `bcrypt` |
| **Frontend** | Angular (Standalone Components), TypeScript, Bulma CSS (modo oscuro), Plotly.js |

---

## ⚙️ Requisitos Previos

*   [Python 3.10+](https://www.python.org/downloads/)
*   [Node.js 18+](https://nodejs.org/) y [Angular CLI](https://angular.io/cli)

---

## 🚀 Instalación y Ejecución Local (Backend + Frontend)

El proyecto requiere que ambos servidores corran simultáneamente. Sigue estos pasos desde la raíz del repositorio:

```bash
# 1. Levantar el Backend (en una terminal)
cd backend
python3 -m venv venv
source venv/bin/activate        # En Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Edita el .env con tu SECRET_KEY
python crear_admin.py           # Crea el usuario admin (pide contraseña)
uvicorn main:app --reload       # API en http://127.0.0.1:8000

# 2. Levantar el Frontend (en otra terminal, desde la raíz)
cd frontend
npm install
ng serve                        # App en http://localhost:4200