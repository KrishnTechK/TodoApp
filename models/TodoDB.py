from sqlalchemy import Column, Integer, String, Boolean
from database.sql.database import Base

# Database model = table
class TodoDB(Base):
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    desc = Column(String)
    isComplete = Column(Boolean, default=False)
