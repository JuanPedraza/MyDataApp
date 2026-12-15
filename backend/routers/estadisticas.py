from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from deps import get_db, get_current_user
from models import Recibo, Usuario, Alerta
from schemas import (
    DashboardEstadisticas, KPIs, GraficoBarras, GraficoLinea,
    SerieBarra, SerieLinea, AlertaResponse
)

router = APIRouter(prefix="/api/estadisticas", tags=["Estadísticas"])


@router.get("/dashboard", response_model=DashboardEstadisticas)
def obtener_estadisticas_dashboard(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """
    Devuelve todos los datos que necesita el Dashboard ya procesados:
    KPIs, series para las 3 gráficas y las últimas 20 alertas.
    Una sola petición, sin límite de recibos.
    """
    # 1. Traemos TODOS los recibos (sin límite de 100)
    recibos = db.query(Recibo).order_by(Recibo.periodo.asc()).all()
    
    meses_set = set()
    totales_por_mes: dict[str, float] = {}
    totales_por_mes_servicio: dict[str, dict[str, float]] = {}
    consumos: dict[str, dict[str, float]] = {}
    unitarios: dict[str, dict[str, float]] = {}
    
    servicios = ["luz", "agua", "gas", "internet"]
    
    for r in recibos:
        meses_set.add(r.periodo)
        
        totales_por_mes[r.periodo] = totales_por_mes.get(r.periodo, 0) + r.valor_total
        
        if r.servicio not in totales_por_mes_servicio:
            totales_por_mes_servicio[r.servicio] = {}
        totales_por_mes_servicio[r.servicio][r.periodo] = totales_por_mes_servicio[r.servicio].get(r.periodo, 0) + r.valor_total
        
        if r.consumo is not None and r.servicio != "internet":
            if r.servicio not in consumos:
                consumos[r.servicio] = {}
            consumos[r.servicio][r.periodo] = r.consumo
            
        if r.valor_unitario is not None and r.servicio != "internet":
            if r.servicio not in unitarios:
                unitarios[r.servicio] = {}
            unitarios[r.servicio][r.periodo] = r.valor_unitario
    
    meses = sorted(meses_set)
    
    # 2. KPIs del último mes
    ultimo_periodo = meses[-1] if meses else ""
    total_mes_actual = totales_por_mes.get(ultimo_periodo, 0) if ultimo_periodo else 0
    
    consumos_mes = {"luz": None, "agua": None, "gas": None}
    if ultimo_periodo:
        for r in recibos:
            if r.periodo == ultimo_periodo and r.servicio in consumos_mes and r.consumo is not None:
                consumos_mes[r.servicio] = r.consumo
    
    kpis = KPIs(
        periodo_actual=ultimo_periodo,
        total_mes_actual=total_mes_actual,
        consumos_mes=consumos_mes
    )
    
    # 3. Gráfico de barras apiladas (todos los servicios, incluido internet)
    series_barras = []
    for serv in servicios:
        valores = [totales_por_mes_servicio.get(serv, {}).get(m, 0) for m in meses]
        series_barras.append(SerieBarra(servicio=serv, valores=valores))
    
    grafico_total = GraficoBarras(meses=meses, series=series_barras)
    
    # 4. Gráfico de consumo (sin internet)
    series_consumo = []
    for serv in ["luz", "agua", "gas"]:
        valores = [consumos.get(serv, {}).get(m) for m in meses]
        series_consumo.append(SerieLinea(servicio=serv, valores=valores))
    
    grafico_consumo = GraficoLinea(meses=meses, series=series_consumo)
    
    # 5. Gráfico de valor unitario (sin internet)
    series_unitario = []
    for serv in ["luz", "agua", "gas"]:
        valores = [unitarios.get(serv, {}).get(m) for m in meses]
        series_unitario.append(SerieLinea(servicio=serv, valores=valores))
    
    grafico_unitario = GraficoLinea(meses=meses, series=series_unitario)
    
    # 6. Últimas 20 alertas
    alertas = db.query(Alerta).order_by(Alerta.id.desc()).limit(20).all()
    
    return DashboardEstadisticas(
        kpis=kpis,
        grafico_total=grafico_total,
        grafico_consumo=grafico_consumo,
        grafico_unitario=grafico_unitario,
        alertas=[AlertaResponse.model_validate(a) for a in alertas]
    )