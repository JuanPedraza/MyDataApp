# 📊 Gestor de Recibos de Servicios Públicos

Aplicación web full-stack para registrar, visualizar y analizar los recibos de servicios públicos (Luz, Agua, Gas, Internet). Cuenta con autenticación de usuarios, roles de acceso, gráficas interactivas y un sistema de alertas automático.

## 🛠️ Tecnologías Utilizadas
*   **Backend:** Python, FastAPI, SQLAlchemy, SQLite, JWT (JSON Web Tokens).
*   **Frontend:** Angular (Standalone Components), Bulma CSS, Plotly.js, TypeScript.
*   **Seguridad:** Encriptación de contraseñas con `bcrypt`, protección de rutas (Guards) y roles (`admin` / `lectura`).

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

# Crear la base de datos y el usuario administrador
python crear_admin.py

# Arrancar el servidor
uvicorn main:app --reload