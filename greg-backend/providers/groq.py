"""Provider Groq — texte uniquement (plan gratuit). [BACK-06]"""
import os
from typing import Optional

import requests

from .base import (
    BaseProvider,
    ProviderError,
    ProviderRateLimitError,
    ProviderTimeoutError,
    has_real_api_key,
)
from .registry import register
from config import Config


class GroqProvider(BaseProvider):
    id = "groq"
    name = "Groq (Llama 3.1 8B)"
    supports_vision = False
    supports_documents = False
    supports_audio = False

    API_URL = "https://api.groq.com/openai/v1/chat/completions"

    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.model_name = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

    @property
    def is_enabled(self) -> bool:
        return has_real_api_key(self.api_key)

    def call(self, prompt: str, file: Optional[dict] = None) -> str:
        if not self.is_enabled:
            raise ProviderError("Groq non configuré (GROQ_API_KEY manquante)")

        if file:
            raise ProviderError("Groq ne supporte pas les fichiers (texte uniquement)")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "messages": [{"role": "user", "content": prompt}],
        }

        try:
            resp = requests.post(
                self.API_URL,
                json=payload,
                headers=headers,
                timeout=Config.LLM_TIMEOUT,
            )
        except requests.Timeout as e:
            raise ProviderTimeoutError(f"Groq timeout: {e}") from e
        except requests.RequestException as e:
            raise ProviderError(f"Groq network error: {e}") from e

        if resp.status_code == 429:
            raise ProviderRateLimitError(f"Groq 429: {resp.text}")
        if resp.status_code >= 400:
            raise ProviderError(f"Groq {resp.status_code}: {resp.text}")

        data = resp.json()
        try:
            return data["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as e:
            raise ProviderError(f"Groq réponse inattendue: {data}") from e


register(GroqProvider())