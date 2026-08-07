from fastapi import FastAPI
import uvicorn

from routes.authRouter import router as authRouter
from routes.todoRouter import router as todoRouter

app = FastAPI(title="Todo App")

app.include_router(authRouter)
app.include_router(todoRouter)

@app.get("/")
def root():
    return {"message": "Server is running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
