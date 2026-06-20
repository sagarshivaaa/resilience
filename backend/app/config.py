from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "Resilience API"
    API_V1_STR: str = "/api/v1"

    # PostgreSQL for local dev + prod. Falls back to a local sqlite file only so
    # the import/boot check can run without a live Postgres instance present.
    DATABASE_URL: str = "sqlite:///./sql_app.db"

    # --- Auth / JWT ---
    # JWT_SECRET intentionally has no real default secret. A dev-only placeholder
    # is used if unset so the app still BOOTS for the import check; override via
    # .env / env in any real run. Never commit a real secret here.
    JWT_SECRET: str = "dev-insecure-change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440  # 24h
    COOKIE_SECURE: bool = False  # True in production (HTTPS via Caddy)

    # --- AI ---
    GEMINI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
