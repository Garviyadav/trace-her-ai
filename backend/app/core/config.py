import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "TRACE HER AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security & Cryptography
    SECRET_KEY: str = os.getenv("SECRET_KEY", "trace-her-ai-super-secret-development-key-change-in-prod-32bytes!")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    
    # AES-256 Master Key Encryption Key (KEK) - 32 bytes hex
    VAULT_MASTER_KEY_HEX: str = os.getenv(
        "VAULT_MASTER_KEY_HEX",
        "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    )
    
    # Database (Defaults to SQLite for local development, PostgreSQL for production)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "sqlite:///./trace_her_ai.db"
    )
    
    # Storage Directory for Preserved Vault Encrypted Files
    VAULT_STORAGE_DIR: str = os.getenv(
        "VAULT_STORAGE_DIR",
        "./vault_storage"
    )
    
    # AI Model Settings
    SIMILARITY_THRESHOLD_HIGH: float = 0.75
    SIMILARITY_THRESHOLD_MODERATE: float = 0.50
    
    # Weights for S(A, B) = w1*U + w2*T + w3*M + w4*C
    WEIGHT_USERNAME: float = 0.35
    WEIGHT_TEMPORAL: float = 0.20
    WEIGHT_SEMANTIC: float = 0.30
    WEIGHT_ENTITY: float = 0.15

    model_config = SettingsConfigDict(case_sensitive=True)

settings = Settings()
