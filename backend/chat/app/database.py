import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

DATABASE_URL = os.environ["DATABASE_URL"]

# Async engine and session factory for the chat database.
engine = create_async_engine(DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

# Declarative base for the ORM models.
Base = declarative_base()

# Yields a database session to routes.
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
