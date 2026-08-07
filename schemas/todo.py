from pydantic import BaseModel, Field
from typing import Optional

# This model validates incoming request data
class Todo(BaseModel):
    title: str = Field(...)  # required field
    desc: str = Field(...)   # required field
    isComplete: Optional[bool] = False
