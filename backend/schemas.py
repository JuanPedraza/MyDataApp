from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List

# --- Esquemas de Usuario ---
class UsuarioBase(BaseModel):
    username: str

class UsuarioCreate(UsuarioBase):
    password: str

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
    servicio: str
    periodo: str
    fecha_corte: date
    consumo: Optional[float] = None
    valor_unitario: Optional[float] = None
    valor_total: float
    notas: Optional[str] = None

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