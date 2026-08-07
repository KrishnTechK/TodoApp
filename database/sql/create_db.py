import asyncio
from database.sql.database import engine, Base
from models.TodoDB import TodoDB
from models.UserDB import UserDB

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

if __name__ == "__main__":
    asyncio.run(init_db())
