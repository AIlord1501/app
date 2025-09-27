# main.py

# --- CORRECTED IMPORT SECTION ---
# 'status' and 'HTTPException' are both available directly from the main 'fastapi' module.
from fastapi import FastAPI,status
from fastapi.exceptions import HTTPException 
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel # Typo corrected from your previous code
from datetime import date
from typing import List, Optional

# --- Main FastAPI App Instance ---
app = FastAPI(
    title="TaskMaster Pro API",
    version="1.0.0",
)

# --- CORS (Cross-Origin Resource Sharing) Configuration ---
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Data "Schemas" / Models ---
class TodoBase(BaseModel):
    text: str
    description: Optional[str] = None
    priority: str
    dueDate: date

class TodoCreate(TodoBase):
    pass

class Todo(TodoBase):
    id: int
    completed: bool

    class Config:
        from_attributes = True

# --- In-Memory "Database" for Prototyping ---
fake_todos_db = []
todo_id_counter = 0

# --- API Endpoints ---
@app.get("/")
def read_root():
    return {"message": "Welcome to the TaskMaster Pro API!"}

@app.get("/api/todos", response_model=List[Todo])
def get_all_todos():
    return fake_todos_db

@app.post("/api/todos", response_model=Todo, status_code=status.HTTP_201_CREATED)
def create_todo(todo: TodoCreate):
    global todo_id_counter
    todo_id_counter += 1
    
    new_todo_data = todo.model_dump()
    new_todo_data.update({
        "id": todo_id_counter,
        "completed": False
    })
    
    new_todo = Todo(**new_todo_data)
    fake_todos_db.append(new_todo)
    return new_todo

@app.put("/api/todos/{todo_id}", response_model=Todo)
def update_todo(todo_id: int): # Simplified for toggling
    for todo in fake_todos_db:
        if todo.id == todo_id:
            todo.completed = not todo.completed
            return todo
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Todo with id {todo_id} not found")


@app.delete("/api/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int):
    global fake_todos_db
    original_length = len(fake_todos_db)
    fake_todos_db = [todo for todo in fake_todos_db if todo.id != todo_id]

    if len(fake_todos_db) == original_length:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Todo with id {todo_id} not found")
    return None




    
        