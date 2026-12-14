from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from deps import get_db, get_current_user, get_current_admin
from models import Recibo, Usuario, UNIDADES, Alerta
from schemas import ReciboCreate, ReciboResponse, PaginatedRecibos

router = APIRouter(prefix="/api/recibos", tags=["Recibos"])


# --- FUNCIÓN AUXILIAR PARA RECALCULAR ALERTAS ---
def recalcular_alertas_servicio(db: Session, servicio: str):
    """
    Borra todas las alertas de un servicio y las recalcula en orden cronológico.
    Se llama después de crear, editar o borrar un recibo para mantener consistencia.
    """
    # 1. Borrar alertas existentes de este servicio
    db.query(Alerta).filter(Alerta.servicio == servicio).delete()
    
    # 2. Traer todos los recibos del servicio, del más viejo al más nuevo
    recibos = db.query(Recibo).filter(
        Recibo.servicio == servicio
    ).order_by(Recibo.periodo.asc()).all()
    
    # 3. Comparar cada recibo con el anterior
    for i in range(1, len(recibos)):
        actual = recibos[i]
        anterior = recibos[i - 1]
        
        if actual.valor_total != anterior.valor_total:
            diff = actual.valor_total - anterior.valor_total
            tipo = "subio" if diff > 0 else "bajo"
            nueva = Alerta(
                servicio=servicio,
                periodo_actual=actual.periodo,
                valor_actual=actual.valor_total,
                valor_anterior=anterior.valor_total,
                diferencia=abs(diff),
                tipo=tipo
            )
            db.add(nueva)
    
    db.commit()


@router.get("/", response_model=PaginatedRecibos)
def obtener_recibos(
    servicio: Optional[str] = None,
    desde: Optional[str] = None,
    hasta: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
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
    unidad = UNIDADES[recibo_in.servicio]
    
    consumo = recibo_in.consumo
    valor_unitario = recibo_in.valor_unitario

    if recibo_in.servicio == "internet":
        consumo = None
        valor_unitario = None
    elif valor_unitario in (None, 0) and consumo and consumo > 0:
        valor_unitario = round(recibo_in.valor_total / consumo, 2)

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
    
    # Recalculamos alertas del servicio
    recalcular_alertas_servicio(db, recibo_in.servicio)
    
    return nuevo_recibo


@router.put("/{id}", response_model=ReciboResponse)
def actualizar_recibo(
    id: int, 
    recibo_in: ReciboCreate, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin)
):
    recibo = db.query(Recibo).filter(Recibo.id == id).first()
    if not recibo:
        raise HTTPException(status_code=404, detail="Recibo no encontrado")

    unidad = UNIDADES[recibo_in.servicio]
    consumo = recibo_in.consumo
    valor_unitario = recibo_in.valor_unitario

    if recibo_in.servicio == "internet":
        consumo = None
        valor_unitario = None
    elif valor_unitario in (None, 0) and consumo and consumo > 0:
        valor_unitario = round(recibo_in.valor_total / consumo, 2)

    servicio_viejo = recibo.servicio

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
    
    # Recalculamos alertas del servicio actual y del viejo
    recalcular_alertas_servicio(db, recibo_in.servicio)
    if servicio_viejo != recibo_in.servicio:
        recalcular_alertas_servicio(db, servicio_viejo)
        
    return recibo


@router.delete("/{id}", status_code=204)
def borrar_recibo(
    id: int, 
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin)
):
    recibo = db.query(Recibo).filter(Recibo.id == id).first()
    if not recibo:
        raise HTTPException(status_code=404, detail="Recibo no encontrado")
    
    servicio = recibo.servicio
    db.delete(recibo)
    db.commit()
    
    # Recalculamos alertas del servicio después de borrar
    recalcular_alertas_servicio(db, servicio)
    
    return None