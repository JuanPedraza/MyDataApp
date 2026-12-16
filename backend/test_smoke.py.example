"""Smoke test del backend MyDataApp tras las mejoras de seguridad.

Cubre: health, crear_admin, login, roles, validaciones Pydantic (422),
límite de intentos (429), registro configurable y recálculo de alertas
al crear/editar/borrar recibos.

Se ejecuta contra una BD temporal aislada (DB_PATH en /tmp).
"""
import os
import sys
import tempfile

os.environ["DB_PATH"] = os.path.join(tempfile.mkdtemp(), "recibos_test.db")
os.environ["SECRET_KEY"] = "clave-de-prueba-smoke-test-0123456789abcdef"
os.environ["ADMIN_PASSWORD"] = "ClaveAdmin2025"
os.environ["REGISTRO_PERMITIDO"] = "true"
os.environ["LOGIN_MAX_INTENTOS"] = "3"
os.environ["LOGIN_BLOQUEO_MINUTOS"] = "15"
os.environ["REGISTRO_MAX_POR_HORA"] = "100"  # no interesa limitar el registro aquí

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BACKEND_DIR)
os.chdir(BACKEND_DIR)

from fastapi.testclient import TestClient  # noqa: E402
from main import app  # noqa: E402
from crear_admin import crear_admin  # noqa: E402

client = TestClient(app)
FALLAS = []


def comprobar(nombre, condicion, detalle=""):
    estado = "OK " if condicion else "FALLA"
    print(f"[{estado}] {nombre}" + (f" -> {detalle}" if detalle and not condicion else ""))
    if not condicion:
        FALLAS.append(nombre)


print("=== 1. Salud del sistema ===")
r = client.get("/api/health")
comprobar("GET /api/health responde 200", r.status_code == 200, str(r.status_code))

print("\n=== 2. Usuario admin ===")
crear_admin()
r = client.post("/api/auth/login", data={"username": "admin", "password": "ClaveAdmin2025"})
comprobar("Login admin correcto", r.status_code == 200, f"{r.status_code} {r.text[:200]}")
token_admin = r.json()["access_token"]
comprobar("El token trae rol admin", r.json().get("rol") == "admin", r.text[:200])
H_ADMIN = {"Authorization": f"Bearer {token_admin}"}

print("\n=== 3. Registro de usuario lectura ===")
r = client.post("/api/auth/registro", json={"username": "miembro", "password": "ClaveFamiliar2025"})
comprobar("Registro crea usuario (201)", r.status_code == 201, f"{r.status_code} {r.text[:200]}")
r = client.post("/api/auth/login", data={"username": "miembro", "password": "ClaveFamiliar2025"})
comprobar("Login usuario lectura", r.status_code == 200, f"{r.status_code} {r.text[:200]}")
token_lectura = r.json()["access_token"]
H_LECTURA = {"Authorization": f"Bearer {token_lectura}"}

print("\n=== 4. Validaciones de entrada (deben ser 422) ===")
casos = [
    ("servicio invalido", {"servicio": "television", "periodo": "2025-01", "fecha_corte": "2025-01-20", "valor_total": 100}),
    ("periodo mes 13", {"servicio": "luz", "periodo": "2025-13", "fecha_corte": "2025-01-20", "valor_total": 100}),
    ("periodo formato mal", {"servicio": "luz", "periodo": "enero-2025", "fecha_corte": "2025-01-20", "valor_total": 100}),
    ("valor_total negativo", {"servicio": "luz", "periodo": "2025-01", "fecha_corte": "2025-01-20", "valor_total": -50}),
    ("consumo negativo", {"servicio": "luz", "periodo": "2025-01", "fecha_corte": "2025-01-20", "valor_total": 100, "consumo": -3}),
    ("notas demasiado largas", {"servicio": "luz", "periodo": "2025-01", "fecha_corte": "2025-01-20", "valor_total": 100, "notas": "x" * 501}),
]
for nombre, cuerpo in casos:
    r = client.post("/api/recibos/", json=cuerpo, headers=H_ADMIN)
    comprobar(f"422 ante {nombre}", r.status_code == 422, f"{r.status_code} {r.text[:150]}")

r = client.post("/api/auth/registro", json={"username": "ab", "password": "ClaveFamiliar2025"})
comprobar("422 ante username muy corto", r.status_code == 422, f"{r.status_code} {r.text[:150]}")
r = client.post("/api/auth/registro", json={"username": "usuario_valido", "password": "corta12"})
comprobar("422 ante contrasena corta", r.status_code == 422, f"{r.status_code} {r.text[:150]}")

