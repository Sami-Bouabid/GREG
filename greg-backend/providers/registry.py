"""Registry dynamique de providers LLM."""
from typing import Dict, List, Optional

from .base import BaseProvider

_REGISTRY: Dict[str, BaseProvider] = {}


def register(provider: BaseProvider) -> None:
    if not provider.id:
        raise ValueError("Provider.id obligatoire")
    _REGISTRY[provider.id] = provider


def get_provider(provider_id: str) -> Optional[BaseProvider]:
    return _REGISTRY.get(provider_id)


def list_providers() -> List[str]:
    return list(_REGISTRY.keys())


def all_providers() -> List[BaseProvider]:
    return list(_REGISTRY.values())