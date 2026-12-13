"""
Limitador de intentos en memoria (anti fuerza bruta).

Es suficiente para una aplicación personal/familiar que corre en local.
Limitaciones conocidas (documentadas en el README):
  * El contador se reinicia al reiniciar el servidor.
  * Es por proceso: si despliegas varias instancias, cada una cuenta aparte.
"""
import time
from threading import Lock

from config import settings


class LimitadorIntentos:
    """Bloquea una clave tras N fallos durante M minutos."""

    def __init__(self):
        self._fallos: dict[str, list[float]] = {}
        self._bloqueado_hasta: dict[str, float] = {}
        self._lock = Lock()

    def segundos_de_bloqueo(self, clave: str) -> int:
        """Devuelve los segundos restantes de bloqueo (0 si no está bloqueado)."""
        with self._lock:
            hasta = self._bloqueado_hasta.get(clave, 0)
            restante = int(hasta - time.time())
            return max(restante, 0)

    def registrar_fallo(self, clave: str) -> None:
        with self._lock:
            ahora = time.time()
            intentos = settings.login_max_intentos
            ventana = 60.0
            reciente = [t for t in self._fallos.get(clave, []) if ahora - t < ventana]
            reciente.append(ahora)
            self._fallos[clave] = reciente
            if len(reciente) >= intentos:
                self._bloqueado_hasta[clave] = ahora + settings.login_bloqueo_minutos * 60
                self._fallos[clave] = []

    def limpiar(self, clave: str) -> None:
        with self._lock:
            self._fallos.pop(clave, None)
            self._bloqueado_hasta.pop(clave, None)


class LimitadorVentana:
    """Permite como máximo N acciones por ventana de tiempo (por clave)."""

    def __init__(self, max_acciones: int, ventana_segundos: float):
        self.max_acciones = max_acciones
        self.ventana = ventana_segundos
        self._marcas: dict[str, list[float]] = {}
        self._lock = Lock()

    def permitir(self, clave: str) -> bool:
        with self._lock:
            ahora = time.time()
            recientes = [t for t in self._marcas.get(clave, []) if ahora - t < self.ventana]
            if len(recientes) >= self.max_acciones:
                self._marcas[clave] = recientes
                return False
            recientes.append(ahora)
            self._marcas[clave] = recientes
            return True


# Login: N fallos por usuario+IP => bloqueo temporal
limitador_login = LimitadorIntentos()

# Registro: máximo de cuentas creadas por IP cada hora
limitador_registro = LimitadorVentana(settings.registro_max_por_hora, 3600)