print("\n=== 5. Alertas: crear, editar y borrar recalculan ===")
r = client.post("/api/recibos/", json={"servicio": "luz", "periodo": "2025-01", "fecha_corte": "2025-01-20", "consumo": 200, "valor_total": 100}, headers=H_ADMIN)
comprobar("Crear recibo 1 (luz 2025-01)", r.status_code == 201, f"{r.status_code} {r.text[:200]}")
id1 = r.json()["id"]
comprobar("Valor unitario calculado automaticamente", r.json()["valor_unitario"] == 0.5, str(r.json()))
comprobar("Unidad asignada kWh", r.json()["unidad"] == "kWh", str(r.json()["unidad"]))

r = client.get("/api/alertas/", headers=H_ADMIN)
comprobar("Primer recibo sin alertas", len(r.json()) == 0, r.text[:200])

r = client.post("/api/recibos/", json={"servicio": "luz", "periodo": "2025-02", "fecha_corte": "2025-02-20", "consumo": 300, "valor_total": 150}, headers=H_ADMIN)
id2 = r.json()["id"]
r = client.get("/api/alertas/", headers=H_ADMIN)
alertas = r.json()
comprobar("Subida genera 1 alerta", len(alertas) == 1 and alertas[0]["tipo"] == "subio", r.text[:300])
comprobar("Alerta con diferencia 50", alertas and alertas[0]["diferencia"] == 50, r.text[:300])

# Editar el recibo 2: ahora baja de 100 a 90
r = client.put(f"/api/recibos/{id2}", json={"servicio": "luz", "periodo": "2025-02", "fecha_corte": "2025-02-20", "consumo": 180, "valor_total": 90}, headers=H_ADMIN)
comprobar("Editar recibo 2 (valor 90)", r.status_code == 200, f"{r.status_code} {r.text[:200]}")
r = client.get("/api/alertas/", headers=H_ADMIN)
alertas = r.json()
comprobar("Editar recalcula alertas (1 alerta tipo bajo)", len(alertas) == 1 and alertas[0]["tipo"] == "bajo" and alertas[0]["diferencia"] == 10, r.text[:300])

# Borrar el recibo 2: queda solo el 1, sin alertas
r = client.delete(f"/api/recibos/{id2}", headers=H_ADMIN)
comprobar("Borrar recibo 2 (204)", r.status_code == 204, f"{r.status_code} {r.text[:200]}")
r = client.get("/api/alertas/", headers=H_ADMIN)
comprobar("Borrar deja 0 alertas", len(r.json()) == 0, r.text[:200])

print("\n=== 6. Permisos por rol ===")
r = client.post("/api/recibos/", json={"servicio": "agua", "periodo": "2025-01", "fecha_corte": "2025-01-20", "valor_total": 60}, headers=H_LECTURA)
comprobar("Rol lectura NO puede crear (403)", r.status_code == 403, f"{r.status_code} {r.text[:150]}")
r = client.delete(f"/api/recibos/{id1}", headers=H_LECTURA)
comprobar("Rol lectura NO puede borrar (403)", r.status_code == 403, f"{r.status_code} {r.text[:150]}")
r = client.get("/api/recibos/", headers=H_LECTURA)
comprobar("Rol lectura SI puede leer (200)", r.status_code == 200, f"{r.status_code} {r.text[:150]}")

print("\n=== 7. Token invalido y ausente ===")
r = client.get("/api/recibos/")
comprobar("Sin token responde 401", r.status_code == 401, f"{r.status_code} {r.text[:150]}")
r = client.get("/api/recibos/", headers={"Authorization": "Bearer token.falso.aqui"})
comprobar("Token falso responde 401", r.status_code == 401, f"{r.status_code} {r.text[:150]}")

print("\n=== 8. Limite de intentos de login (anti fuerza bruta) ===")
for i in range(3):
    r = client.post("/api/auth/login", data={"username": "miembro", "password": f"mal-pass-{i}"})
comprobar("3er fallo devuelve 401", r.status_code == 401, f"{r.status_code} {r.text[:150]}")
r = client.post("/api/auth/login", data={"username": "miembro", "password": "ClaveFamiliar2025"})
comprobar("4to intento (aunque sea valido) devuelve 429", r.status_code == 429, f"{r.status_code} {r.text[:150]}")

print("\n=== 9. Registro por IP limitado ===")
r = client.post("/api/auth/registro", json={"username": "trivial1", "password": "ClaveFamiliar2025"})
comprobar("Registro normal sigue funcionando (201)", r.status_code == 201, f"{r.status_code} {r.text[:150]}")

print("\n" + "=" * 50)
if FALLAS:
    print(f"RESULTADO: {len(FALLAS)} prueba(s) fallaron: {FALLAS}")
    sys.exit(1)
print("RESULTADO: TODAS las pruebas pasaron.")
