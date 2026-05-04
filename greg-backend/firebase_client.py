import os
import logging
import firebase_admin
from firebase_admin import credentials, firestore

from config import Config

logger = logging.getLogger(__name__)

_app = None
_db = None


class _DevDocument:
    def __init__(self, store, collection, doc_id):
        self._store = store
        self._collection = collection
        self._doc_id = doc_id

    def set(self, data):
        self._store.setdefault(self._collection, {})[self._doc_id] = dict(data)

    def get(self):
        data = self._store.get(self._collection, {}).get(self._doc_id)
        snap = type("Snap", (), {})()
        snap.exists = data is not None
        snap.to_dict = lambda: dict(data) if data else None
        return snap

    def update(self, patch):
        doc = self._store.setdefault(self._collection, {}).setdefault(self._doc_id, {})
        for key, value in patch.items():
            doc[key] = value


class _DevQuery:
    def __init__(self, store, collection, filters=None):
        self._store = store
        self._collection = collection
        self._filters = filters or []

    def where(self, field, op, value):
        return _DevQuery(self._store, self._collection, self._filters + [(field, op, value)])

    def stream(self):
        docs = self._store.get(self._collection, {}).values()
        result = []
        for entry in docs:
            ok = True
            for field, op, value in self._filters:
                if op == "==" and entry.get(field) != value:
                    ok = False
                    break
            if ok:
                snap = type("Snap", (), {})()
                snap.to_dict = lambda entry=entry: dict(entry)
                result.append(snap)
        return result


class _DevCollection:
    def __init__(self, store, name):
        self._store = store
        self._name = name

    def document(self, doc_id):
        return _DevDocument(self._store, self._name, doc_id)

    def where(self, field, op, value):
        return _DevQuery(self._store, self._name).where(field, op, value)

    def stream(self):
        return _DevQuery(self._store, self._name).stream()


class _DevFirestore:
    def __init__(self):
        self._store = {}

    def collection(self, name):
        return _DevCollection(self._store, name)

def init_firebase():
    global _app, _db
    if _app is not None:
        return _db
    if Config.DEV_MODE:
        logger.warning("DEV_MODE activé : Firebase non initialisé.")
        return None

    service_account = Config.FIREBASE_SERVICE_ACCOUNT
    if not service_account:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT non défini.")

    # JSON direct dans la variable d'environnement
    if service_account.strip().startswith("{"):
        import json
        cred_dict = json.loads(service_account)
        cred = credentials.Certificate(cred_dict)
    # Chemin vers un fichier (usage local)
    elif os.path.exists(service_account):
        cred = credentials.Certificate(service_account)
    else:
        raise RuntimeError(f"FIREBASE_SERVICE_ACCOUNT introuvable : {service_account}")

    _app = firebase_admin.initialize_app(cred)
    _db = firestore.client()
    logger.info("Firebase Admin initialisé.")
    return _db


def get_db():
    """Retourne le client Firestore (initialise si nécessaire)."""
    global _db
    if _db is None and not Config.DEV_MODE:
        init_firebase()
    if _db is None and Config.DEV_MODE:
        _db = _DevFirestore()
        logger.warning("DEV_MODE activé : utilisation de la base mémoire locale.")
    if _db is None:
        raise RuntimeError(
            "Firestore non initialisé. Activez DEV_MODE=true pour du local sans Firebase, "
            "ou configurez FIREBASE_SERVICE_ACCOUNT avec un JSON valide."
        )
    return _db