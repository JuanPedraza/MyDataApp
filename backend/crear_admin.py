from database import SessionLocal, engine, Base
from models import Usuario
from auth import obtener_password_hash

def crear_admin():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Verificar si ya existe
    admin = db.query(Usuario).filter(Usuario.username == "admin").first()
    if admin:
        print("El usuario 'admin' ya existe.")
        return

    nuevo_admin = Usuario(
        username="admin",
        password_hash=obtener_password_hash("admin123"), # Cámbialo luego
        rol="admin",
        activo=1
    )
    db.add(nuevo_admin)
    db.commit()
    print("Usuario 'admin' creado con éxito. Contraseña: admin123")

if __name__ == "__main__":
    crear_admin()