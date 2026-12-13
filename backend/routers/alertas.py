from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from deps import get_db, get_current_user
from models import Alerta, Usuario
from schemas import AlertaResponse

router = APIRouter(prefix="/api/alertas", tags=["Alertas"])

@router.get("/", response_model=List[AlertaResponse])
def obtener_alertas(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    # Trae las últimas 20 alertas, de la más nueva a la más vieja
    alertas = db.query(Alerta).order_by(Alerta.id.desc()).limit(20).all()
    return alertas