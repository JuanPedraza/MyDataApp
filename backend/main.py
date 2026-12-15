from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
import models
from routers import auth, recibos, alertas, estadisticas

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Al arrancar: crea las tablas que no existan
    Base.metadata.create_all(bind=engine)
    yield
    # Al apagar: nada que hacer por ahora

app = FastAPI(title="Recibos API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(recibos.router)
app.include_router(alertas.router)
app.include_router(estadisticas.router)

@app.get("/api/health")
def health():
    return {"status": "ok"}