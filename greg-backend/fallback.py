"""Moteur de routage de fallback. [BACK-04]"""
import logging
from typing import Optional

from providers import get_provider, list_providers
from providers.base import ProviderError, ProviderRateLimitError
from config import Config

logger = logging.getLogger(__name__)


class FallbackExhausted(Exception):
    """Tous les modèles ont échoué ou sont incompatibles."""


class IncompatibleFallback(Exception):
    """Les modèles de secours sont incompatibles avec le fichier joint."""


def _fallback_chain(primary_id: str) -> list[str]:
    chain = [m for m in Config.FALLBACK_ORDER if m != primary_id and get_provider(m)]
    for pid in list_providers():
        if pid != primary_id and pid not in chain:
            chain.append(pid)
    return chain


def call_with_fallback(
    primary_id: str,
    prompt: str,
    file: Optional[dict] = None,
) -> dict:
    """Appelle primary_id, fallback en cascade en cas de 429."""
    primary = get_provider(primary_id)
    if primary is None:
        raise ProviderError(f"Modèle inconnu : {primary_id}")

    if primary.is_enabled and primary.accepts_file(file):
        try:
            text = primary.call(prompt, file=file)
            return {"model_used": primary.id, "text": text, "fallback": False}
        except ProviderRateLimitError as e:
            logger.warning("Primary %s rate-limited: %s", primary.id, e)
        except ProviderError as e:
            logger.warning("Primary %s failed: %s", primary.id, e)
            raise
    elif not primary.accepts_file(file):
        logger.info("Primary %s incompatible avec fichier, fallback direct", primary.id)

    compatibles_tried = 0
    last_error: Optional[Exception] = None
    for fid in _fallback_chain(primary_id):
        fp = get_provider(fid)
        if fp is None or not fp.is_enabled:
            continue
        if not fp.accepts_file(file):
            logger.info("Fallback %s incompatible avec le fichier, skip", fid)
            continue

        compatibles_tried += 1
        logger.info("Fallback: %s -> %s", primary_id, fid)
        try:
            text = fp.call(prompt, file=file)
            return {"model_used": fp.id, "text": text, "fallback": True}
        except ProviderRateLimitError as e:
            last_error = e
            continue
        except ProviderError as e:
            last_error = e
            continue

    if compatibles_tried == 0 and file:
        raise IncompatibleFallback(
            "Aucun modèle de secours n'est compatible avec le type de fichier joint."
        )
    raise FallbackExhausted(
        f"Tous les modèles ont échoué. Dernière erreur: {last_error}"
    )