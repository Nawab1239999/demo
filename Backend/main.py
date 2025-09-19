from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.auth import auth_router
from routes.user import user_router
from pydantic import BaseModel
from typing import List

# new add
from fastapi.staticfiles import StaticFiles
from routes.file import file_router

# -------------------------
# NEW IMPORTS for chat
import socketio
import uvicorn
from routes.friends import friends_router
from routes.chat import chat_router
from routes.qa import router as qa_router
# -------------------------

app = FastAPI()

# During local development we allow all origins to avoid CORS issues between localhost/127.0.0.1
# In production narrow this to your frontend origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes include
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(user_router, prefix="/user", tags=["User"])
# app.include_router(user_router, prefix="/users", tags=["Users"])

# new 
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.include_router(file_router, prefix="/file", tags=["File"])

# -------------------------
# NEW: Chat & Friend Routes
app.include_router(friends_router, prefix="/friends", tags=["Friends"])
app.include_router(chat_router, prefix="/chat", tags=["Chat"])
app.include_router(qa_router, prefix="/qa", tags=["QA"])
# -------------------------

# In-memory DB (replace with SQLite later)
todos = []

class Todo(BaseModel):
    id: int
    title: str
    completed: bool = False

@app.get("/todos", response_model=List[Todo])
def get_todos():
    return todos

@app.post("/todos", response_model=Todo)
def create_todo(todo: Todo):
    todos.append(todo)
    return todo

@app.put("/todos/{todo_id}", response_model=Todo)
def update_todo(todo_id: int, updated_todo: Todo):
    for i, t in enumerate(todos):
        if t.id == todo_id:
            todos[i] = updated_todo
            return updated_todo
    return {"error": "Todo not found"}

@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: int):
    global todos
    todos = [t for t in todos if t.id != todo_id]
    return {"message": "Deleted"}


# -------------------------
# NEW: Socket.IO setup
sio = socketio.AsyncServer(cors_allowed_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://localhost:3000", "*"])
# Wrap the FastAPI app with ASGI app for socket.io so the same middleware is applied
app_socket = socketio.ASGIApp(sio, other_asgi_app=app)

@sio.event
async def connect(sid, environ):
    print("🔌 User connected:", sid)

@sio.event
async def disconnect(sid):
    print("❌ User disconnected:", sid)

@sio.event
async def send_message(sid, data):
    await sio.emit("receive_message", data)

# -------------------------
# Entry point
if __name__ == "__main__":
    uvicorn.run(app_socket, host="0.0.0.0", port=8000)