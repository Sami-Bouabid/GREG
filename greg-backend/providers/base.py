"""Classe de base pour tous les providers LLM + exceptions normalisées."""
from abc import ABC, abstractmethod
from typing import Optional


class ProviderError(Exception):
    """Erreur générique d'un provider."""


class ProviderRateLimitError(ProviderError):
    """L'API distante a renvoyé un 429 (rate limit)."""


class ProviderTimeoutError(ProviderError):
    """L'API distante n'a pas répondu dans les temps."""


class BaseProvider(ABC):
    """Interface commune pour les providers LLM."""

    id: str = ""
    name: str = ""
    supports_vision: bool = False
    supports_documents: bool = False
    supports_audio: bool = False

    @abstractmethod
    def call(self, prompt: str, file: Optional[dict] = None) -> str:
        """Envoie la requête au LLM. Doit retourner la réponse en texte brut."""

    @property
    def is_enabled(self) -> bool:
        return True

    def accepts_file(self, file: Optional[dict]) -> bool:
        if not file:
            return True
        mime = (file.get("mime_type") or "").lower()
        if mime.startswith("image/"):
            return self.supports_vision
        if mime.startswith("audio/"):
            return self.supports_audio
        if mime in ("application/pdf",) or mime.startswith("text/"):
            return self.supports_documents
        return self.supports_documents

    def describe(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "supports_vision": self.supports_vision,
            "supports_documents": self.supports_documents,
            "supports_audio": self.supports_audio,
            "enabled": self.is_enabled,
        }
        