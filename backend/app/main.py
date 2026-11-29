
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine

from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message

from app.routes.chat import router as chat_router
from app.routes.auth import router as auth_router
from app.routes.conversations import router as conversations_router


app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Askify AI Assistant",
    version="1.0.0"
)


# Allow multiple frontend origins
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in settings.FRONTEND_URL.split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API routers
app.include_router(chat_router)
app.include_router(auth_router)
app.include_router(conversations_router)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "application": "Askify",
        "message": "Welcome to Askify API",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "configured"
    }
