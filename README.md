# 📊 Gestor de Recibos de Servicios Públicos

Aplicación web full-stack diseñada para registrar, visualizar y analizar los recibos de servicios públicos (Luz, Agua, Gas, Internet). El proyecto está dividido en dos grandes bloques: un **Backend** robusto en Python (FastAPI) y un **Frontend** moderno en TypeScript (Angular).

## 🏗️ Arquitectura del Proyecto

El repositorio está estructurado de la siguiente manera:

*   📂 **`/backend`**: API RESTful construida con FastAPI, SQLAlchemy y SQLite. Maneja la autenticación (JWT), la lógica de negocio, el cálculo de alertas automáticas y la base de datos.
*   📂 **`/frontend`**: Interfaz de usuario SPA (Single Page Application) construida con Angular y Bulma CSS. Consume la API del backend y renderiza las gráficas interactivas usando Plotly.js.

---

## 🛠️ Tecnologías Utilizadas

### Backend
*   **Lenguaje:** Python 3
*   **Framework:** FastAPI
*   **Base de Datos:** SQLite + SQLAlchemy (ORM)
*   **Seguridad:** JWT (JSON Web Tokens) y encriptación de contraseñas con `bcrypt`.

### Frontend
*   **Framework:** Angular (Standalone Components)
*   **Lenguaje:** TypeScript
*   **Estilos:** Bulma CSS (Modo oscuro personalizado)
*   **Gráficas:** Plotly.js (interactivas y responsivas)

---

## ⚙️ Requisitos Previos

Asegúrate de tener instalado en tu sistema:
*   [Python 3.10+](https://www.python.org/downloads/)
*   [Node.js 18+](https://nodejs.org/) y [Angular CLI](https://angular.io/cli)

---

## 🚀 Instalación y Ejecución Local

El proyecto requiere que tanto el backend como el frontend estén corriendo simultáneamente. Sigue estos pasos en dos terminales diferentes.

### 1. Levantar el Backend (Terminal 1)

```bash
# Entrar a la carpeta del backend
cd backend

# Crear y activar el entorno virtual
python3 -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar las dependencias
pip install -r requirements.txt

# Inicializar la base de datos y crear el usuario admin
python crear_admin.py

# Arrancar el servidor de desarrollo
uvicorn main:app --reload