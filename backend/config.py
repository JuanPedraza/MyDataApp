"""
Configuración central de la aplicación.

Lee las variables de entorno desde el sistema y/o desde un archivo .env
ubicado en la carpeta backend/ (ver .env.example para la lista completa).

Nunca coloques valores reales de SECRET_KEY dentro del código fuente.
"""
import secrets

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # --- Seguridad ---
    # Clave con la que se firman los JWT. Si se deja vacía se genera una
    # temporal al arrancar (los tokens se invalidan en cada reinicio y se
    # muestra una advertencia). Define SECRET_KEY en tu .env para producción.
    secret_key: str = ""
    # Expiración del token de acceso en minutos (1440 = 24 horas)
    access_token_expire_minutes: int = 1440

    # Orígenes del frontend permitidos por CORS, separados por coma
    cors_origins: str = "http://localhost:4200,http://127.0.0.1:4200"

    # Permitir auto-registro desde la pantalla de registro (true/false).
    # En false, el endpoint /api/auth/registro responde 403.
    registro_permitido: bool = True

    # --- Limitación de intentos (anti fuerza bruta) ---
    login_max_intentos: int = 5          # fallos permitidos por usuario+IP
    login_bloqueo_minutos: int = 15      # bloqueo tras agotar los intentos
    registro_max_por_hora: int = 10      # registros máximos por IP y hora

    # --- Script crear_admin.py ---
    # Si se define, crear_admin.py no pregunta la contraseña por consola.
    admin_password: str = ""

    # --- Base de datos ---
    # Ruta alternativa al archivo SQLite. Vacío = backend/instance/recibos.db
    db_path: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

if not settings.secret_key:
    settings.secret_key = secrets.token_hex(32)
    print(
        "\n" + "=" * 70
        + "\n[ADVERTENCIA] No has definido SECRET_KEY en el archivo backend/.env\n"
        + "Se generará una clave temporal: los tokens se invalidarán en cada\n"
        + "reinicio del servidor. Genera una clave estable y pégala en .env:\n"
        + "    python -c \"import secrets; print(secrets.token_hex(32))\"\n"
        + "=" * 70 + "\n"
    )


def cors_origins() -> list[str]:
    """Convierte la cadena de CORS_ORIGINS en una lista limpia."""
    return [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
