from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from deps import get_db, get_current_user, get_current_admin
from models import Recibo, Usuario, UNIDADES, Alerta
from schemas import ReciboCreate, ReciboResponse, PaginatedRecibos

router = APIRouter(prefix="/api/recibos", tags=["Recibos"])

@router.get("/", response_model=PaginatedRecibos)
def obtener_recibos(
    servicio: Optional[str] = None,
    desde: Optional[str] = None,
    hasta: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user) # Cualquier usuario logueado puede leer
):
    query = db.query(Recibo)
    
    if servicio:
        query = query.filter(Recibo.servicio == servicio)
    if desde:
        query = query.filter(Recibo.periodo >= desde)
    if hasta:
        query = query.filter(Recibo.periodo <= hasta)
        
    total = query.count()
    recibos = query.order_by(Recibo.periodo.desc()).offset((page - 1) * limit).limit(limit).all()
    
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "data": recibos
    }

@router.get("/{id}", response_model=ReciboResponse)
def obtener_recibo(
    id: int, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    recibo = db.query(Recibo).filter(Recibo.id == id).first()
    if not recibo:
        raise HTTPException(status_code=404, detail="Recibo no encontrado")
    return recibo

@router.post("/", response_model=ReciboResponse, status_code=201)
def crear_recibo(
    recibo_in: ReciboCreate, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin)
):
    unidad = UNIDADES.get(recibo_in.servicio)
    if not unidad:
        raise HTTPException(status_code=400, detail="Servicio no válido")

    consumo = recibo_in.consumo
    valor_unitario = recibo_in.valor_unitario

    if recibo_in.servicio == "internet":
        consumo = None
        valor_unitario = None
    elif valor_unitario in (None, 0) and consumo and consumo > 0:
        valor_unitario = round(recibo_in.valor_total / consumo, 2)

    # --- LÓGICA DE ALERTAS ---
    # 1. Buscamos el último recibo registrado de este mismo servicio (antes de guardar el nuevo)
    ultimo_recibo = db.query(Recibo).filter(
        Recibo.servicio == recibo_in.servicio
    ).order_by(Recibo.periodo.desc()).first()

    # 2. Si existe, comparamos
    if ultimo_recibo and ultimo_recibo.valor_total != recibo_in.valor_total:
        diferencia = recibo_in.valor_total - ultimo_recibo.valor_total
        tipo = "subio" if diferencia > 0 else "bajo"
        
        # Creamos el registro de la alerta
        nueva_alerta = Alerta(
            servicio=recibo_in.servicio,
            periodo_actual=recibo_in.periodo,
            valor_actual=recibo_in.valor_total,
            valor_anterior=ultimo_recibo.valor_total,
            diferencia=abs(diferencia), # Guardamos la diferencia en positivo
            tipo=tipo
        )
        db.add(nueva_alerta)

    # --- GUARDAR RECIBO ---
    nuevo_recibo = Recibo(
        servicio=recibo_in.servicio,
        periodo=recibo_in.periodo,
        fecha_corte=recibo_in.fecha_corte,
        consumo=consumo,
        unidad=unidad,
        valor_unitario=valor_unitario,
        valor_total=recibo_in.valor_total,
        notas=recibo_in.notas
    )
    
    db.add(nuevo_recibo)
    db.commit()
    db.refresh(nuevo_recibo)
    return nuevo_recibo

@router.put("/{id}", response_model=ReciboResponse)
def actualizar_recibo(
    id: int, 
    recibo_in: ReciboCreate, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin) # SOLO ADMIN
):
    recibo = db.query(Recibo).filter(Recibo.id == id).first()
    if not recibo:
        raise HTTPException(status_code=404, detail="Recibo no encontrado")

    unidad = UNIDADES.get(recibo_in.servicio)
    if not unidad:
        raise HTTPException(status_code=400, detail="Servicio no válido")

    consumo = recibo_in.consumo
    valor_unitario = recibo_in.valor_unitario

    if recibo_in.servicio == "internet":
        consumo = None
        valor_unitario = None
    elif valor_unitario in (None, 0) and consumo and consumo > 0:
        valor_unitario = round(recibo_in.valor_total / consumo, 2)

    recibo.servicio = recibo_in.servicio
    recibo.periodo = recibo_in.periodo
    recibo.fecha_corte = recibo_in.fecha_corte
    recibo.consumo = consumo
    recibo.unidad = unidad
    recibo.valor_unitario = valor_unitario
    recibo.valor_total = recibo_in.valor_total
    recibo.notas = recibo_in.notas

    db.commit()
    db.refresh(recibo)
    return recibo

@router.delete("/{id}", status_code=204)
def borrar_recibo(
    id: int, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin) # SOLO ADMIN
):
    recibo = db.query(Recibo).filter(Recibo.id == id).first()
    if not recibo:
        raise HTTPException(status_code=404, detail="Recibo no encontrado")
    
    db.delete(recibo)
    db.commit()
    return None