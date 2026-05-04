"""Provider Gemini (Google Generative AI) — texte + vision + documents. [BACK-05]"""
import os
from typing import Optional

from .base import (
    BaseProvider,
    ProviderError,
    ProviderRateLimitError,
    ProviderTimeoutError,
    has_real_api_key,
)
from .registry import register
from config import Config

try:
    import google.generativeai as genai
except ImportError:
    genai = None


class GeminiProvider(BaseProvider):
    id = "gemini"
    name = "Gemini 1.5 Flash"
    supports_vision = True
    supports_documents = True
    supports_audio = False

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
        if self.api_key and genai:
            genai.configure(api_key=self.api_key)

    @property
    def is_enabled(self) -> bool:
        return bool(has_real_api_key(self.api_key) and genai)

    def call(self, prompt: str, file: Optional[dict] = None) -> str:
        if not self.is_enabled:
            raise ProviderError("Gemini non configuré (GEMINI_API_KEY manquante)")

        try:
            model = genai.GenerativeModel(self.model_name)
            parts = [prompt]
            if file and file.get("content"):
                parts.append(
                    {
                        "mime_type": file.get("mime_type", "application/octet-stream"),
                        "data": file["content"],
                    }
                )

            response = model.generate_content(
                parts,
                request_options={"timeout": Config.LLM_TIMEOUT},
            )
            return response.text or ""
        except Exception as e:
            msg = str(e).lower()
            if "429" in msg or "rate" in msg or "quota" in msg or "resource_exhausted" in msg:
                raise ProviderRateLimitError(f"Gemini rate limit: {e}") from e
            if "timeout" in msg or "deadline" in msg:
                raise ProviderTimeoutError(f"Gemini timeout: {e}") from e
            raise ProviderError(f"Gemini error: {e}") from e


register(GeminiProvider())