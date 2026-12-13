from __future__ import annotations

from typing import Self

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

INSECURE_JWT_SECRETS = frozenset(
    {
        "change-me-in-production",
        "development-only-change-me",
        "production-change-me",
    }
)
DEPLOYED_ENVIRONMENTS = frozenset({"staging", "production"})
SUPPORTED_ENVIRONMENTS = frozenset({"development", "test", *DEPLOYED_ENVIRONMENTS})


class Settings(BaseSettings):
    database_url: str = "sqlite:///./voxrelay.db"
    redis_url: str = "redis://redis:6379/0"
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    api_prefix: str = "/api/v1"
    demo_mode: bool = False
    cors_origins: str = "http://localhost:3000"
    access_token_minutes: int = 60
    refresh_token_days: int = 7
    rate_limit_per_minute: int = 180
    environment: str = "development"

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")

    @field_validator("environment", mode="before")
    @classmethod
    def normalize_environment(cls, value: object) -> str:
        environment = str(value).strip().lower()
        if environment not in SUPPORTED_ENVIRONMENTS:
            supported = ", ".join(sorted(SUPPORTED_ENVIRONMENTS))
            raise ValueError(f"ENVIRONMENT must be one of: {supported}")
        return environment

    @field_validator("api_prefix")
    @classmethod
    def validate_api_prefix(cls, value: str) -> str:
        prefix = value.strip()
        if not prefix.startswith("/") or prefix.endswith("/"):
            raise ValueError("API_PREFIX must start with '/' and must not end with '/'")
        return prefix

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, value: str) -> str:
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        if not origins or "*" in origins:
            raise ValueError("CORS_ORIGINS must contain explicit origins; '*' is not allowed")
        return ",".join(origins)

    @model_validator(mode="after")
    def validate_runtime_configuration(self) -> Self:
        if not self.database_url.strip():
            raise ValueError("DATABASE_URL must not be empty")
        if not self.redis_url.strip():
            raise ValueError("REDIS_URL must not be empty")
        if self.access_token_minutes <= 0:
            raise ValueError("ACCESS_TOKEN_MINUTES must be greater than zero")
        if self.refresh_token_days <= 0:
            raise ValueError("REFRESH_TOKEN_DAYS must be greater than zero")
        if self.rate_limit_per_minute <= 0:
            raise ValueError("RATE_LIMIT_PER_MINUTE must be greater than zero")

        if self.environment in DEPLOYED_ENVIRONMENTS:
            if self.demo_mode:
                raise ValueError("DEMO_MODE must be false in staging and production")
            if self.database_url.lower().startswith("sqlite"):
                raise ValueError("DATABASE_URL must use a durable database outside development/test")
            if self.jwt_secret in INSECURE_JWT_SECRETS or len(self.jwt_secret) < 32:
                raise ValueError(
                    "JWT_SECRET must be a non-placeholder value of at least 32 characters "
                    "outside development/test"
                )
        return self


settings = Settings()
