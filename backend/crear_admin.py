from database import SessionLocal, engine, Base
from models import Usuario
from auth import obtener_password_hash
import getpass

def crear_admin():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    admin = db.query(Usuario).filter(Usuario.username == "admin").first()
    if admin:
        print("El usuario 'admin' ya existe.")
        return

    print("Creando usuario administrador...")
    password = getpass.getpass("Ingresa una contraseña segura para el admin: ")
    if len(password) < 6:
        print("La contraseña debe tener al menos 6 caracteres.")
        return

    nuevo_admin = Usuario(
        username="admin",
        password_hash=obtener_password_hash(password),
        rol="admin",
        activo=1
    )
    db.add(nuevo_admin)
    db.commit()
    print("Usuario 'admin' creado con éxito.")

if __name__ == "__main__":
    crear_admin()