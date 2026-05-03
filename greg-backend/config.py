import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # Flask
    FLASK_ENV = os.getenv("FLASK_ENV", "production")
    PORT = int(os.getenv("PORT", "5000"))
    DEV_MODE = os.getenv("DEV_MODE", "false").lower() == "true"

    # Firebase
    FIREBASE_SERVICE_ACCOUNT = os.getenv("FIREBASE_SERVICE_ACCOUNT")

    # LLM API keys (chargées dynamiquement par les providers via os.getenv)
    LLM_TIMEOUT = int(os.getenv("LLM_TIMEOUT", "60"))

    # Ordre de fallback
    FALLBACK_ORDER = [
        m.strip()
        for m in os.getenv("FALLBACK_ORDER", "gemini,groq,mistral").split(",")
        if m.strip()
    ]