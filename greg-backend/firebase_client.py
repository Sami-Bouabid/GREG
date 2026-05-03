import os
import logging
import firebase_admin
from firebase_admin import credentials, firestore

from config import Config

logger = logging.getLogger(__name__)

_app = None
_db = None


def init_firebase():
    """Initialise firebase_admin une seule fois et retourne le client Firestore."""
    global _app, _db

    if _app is not None:
        return _db

    if Config.DEV_MODE:
        logger.warning("DEV_MODE activé : Firebase non initialisé. N'utilisez pas en prod.")
        return None

    service_account_path = Config.FIREBASE_SERVICE_ACCOUNT
    if not service_account_path or not os.path.exists(service_account_path):
        raise RuntimeError(
            f"FIREBASE_SERVICE_ACCOUNT introuvable : {service_account_path}. "
            "Téléchargez le JSON depuis Firebase Console > Paramètres > Comptes de service."
        )

    cred = credentials.Certificate(service_account_path)
    _app = firebase_admin.initialize_app(cred)
    _db = firestore.client()
    logger.info("Firebase Admin initialisé.")
    return _db


def get_db():
    """Retourne le client Firestore (initialise si nécessaire)."""
    global _db
    if _db is None and not Config.DEV_MODE:
        init_firebase()
    return _db