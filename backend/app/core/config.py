from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    ANTHROPIC_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    
    DATABASE_URL: str = "sqlite:///./evaluations.db"
    DEMO_MODE: bool = False
    
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    API_RATE_LIMIT: int = 100
    
    LOG_LEVEL: str = "INFO"
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()