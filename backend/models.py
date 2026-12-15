from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, Text
from database import Base

SERVICIOS = ["luz", "agua", "gas", "internet"]
UNIDADES = {"luz": "kWh", "gas": "kWh", "agua": "m³", "internet": "fijo"}

class Recibo(Base):
    __tablename__ = "recibos"

    id = Column(Integer, primary_key=True)
    servicio = Column(String(20), nullable=False, index=True)
    periodo = Column(String(7), nullable=False, index=True)  # YYYY-MM
    fecha_corte = Column(Date, nullable=False)
    consumo = Column(Float, nullable=True)  # NULL para internet
    unidad = Column(String(10), nullable=False)
    valor_unitario = Column(Float, nullable=True)
    valor_total = Column(Float, nullable=False)
    notas = Column(Text, nullable=True)
    #creado_en = Column(DateTime, default=datetime.utcnow)
    creado_en = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    actualizado_en = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    #actualizado_en = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    rol = Column(String(20), nullable=False, default="lectura")  # admin | lectura
    activo = Column(Integer, nullable=False, default=1)
    #creado_en = Column(DateTime, default=datetime.utcnow)
    creado_en = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Alerta(Base):
    __tablename__ = "alertas"

    id = Column(Integer, primary_key=True)
    servicio = Column(String(20), nullable=False)
    periodo_actual = Column(String(7), nullable=False)
    valor_actual = Column(Float, nullable=False)
    valor_anterior = Column(Float, nullable=False)
    diferencia = Column(Float, nullable=False)
    tipo = Column(String(10), nullable=False) # "subio" o "bajo"
    #creado_en = Column(DateTime, default=datetime.utcnow)
    creado_en = Column(DateTime, default=lambda: datetime.now(timezone.utc))