
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Askify"
    DEBUG: bool = True

    DATABASE_URL: str = "sqlite:///./askify.db"

    COHERE_API_KEY: str = ""
    COHERE_MODEL: str = ""

    FRONTEND_URL: str = "http://localhost:5173"
    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
