from fastapi import FastAPI
from app.routes import router
from app.database import engine, Base
from app import models

# FastAPI application for the chat service.
app = FastAPI(title="Chat Service", version="0.1.0")

app.include_router(router, prefix="/api") 


# Creates missing database tables on startup.
@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)