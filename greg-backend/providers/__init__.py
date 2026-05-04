"""Package providers — auto-discovery des modèles LLM.

Pour ajouter un nouveau provider (4ème, 5ème, Nème) :
1. Créer providers/<nom>.py
2. Y définir une classe héritant de BaseProvider
3. Ajouter `register(<MaClasse>())` en fin de fichier
4. Le modèle est automatiquement disponible partout.
"""
from .registry import register, get_provider, list_providers, all_providers  # noqa: F401
from .base import BaseProvider, ProviderError, ProviderRateLimitError  # noqa: F401

from . import gemini  # noqa: F401
from . import groq  # noqa: F401
from . import mistral  # noqa: F401
from . import dev_echo  # noqa: F401
