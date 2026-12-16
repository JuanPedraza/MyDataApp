import json
import os
import secrets
import warnings
from pathlib import Path
from typing import Annotated, Any, List

from pydantic import BeforeValidator, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"


def parse_cors_origins(value: Any) -> Any:
    """Acepta JSON array, lista separada por comas, o vacío."""
    if value is None:
        return []
    if not isinstance(value, str):
        return value
    text = value.strip()
    if not text:
        return []
    # Si es JSON array, lo parsea
    if text.startswith("["):
        try:
            decoded = json.loads(text)
            if isinstance(decoded, list):
                return [str(item).strip() for item in decoded if str(item).strip()]
        except ValueError:
            pass
    # Si no, lo trata como lista separada por comas
    return [item.strip() for item in text.split(",") if item.strip()]


# Tipo anotado: NoDecode evita que pydantic-settings haga json.loads() antes
# de que nuestro validador pueda ejecutarse.
CorsOriginsList = Annotated[list[str], NoDecode, BeforeValidator(parse_cors_origins)]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    secret_key: str = ""
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 120
    require_secret_key: bool = False

    admin_password: str = ""
    registro_permitido: bool = True

    
    login_max_intentos: int = 5
    login_bloqueo_minutos: int = 15
    registro_max_por_hora: int = 5

    cors_origins: CorsOriginsList = ["http://localhost:4200", "http://127.0.0.1:4200"]
    db_path: str = ""


settings = Settings()

# Resolución de SECRET_KEY
if not settings.secret_key:
    if settings.require_secret_key:
        raise RuntimeError(
            "SECRET_KEY no está definida y REQUIRE_SECRET_KEY=true. "
            "Crea backend/.env con SECRET_KEY."
        )
    settings.secret_key = secrets.token_urlsafe(48)
    warnings.warn(
        "⚠️ SECRET_KEY no definida en backend/.env. Se generó una clave temporal "
        "para esta sesión (los tokens se invalidarán al reiniciar). "
        "Para uso estable, crea backend/.env con SECRET_KEY. "
        "Para modo estricto, define REQUIRE_SECRET_KEY=true.",
        RuntimeWarning,
    )


def cors_origins() -> List[str]:
    return settings.cors_origins


def registro_permitido() -> bool:
    return settings.registro_permitido


def admin_password() -> str:
    return settings.admin_password


def db_path() -> str:
    if settings.db_path:
        return settings.db_path
    return str(BASE_DIR / "instance" / "recibos.db")