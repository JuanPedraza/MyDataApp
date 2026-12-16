import getpass
from database import SessionLocal, engine, Base
from models import Usuario
from auth import obtener_password_hash
from config import admin_password


def crear_admin():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    admin = db.query(Usuario).filter(Usuario.username == "admin").first()
    if admin:
        print("El usuario 'admin' ya existe.")
        return

    print("Creando usuario administrador...")

    password = admin_password()
    if not password:
        while True:
            password = getpass.getpass("Ingresa una contraseña segura para el admin (mín. 8): ")
            if len(password) >= 8:
                break
            print("La contraseña debe tener al menos 8 caracteres. Intenta de nuevo.")
    elif len(password) < 8:
        print("ADMIN_PASSWORD en .env debe tener al menos 8 caracteres.")
        return

    nuevo_admin = Usuario(
        username="admin",
        password_hash=obtener_password_hash(password),
        rol="admin",
        activo=1,
    )
    db.add(nuevo_admin)
    db.commit()
    print("Usuario 'admin' creado con éxito.")


if __name__ == "__main__":
    crear_admin()