import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "VoxShield – Real-Time Voice Clone & Impersonation Detection System"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("JWT_SECRET", "voxshield_secret_key_change_in_production_2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Storage & Privacy
    STORE_AUDIO: bool = os.getenv("STORE_AUDIO", "false").lower() == "true"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://voxshield:voxshield_pass@localhost:5432/voxshield_db")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # ML Sensitivity & Weights
    CNN_WEIGHT: float = 0.35
    WAV2VEC_WEIGHT: float = 0.35
    PROSODY_WEIGHT: float = 0.15
    SPEAKER_WEIGHT: float = 0.15
    
    # Thresholds
    SUSPICIOUS_SEGMENT_THRESHOLD: float = 0.70
    HIGH_RISK_THRESHOLD: int = 80
    CRITICAL_RISK_THRESHOLD: int = 90
    
    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
