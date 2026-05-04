"""Provider local DEV sans clé API (echo)."""
from typing import Optional

from config import Config
from .base import BaseProvider
from .registry import register


class DevEchoProvider(BaseProvider):
    id = "dev-echo"
    name = "Dev Echo (local)"
    supports_vision = False
    supports_documents = False
    supports_audio = False

    @property
    def is_enabled(self) -> bool:
        return Config.DEV_MODE

    def call(self, prompt: str, file: Optional[dict] = None) -> str:
        if file:
            return "[DEV MODE] Ce modele local supporte uniquement le texte."
        return f"[DEV MODE] {prompt}"


register(DevEchoProvider())
