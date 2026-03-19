from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import chat, academics, books

app = FastAPI(title="LLM RAG API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect modularized routing layers
app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(academics.router, prefix="/api", tags=["Academics"])
app.include_router(books.router, prefix="/api", tags=["Books"])
