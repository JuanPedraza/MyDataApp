from pydantic import BaseModel, Field, field_validator
from datetime import datetime, date
from typing import Optional, List, Literal
import re

# --- Esquemas de Usuario ---
class UsuarioBase(BaseModel):
    username: str = Field(min_length=3, max_length=50)

class UsuarioCreate(UsuarioBase):
    password: str = Field(min_length=8, max_length=72)

class UsuarioResponse(UsuarioBase):
    id: int
    rol: str
    activo: int
    creado_en: datetime

    class Config:
        from_attributes = True

# --- Esquemas de Token ---
class Token(BaseModel):
    access_token: str
    token_type: str
    rol: str

class TokenData(BaseModel):
    username: str | None = None

# --- Esquemas de Recibo ---
class ReciboBase(BaseModel):
    servicio: Literal["luz", "agua", "gas", "internet"]
    periodo: str
    fecha_corte: date
    consumo: Optional[float] = Field(default=None, ge=0)
    valor_unitario: Optional[float] = Field(default=None, ge=0)
    valor_total: float = Field(ge=0)
    notas: Optional[str] = Field(default=None, max_length=500)

    @field_validator("periodo")
    @classmethod
    def validar_periodo(cls, v):
        if not re.match(r"^\d{4}-(0[1-9]|1[0-2])$", v):
            raise ValueError("El periodo debe tener el formato YYYY-MM (ej. 2026-12)")
        return v

class ReciboCreate(ReciboBase):
    pass 

class ReciboResponse(ReciboBase):
    id: int
    unidad: str
    creado_en: datetime
    actualizado_en: datetime

    class Config:
        from_attributes = True

class PaginatedRecibos(BaseModel):
    total: int
    page: int
    limit: int
    data: List[ReciboResponse]

# --- Esquemas de Alerta ---
class AlertaResponse(BaseModel):
    id: int
    servicio: str
    periodo_actual: str
    valor_actual: float
    valor_anterior: float
    diferencia: float
    tipo: str
    creado_en: datetime

    class Config:
        from_attributes = True

# --- Esquemas de Estadísticas del Dashboard ---
class KPIs(BaseModel):
    periodo_actual: str
    total_mes_actual: float
    consumos_mes: dict[str, Optional[float]]

class SerieBarra(BaseModel):
    servicio: str
    valores: List[float]

class GraficoBarras(BaseModel):
    meses: List[str]
    series: List[SerieBarra]

class SerieLinea(BaseModel):
    servicio: str
    valores: List[Optional[float]]

class GraficoLinea(BaseModel):
    meses: List[str]
    series: List[SerieLinea]

class DashboardEstadisticas(BaseModel):
    kpis: KPIs
    grafico_total: GraficoBarras
    grafico_consumo: GraficoLinea
    grafico_unitario: GraficoLinea
    alertas: List[AlertaResponse]