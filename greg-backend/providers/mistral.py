"""Provider Mistral — remplace Deepseek. [BACK-07]

Sur le plan gratuit Mistral :
- Texte : tous les modèles (mistral-small, mistral-large, etc.)
- Vision : pixtral-12b, pixtral-large (définir MISTRAL_SUPPORTS_VISION=true)
"""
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


def _env_bool(key: str, default: bool = False) -> bool:
    return os.getenv(key, str(default)).lower() == "true"


class MistralProvider(BaseProvider):
    id = "mistral"
    name = "Mistral (mistral-small)"
    supports_vision = _env_bool("MISTRAL_SUPPORTS_VISION", False)
    supports_documents = _env_bool("MISTRAL_SUPPORTS_DOCUMENTS", False)
    supports_audio = False

    API_URL = "https://api.mistral.ai/v1/chat/completions"

    def __init__(self):
        self.api_key = os.getenv("MISTRAL_API_KEY")
        self.model_name = os.getenv("MISTRAL_MODEL", "mistral-small-latest")

    @property
    def is_enabled(self) -> bool:
        return has_real_api_key(self.api_key)

    def call(self, prompt: str, file: Optional[dict] = None) -> str:
        if not self.is_enabled:
            raise ProviderError("Mistral non configuré (MISTRAL_API_KEY manquante)")

        if file and not self.accepts_file(file):
            raise ProviderError("Mistral : type de fichier non supporté par ce modèle")

        content: list | str
        if file and file.get("content") and self.supports_vision:
            import base64

            b64 = base64.b64encode(file["content"]).decode("utf-8")
            mime = file.get("mime_type", "image/png")
            content = [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": f"data:{mime};base64,{b64}"},
            ]
        else:
            content = prompt

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "messages": [{"role": "user", "content": content}],
        }

        try:
            resp = requests.post(
                self.API_URL,
                json=payload,
                headers=headers,
                timeout=Config.LLM_TIMEOUT,
            )
        except requests.Timeout as e:
            raise ProviderTimeoutError(f"Mistral timeout: {e}") from e
        except requests.RequestException as e:
            raise ProviderError(f"Mistral network error: {e}") from e

        if resp.status_code == 429:
            raise ProviderRateLimitError(f"Mistral 429: {resp.text}")
        if resp.status_code >= 400:
            raise ProviderError(f"Mistral {resp.status_code}: {resp.text}")

        data = resp.json()
        try:
            return data["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as e:
            raise ProviderError(f"Mistral réponse inattendue: {data}") from e


register(MistralProvider())