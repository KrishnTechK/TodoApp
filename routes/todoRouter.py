from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.sql.database import get_db
from models.TodoDB import TodoDB
from schemas.todo import Todo
from utility.auth_utils import get_current_user


# Router configuration for todo-related APIs
router = APIRouter(prefix="/todos", tags=["Todos"])


# Create a new todo item
# Only authenticated users are allowed to create todos
@router.post("/")
async def create_todo(
    data: Todo,
    user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Create a TodoDB object from request data
    todo = TodoDB(
        title=data.title,
        desc=data.desc,
        isComplete=data.isComplete
    )

    # Save todo to the database
    db.add(todo)
    await db.commit()
    await db.refresh(todo)

    # Return the created todo
    return todo


# Fetch all todo items
# User must be authenticated to access todos
@router.get("/")
async def get_todos(
    user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Query all todos from the database
    result = await db.execute(select(TodoDB))

    # Return the list of todos
    return result.scalars().all()
