from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from deps import get_db, get_current_user
from models import Usuario
from schemas import UsuarioCreate, UsuarioResponse, Token
from auth import obtener_password_hash, verificar_password, crear_access_token
from config import settings
from limitador import limitador_login, limitador_registro

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])


@router.post("/registro", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
def registrar_usuario(user: UsuarioCreate, request: Request, db: Session = Depends(get_db)):
    if not settings.registro_permitido:
        raise HTTPException(status_code=403, detail="El registro está deshabilitado")

    ip = request.client.host if request.client else "desconocida"
    if not limitador_registro.permitir(f"reg:{ip}"):
        raise HTTPException(
            status_code=429,
            detail="Demasiados registros desde esta IP. Intenta más tarde.",
        )

    db_user = db.query(Usuario).filter(Usuario.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="El nombre de usuario ya existe")

    nuevo_usuario = Usuario(
        username=user.username,
        password_hash=obtener_password_hash(user.password),
        rol="lectura",
    )
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)
    return nuevo_usuario


@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    request: Request = None,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request and request.client else "desconocida"
    clave = f"login:{ip}:{form_data.username}"

    bloqueo = limitador_login.segundos_de_bloqueo(clave)
    if bloqueo > 0:
        minutos = max(1, (bloqueo + 59) // 60)
        raise HTTPException(
            status_code=429,
            detail=f"Demasiados intentos fallidos. Intenta de nuevo en {minutos} minuto(s).",
        )

    user = db.query(Usuario).filter(Usuario.username == form_data.username).first()
    if not user or not verificar_password(form_data.password, user.password_hash):
        limitador_login.registrar_fallo(clave)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.activo:
        raise HTTPException(status_code=403, detail="La cuenta está inactiva")

    limitador_login.limpiar(clave)
    access_token = crear_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer", "rol": user.rol}


@router.get("/me", response_model=UsuarioResponse)
def leer_usuario_actual(current_user: Usuario = Depends(get_current_user)):
    return current_user